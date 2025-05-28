"use client";

import { useState, useRef, useEffect, useCallback, memo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import BrowserInfo from "@/components/BrowserInfo";

// Safely access environment variable
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

// Debug log
// if (typeof window !== 'undefined') {
//   console.log('API_URL:', API_URL);
//   console.log('process.env.NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
// }

const API_URL_1 = "https://apiv2.nodepanel.site/";

const androidVersionMap = {
  37: "A-17",
  36: "A-16",
  35: "A-15",
  34: "A-14",
  33: "A-13",
  32: "A-12L",
  31: "A-12",
  30: "A-11",
  29: "A-10",
  28: "Android 9 Pie",
  27: "Android 8.1 Oreo",
  26: "Android 8.0 Oreo",
  25: "Android 7.1 Nougat",
  24: "Android 7.0 Nougat",
  23: "Android 6.0 Marshmallow",
  22: "Android 5.1 Lollipop",
  21: "Android 5.0 Lollipop",
  19: "Android 4.4 KitKat"
};

const getAndroidVersion = (sdkversion) => {
  const version = androidVersionMap[parseInt(sdkversion)] || `SDK ${sdkversion}`;
  if (!androidVersionMap[parseInt(sdkversion)]) {
    console.warn(`Unmapped SDK version: ${sdkversion}`);
  }
  return version;
};

const androidVersionToSdk = Object.entries(androidVersionMap).reduce((acc, [sdk, version]) => {
  acc[version.toLowerCase()] = sdk;
  return acc;
}, {});

const isOnline = (lastLoginStr) => {
  if (lastLoginStr === "-") return false;
  try {
    const regex = /(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}) (AM|PM)/;
    const match = lastLoginStr.match(regex);

    if (!match) throw new Error('Invalid format');

    const [, day, month, year, hour, minute, period] = match;
    let hours = parseInt(hour, 10);
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    const dateInKolkata = new Date(Date.UTC(
      parseInt(year, 10),
      parseInt(month, 10) - 1,
      parseInt(day, 10),
      hours - 5,
      parseInt(minute, 10) - 30
    ));

    const lastLoginEpoch = Math.floor(dateInKolkata.getTime() / 1000);

    const now = new Date();
    const nowUtc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const kolkataOffsetMs = 5.5 * 60 * 60 * 1000;
    const currentEpochKolkata = Math.floor((nowUtc + kolkataOffsetMs) / 1000);

    const timeDiff = currentEpochKolkata - lastLoginEpoch;
    return timeDiff <= 120;
  } catch (e) {
    console.warn(`Invalid last login date: ${lastLoginStr}`, e);
    return false;
  }
};

const isExpired = (expiresAt) => {
  if (expiresAt === "-") return false;
  try {
    const regex = /(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}) (AM|PM)/;
    const match = expiresAt.match(regex);

    if (!match) return false;

    const [, day, month, year, hour, minute, period] = match;
    let hours = parseInt(hour, 10);
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    const expiryDate = new Date(Date.UTC(
      parseInt(year, 10),
      parseInt(month, 10) - 1,
      parseInt(day, 10),
      hours - 5,
      parseInt(minute, 10) - 30
    ));

    return expiryDate < new Date();
  } catch (e) {
    console.warn(`Invalid expiry date: ${expiresAt}`, e);
    return false;
  }
};

const sanitizeInput = (input) => {
  if (!input || typeof input !== "string") return "";
  return input
    .replace(/[\n\r\t]+/g, " ")
    .replace(/[^\x20-\x7E]/g, "")
    .trim();
};

const isNetworkError = (err) => {
  return (
    err.message.includes("Network Error") ||
    err.code === "ECONNABORTED" ||
    (err.response === undefined && err.request !== undefined)
  );
};

const retryUntilSuccessForNetworkErrors = async (
  operation,
  initialMaxRetries = 3,
  delayMs = 1000,
  onErrorAfterInitialRetries,
  onNonNetworkError
) => {
  let attempts = 0;
  while (true) {
    try {
      return await operation();
    } catch (err) {
      if (isNetworkError(err)) {
        attempts++;
        console.warn(`Network error - Attempt ${attempts} failed: ${err.message}. Retrying in ${delayMs}ms...`);

        if (attempts === initialMaxRetries) {
          onErrorAfterInitialRetries(err);
        }

        await new Promise(resolve => setTimeout(resolve, delayMs));
      } else {
        onNonNetworkError(err);
        throw err;
      }
    }
  }
};

const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// SearchInput Component
const SearchInput = memo(({ inputValue, onInputChange, isLicensesLoaded, inputRef, theme }) => {
  // Memoize the input handler to prevent unnecessary re-renders
  const handleInputChange = useCallback((e) => {
    onInputChange(e);
  }, [onInputChange]);

  useEffect(() => {
    if (inputRef.current && document.activeElement === inputRef.current) {
      inputRef.current.focus();
    }
  }, [inputValue, inputRef]);

  return (
    <div className="mb-4 relative">
      <input
        ref={inputRef}
        type="text"
        placeholder="🔍 Search licenses..."
        value={inputValue}
        onChange={handleInputChange}
        disabled={!isLicensesLoaded}
        className={`w-full text-sm px-4 py-2 border rounded-[0.5rem] focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed
          ${theme === 'dark'
            ? 'bg-zinc-900 text-white border-gray-600 hover:bg-gray-800'
            : 'bg-white text-black border-gray-300 hover:bg-gray-100'}`}
      />
      {!isLicensesLoaded && (
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          <svg
            className={`animate-spin h-5 w-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      )}
    </div>
  );
});
SearchInput.displayName = 'SearchInput';

// LicenseRow Component
const LicenseRow = memo(({ license, isOnline, getAndroidVersion, successfulResets, handleResetHWID, handleBanToggle, theme, ulevel, username }) => (

  <tr className={`border-b ${theme === 'dark' ? 'bg-black border-gray-400 hover:bg-zinc-900' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
    <td className="p-2 text-sm flex justify-center items-center">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="6" cy="6" r="6" fill={isOnline(license.lastlogin) ? "#22c55e" : "#6b7280"} />
      </svg>
    </td>
    <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.key}>{license.key}</td>
    <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.expiresAt}>{license.expiresAt}</td>
    <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.lastlogin}>{license.lastlogin}</td>
    <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.brand}>{license.brand}</td>
    <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.model}>{license.model}</td>
    <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.sdkversion === "-" ? "-" : getAndroidVersion(license.sdkversion)}>
      {license.sdkversion === "-" ? "-" : getAndroidVersion(license.sdkversion)}
    </td>

    {ulevel === 3 && (
      <td className={`p-2 text-sm text-left truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`} title={license.generate_by}>{license.generate_by}</td>
    )}
    <td className="p-2 flex flex-row gap-2 justify-center items-center">
      <button
        className={`px-2 py-1 víz-24 rounded-lg text-xs text-center ${successfulResets.has(license.key)
          ? "bg-green-600 hover:bg-green-500"
          : "bg-blue-600 hover:bg-blue-800"
          } text-white`}
        onClick={() => handleResetHWID(license.key)}
      >
        Reset HWID
      </button>
      {(license.ban_by === username || license.ban_by === "" || ulevel === 3) ? (
        <button
          className={`px-2 py-1 w-20 rounded-lg text-xs text-center truncate ${license.banstatus === "yes"
            ? "bg-green-600 hover:bg-green-500"
            : "bg-red-600 hover:bg-red-500"
            } text-white`}
          onClick={() => handleBanToggle(license.key, license.banstatus)}
        >
          {license.banstatus === "yes" ? "Unban" : "Ban"}
        </button>
      ) :
        <button
          className={`px-2 py-1 w-20 rounded-lg text-xs text-center truncate ${license.banstatus === "yes"
            ? "bg-green-600 hover:bg-green-500 opacity-50 cursor-not-allowed"
            : "bg-red-600 hover:bg-red-500"
            } text-white`}
          onClick={() => {
            if (license.banstatus !== "yes") {
              handleBanToggle(license.key, license.banstatus)
            }

          }}
        >
          {license.banstatus === "yes" ? "Unban" : "Ban"}
        </button>
      }
    </td>
  </tr>
));
LicenseRow.displayName = 'LicenseRow';

// LicenseCard Component
const LicenseCard = memo(({ license, isOnline, getAndroidVersion, successfulResets, handleResetHWID, handleBanToggle, activeDropdown, setActiveDropdown, theme, ulevel, username }) => (
  <div
    className={`license-card p-3 sm:p-4 border rounded-xl shadow-sm hover:shadow-md transition-all duration-200
      ${theme === 'dark' ? 'bg-zinc-900 border-gray-700' : 'bg-white border-gray-200'}
      flex flex-col gap-3`}
    onClick={() => setActiveDropdown(activeDropdown === license.key ? null : license.key)}
  >
    {/* Header Section */}
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <div className="mt-1 flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="6" cy="6" r="6" fill={
              // isExpired(license.expiresAt)
              //   ? "#eab308" // yellow-500
              //   :
                isOnline(license.lastlogin)
                  ? "#22c55e" // green-500
                  : "#6b7280" // gray-500
            } />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className={`font-mono text-sm font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-black'}`}>{license.key}</p>
            {isExpired(license.expiresAt) ? (
              <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-sm dark:bg-yellow-900 dark:text-yellow-300">Expired</span>
            ) :null
            // : isOnline(license.lastlogin) ? (
            //   <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-sm dark:bg-green-900 dark:text-green-300">Active</span>
            // ) : (
            //   <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-sm dark:bg-gray-700 dark:text-gray-300">InActive</span>
            // )
            }
          </div>
          <p className={`text-xs mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Expires : {license.expiresAt}
          </p>
        </div>
      </div>
      <div className="flex-shrink-0">
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${activeDropdown === license.key ? 'rotate-180' : ''} ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>

    {/* Expanded Details Section */}
    {activeDropdown === license.key && (
      <div className={`mt-1 space-y-2 pl-4 border-l-2 ${theme === 'dark' ? 'border-blue-700' : 'border-orange-500'}`}>
        <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-xs">
          <div className="col-span-2">
            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Last Login</span>
            <p className={`mt-0.5 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{license.lastlogin}</p>
          </div>
          <div >
            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Brand</span>
            <p className={`font-bold  mt-0.5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{license.brand}</p>
          </div>
          <div className="col-span-2">
            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Model Number</span>
            <p className={`mt-0.5 font-bold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{license.model}</p>
          </div>
          <div>
            <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Android Version</span>
            <p className={`font-bold mt-0.5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
              {license.sdkversion === "-" ? "-" : getAndroidVersion(license.sdkversion)}
            </p>
          </div>
          {ulevel === 3 && (
            <div className="col-span-2 ">
              <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Generated by : </span>
              <span className={`font-bold  mt-0.5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{license.generate_by}</span>
            </div>
          )}
        </div>
      </div>
    )}

    {/* Action Buttons */}
    <div className="flex gap-2 mt-1">
      <button
        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
          ${successfulResets.has(license.key)
            ? "bg-green-600 hover:bg-green-500 text-white"
            : "bg-blue-600 hover:bg-blue-500 text-white"
          }`}
        onClick={e => { e.stopPropagation(); handleResetHWID(license.key); }}
      >
        Reset HWID
      </button>
      {(license.ban_by === username || license.ban_by === "" || ulevel === 3) ? (
        <button
          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
            ${license.banstatus === "yes"
              ? "bg-green-600 hover:bg-green-500 text-white"
              : "bg-red-600 hover:bg-red-500 text-white"
            }`}
          onClick={e => { e.stopPropagation(); handleBanToggle(license.key, license.banstatus); }}
        >
          {license.banstatus === "yes" ? "Unban" : "Ban"}
        </button>
      ) : (
        <button
          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
            ${license.banstatus === "yes"
              ? "bg-green-600 hover:bg-green-500 text-white opacity-50 cursor-not-allowed"
              : "bg-red-600 hover:bg-red-500 text-white"
            }`}
          onClick={e => { e.stopPropagation(); }}
        >
          {license.banstatus === "yes" ? "Unban" : "Ban"}
        </button>
      )}
    </div>
  </div>
));
LicenseCard.displayName = 'LicenseCard';

// ThemeToggle Component
const ThemeToggle = ({ theme, toggleTheme }) => (
  <button
    onClick={toggleTheme}
    className={`p-2 rounded-full transition-colors duration-200
      ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
  >
    {theme === 'dark' ? (
      <svg className={`w-6 h-6 ${theme === 'dark' ? 'text-yellow-300' : 'text-yellow-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ) : (
      <svg className={`w-6 h-6 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
      </svg>
    )}
  </button>
);

export default function AdminDashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLicensesLoaded, setIsLicensesLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [isNetworkError, setIsNetworkError] = useState(false);
  const router = useRouter();
  const [licenses, setLicenses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showGeneratePopup, setShowGeneratePopup] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("Vision");
  const [selectedDuration, setSelectedDuration] = useState("Day");
  const [numberOfKeys, setNumberOfKeys] = useState(1);
  const [balance, setBalance] = useState(0);
  const [initialBalance, setInitialBalance] = useState(null);
  const [animatedBalance, setAnimatedBalance] = useState(0);
  const [username, setUsername] = useState("");
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [successfulResets, setSuccessfulResets] = useState(new Set());
  const [hasAnimated, setHasAnimated] = useState(false);
  const [pageCache, setPageCache] = useState(new Map());
  const [theme, setTheme] = useState('dark');
  const profileRef = useRef(null);
  const headerRef = useRef(null);
  const paginationRef = useRef(null);
  const tableRef = useRef(null);
  const tableHeaderRef = useRef(null);
  const cardRef = useRef(null);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const isMounted = useRef(true);
  const workerRef = useRef(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pendingBanUpdates, setPendingBanUpdates] = useState(new Map());
  const [ulevel, setUlevel] = useState(0);


  useEffect(() => {
    document.body.style.backgroundColor = theme === 'dark' ? '#000' : '#fff';
    return () => {
      document.body.style.backgroundColor = ''; // Clean up on unmount
    };
  }, [theme]);
  useEffect(() => {
    // Load theme from localStorage or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('light', savedTheme === 'light');
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('light', newTheme === 'light');
  };

  useEffect(() => {
    isMounted.current = true;

    try {
      workerRef.current = new Worker(new URL('./apiWorker.js', import.meta.url));

      const authToken = localStorage.getItem('auth-token');

      workerRef.current.onmessage = (event) => {
        const { success, action, key, error, data } = event.data;

        if (success) {
          const newStatus = action === 'BanKeyBrowser' ? 'yes' : 'no';
          setLicenses(prev =>
            prev.map(l => l.key === key ? { ...l, banstatus: newStatus } : l)
          );
          setPageCache(prev => {
            const newCache = new Map(prev);
            newCache.forEach((value, cacheKey) => {
              newCache.set(cacheKey, {
                ...value,
                licenses: value.licenses.map(l => l.key === key ? { ...l, banstatus: newStatus } : l)
              });
            });
            return newCache;
          });
          setPendingBanUpdates(prev => {
            const m = new Map(prev);
            m.delete(key);
            return m;
          });
        } else {
          console.error(`${action} failed for key ${key}:`, error);
          setError(`Failed to ${action === 'UnbanKeyBrowser' ? 'unban' : 'ban'} key: ${error}`);
          setIsNetworkError(error.includes("Network Error"));
          setLicenses(prev =>
            prev.map(l => l.key === key ? {
              ...l,
              banstatus: action === 'UnbanKeyBrowser' ? 'yes' : 'no'
            } : l)
          );
          setPendingBanUpdates(prev => {
            const m = new Map(prev);
            m.delete(key);
            return m;
          });
        }
      };
      workerRef.current.postMessage({
        type: 'INIT_AUTH',
        token: authToken
      });

    } catch (err) {
      console.error('Failed to initialize Web Worker:', err);
      setError('Failed to initialize Web Worker');
    }

    return () => {
      isMounted.current = false;
      if (workerRef.current) {
        workerRef.current.terminate();
      }
      pageCache.clear();
      setPageCache(new Map());
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const activeElement = document.activeElement;
      if (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.isContentEditable
      ) {
        return;
      }

      if (
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        searchInputRef.current &&
        isLicensesLoaded
      ) {
        searchInputRef.current.focus();
        setInputValue(prev => prev + event.key);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLicensesLoaded]);

  useEffect(() => {
    if (initialBalance === null || !isLoaded || !isLicensesLoaded || hasAnimated) {
      setAnimatedBalance(balance);
      return;
    }

    const duration = 400;
    const frameRate = 50;
    const totalFrames = Math.round((duration / 1000) * frameRate);
    const increment = initialBalance / totalFrames;
    let currentFrame = 0;
    let currentValue = 0;

    const animate = () => {
      if (currentFrame >= totalFrames || !isMounted.current) {
        setAnimatedBalance(initialBalance);
        setBalance(initialBalance);
        setHasAnimated(true);
        setInitialBalance(null);
        return;
      }

      currentValue += increment;
      setAnimatedBalance(Math.min(Math.floor(currentValue), initialBalance));
      currentFrame++;

      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [initialBalance, isLoaded, isLicensesLoaded, balance]);

  function parseLicenseStrings(input) {
    if (!input || typeof input !== 'string') {
      console.warn('Invalid or empty API response');
      return { licenses: [], pagination: { page: 1, items_per_page: 15, total_items: 0, total_pages: 1 } };
    }

    const lines = input.split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      console.warn('No lines in API response');
      return { licenses: [], pagination: { page: 1, items_per_page: 15, total_items: 0, total_pages: 1 } };
    }

    const paginationLine = lines[lines.length - 1];
    const licenseLines = lines.slice(0, -1);

    let pagination = { page: 1, items_per_page: 15, total_items: 0, total_pages: 1 };
    if (paginationLine.startsWith('Pagination:')) {
      const params = paginationLine.replace('Pagination: ', '').split(', ');
      params.forEach(param => {
        const [key, value] = param.split('=');
        pagination[key] = parseInt(value) || 1;
      });
    } else {
      console.warn('No valid pagination line found:', paginationLine);
    }

    const licenses = licenseLines.map((line, index) => {
      const parts = line.split(';');
      if (parts.length !== 12) {
        console.warn(`Invalid license line at index ${index}:`, line);
        return null;
      }

      const [key, status, expirytime, createdon, lastlogin, android_id, brand, model, sdkversion, ip_address, generate_by, ban_by] = parts;
      const keyParts = key.split('_');
      const product = keyParts[0] || "-";
      const duration = keyParts[1] || "-";
      const keyCode = keyParts.slice(2).join('_') || "-";

      const expiry_date = new Date(parseInt(expirytime) * 1000);
      const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' }).format(expiry_date);
      const datePart = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(expiry_date).replace(/\//g, '-');
      const timePart = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(expiry_date).toUpperCase();
      const formattedDate = `${weekday}, ${datePart} ${timePart}`;
      const normalizedExpiresAt = formattedDate.replace(/ /g, "-");

      const lastlogin_date = new Date(parseInt(lastlogin) * 1000);
      const weekday_0 = new Intl.DateTimeFormat('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' }).format(lastlogin_date);
      const datePart_0 = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(lastlogin_date).replace(/\//g, '-');
      const timePart_0 = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(lastlogin_date).toUpperCase();
      const formattedDate_0 = `${weekday_0}, ${datePart_0} ${timePart_0}`;
      const normalizedLastLogin = formattedDate_0.replace(/ /g, "-");

      return {
        key,
        banstatus: pendingBanUpdates.has(key) ? pendingBanUpdates.get(key) : status,
        expiresAt: formattedDate === "Thursday, 01-01-1970 05:30 AM" ? "-" : formattedDate,
        normalizedExpiresAt,
        createdon: parseInt(createdon),
        lastlogin: formattedDate_0 === "Thursday, 01-01-1970 05:30 AM" ? "-" : formattedDate_0,
        normalizedLastLogin,
        android_id: android_id || "-",
        brand: brand || "-",
        model: model || "-",
        sdkversion: sdkversion || "-",
        ip_address: ip_address || "-",
        product,
        duration,
        generate_by,
        ban_by
      };
    }).filter(item => item !== null);
    return { licenses, pagination };
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target) &&
        !event.target.closest('[data-dropdown]') // Check for dropdown menu
      ) {
        setShowDropdown(false);
      }
      if (!event.target.closest('.license-card')) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await axios.post(API_URL, {}, {
      headers: {
        "X-BrowserData": `LogoutUser`,
        "Auth-Token": localStorage.getItem("auth-token")
      }
    });
    router.push('/login');
  };

  const fetchPageData = useCallback(async (page, query) => {
    const cacheKey = `${page}_${query}`;
    if (pageCache.has(cacheKey)) {
      return pageCache.get(cacheKey);
    }

    try {
      const response = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `GetKey;${page};${itemsPerPage};${query}`,
          "Auth-Token": localStorage.getItem("auth-token")
        }
      });

      const { licenses, pagination } = parseLicenseStrings(response.data);
      const cacheData = { licenses, pagination };
      setPageCache(prev => new Map(prev).set(cacheKey, cacheData));
      return cacheData;
    } catch (error) {
      console.error(`Error fetching page ${page}:`, error);
      setError(`Failed to fetch licenses for page ${page}: ${error.message}`);
      throw error;
    }
  }, [itemsPerPage, pageCache]);

  const preloadPages = useCallback(async (startPage, query, totalPages) => {
    const pagesToPreload = [];
    for (let i = 0; i <= 2; i++) {
      const page = startPage + i;
      if (page <= totalPages && !pageCache.has(`${page}_${query}`)) {
        pagesToPreload.push(page);
      }
    }

    if (pagesToPreload.length === 0) {
      return;
    }

    try {
      await Promise.all(
        pagesToPreload.map(async (page) => {
          try {
            await fetchPageData(page, query);
          } catch (err) {
            console.warn(`Failed to preload page ${page}:`, err.message);
          }
        })
      );
    } catch (err) {
      console.error('Failed to preload pages:', err);
    }
  }, [fetchPageData, pageCache]);

  const fetchAllData = async (isInitialFetch = false) => {
    try {
      const verifyResponse = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `VerifySession`,
          "Auth-Token": localStorage.getItem("auth-token")
        }
      });
      if (verifyResponse.data === "OK") {
        if (isMounted.current) {
          setIsLoaded(true);
          setError(null);
          setIsNetworkError(false);
        }
        try {
          const userResponse = await axios.post(API_URL, {}, {
            headers: {
              "X-BrowserData": `GetUserInfo`,
              "Auth-Token": localStorage.getItem("auth-token")
            }
          });
          const [s_username, s_balance, s_level] = userResponse.data.split(";");
          const newBalance = parseInt(s_balance) || 0;
          const ulevel = parseInt(s_level) || 0;
          if (isMounted.current) {
            setUsername(s_username);
            if (isInitialFetch && !hasAnimated) {
              setInitialBalance(newBalance);
              setUlevel(ulevel);
              setBalance(0);
            } else {
              setBalance(newBalance);
            }
          }
        } catch (err) {
          console.error("GetUserInfo failed:", err.response?.data || err.message);
          throw new Error("Failed to fetch user info: " + (err.response?.data || err.message));
        }

        const { licenses, pagination } = await fetchPageData(currentPage, searchQuery);
        if (isMounted.current) {
          setLicenses(licenses);
          setTotalPages(pagination.total_pages);
          setTotalItems(pagination.total_items);
          setIsLicensesLoaded(true);
          await preloadPages(currentPage + 1, searchQuery, pagination.total_pages);
        }
      } else {
        throw new Error("Session verification failed: Invalid session");
      }
    } catch (err) {
      console.error("Fetch failed:", err.message);
      if (isInitialFetch) {
        throw new Error("Session verification failed: " + err.message);
      } else {
        throw new Error("Polling failed: " + err.message);
      }
    }
  };

  useEffect(() => {
    const initialFetch = async () => {
      setIsLicensesLoaded(false);
      await retryUntilSuccessForNetworkErrors(
        async () => {
          await fetchAllData(true);
          const { pagination } = await fetchPageData(1, searchQuery);
          await Promise.all([
            fetchPageData(2, searchQuery),
            fetchPageData(3, searchQuery),
            fetchPageData(4, searchQuery)
          ].slice(0, pagination.total_pages - 1));
        },
        3,
        1000,
        (err) => {
          if (isMounted.current) {
            console.warn("Initial fetch failed, retrying...", err.message);
          }
        },
        (err) => {
          if (isMounted.current) {
            setError(err.message);
            setIsNetworkError(false);
            setIsLicensesLoaded(false);
            setIsInitialLoad(false);
            router.push('/login');
          }
        }
      );
      if (isMounted.current) {
        setIsInitialLoad(false);
      }
    };

    initialFetch();

    const pollingInterval = setInterval(async () => {
      if (!isMounted.current) return;
      pageCache.clear();
      await retryUntilSuccessForNetworkErrors(
        () => fetchAllData(false),
        3,
        1000,
        (err) => {
          if (isMounted.current) {
            setError(err.message);
            setIsNetworkError(true);
            setIsLicensesLoaded(false);
          }
        },
        (err) => {
          if (isMounted.current) {
            setError(err.message);
            setIsNetworkError(false);
            setIsLicensesLoaded(false);
          }
        }
      );
    }, 10000);

    return () => clearInterval(pollingInterval);
  }, [router, currentPage, itemsPerPage, searchQuery]);

  const handleGenerateKey = async () => {
    setError(null);
    setIsNetworkError(false);
    setIsLicensesLoaded(false);
    setLicenses([]);
    pageCache.clear();
    setPageCache(new Map());
    setSearchQuery("");
    setInputValue("");
    setCurrentPage(1);
    setTotalPages(1);
    setTotalItems(0);
    try {
      const response = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `GenerateKeyBrowser;${selectedProduct};${selectedDuration};${numberOfKeys}`,
          "Auth-Token": localStorage.getItem("auth-token"),
        },
      });
      if (typeof response.data === 'string' && response.data.startsWith("Error:")) {
        setError(response.data.replace("Error:", "").trim());
        setIsLicensesLoaded(true);
        return;
      }
      const generatedKeys = response.data.split(';');

      const copyToClipboard = async (text) => {
        // Try Clipboard API first
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(text);
            console.log("Text copied to clipboard using Clipboard API");
            return;
          } catch (err) {
            console.warn("Clipboard API failed:", err);
          }
        }

        // Try execCommand fallback with textarea
        try {
          const textarea = document.createElement("textarea");
          textarea.value = text;
          textarea.style.position = "fixed";
          textarea.style.top = "0";
          textarea.style.left = "0";
          textarea.style.opacity = "0";
          textarea.style.whiteSpace = "pre"; // Preserve newlines
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          textarea.setSelectionRange(0, textarea.value.length);
          const successful = document.execCommand("copy");
          document.body.removeChild(textarea);
          if (successful) {
            console.log("Text copied to clipboard using execCommand fallback");
            return;
          } else {
            throw new Error("execCommand copy failed");
          }
        } catch (err) {
          console.warn("execCommand fallback failed:", err);
        }

        // Show manual copy prompt if all attempts fail
        const container = document.createElement("div");
        container.className = `fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50`;
        container.innerHTML = `
          <div class="${theme === 'dark'
            ? 'bg-gray-800 border-gray-600 text-white'
            : 'bg-white border-gray-200 text-black'
          } border rounded-lg shadow-xl p-6 w-11/12 max-w-md flex flex-col gap-4">
            <div class="flex justify-between items-center">
              <h2 class="text-xl font-bold">Copy Generated Keys</h2>
              <button id="close-btn" class="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p class="text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }">Please select and copy the keys below manually.</p>
            <textarea
              readonly
              class="w-full h-40 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${theme === 'dark'
            ? 'bg-gray-900 border-gray-600 text-white'
            : 'bg-gray-100 border-gray-300 text-black'
          }"
            >${text}</textarea>
            <div class="flex justify-end">
              <button
                id="done-btn"
                class="w-full px-4 py-2 rounded-lg font-semibold ${theme === 'dark'
            ? 'bg-gray-600 hover:bg-gray-500 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-black'
          }"
              >
                Done
              </button>
            </div>
          </div>
        `;
        document.body.appendChild(container);

        const textarea = container.querySelector("textarea");
        const doneBtn = container.querySelector("#done-btn");
        const closeBtn = container.querySelector("#close-btn");

        // Auto-select text on initial load
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);

        // Auto-select text on click
        textarea.addEventListener("click", () => {
          textarea.select();
          textarea.setSelectionRange(0, textarea.value.length);
        });

        // Handle done and close buttons
        const removeContainer = () => document.body.removeChild(container);
        doneBtn.addEventListener("click", removeContainer);
        closeBtn.addEventListener("click", removeContainer);
      };

      await copyToClipboard(generatedKeys.join('\n'));

      const { licenses, pagination } = await fetchPageData(1, "");
      if (isMounted.current) {
        setLicenses(licenses);
        setTotalPages(pagination.total_pages);
        setTotalItems(pagination.total_items);
        setCurrentPage(1);
        setIsLicensesLoaded(true);
        await fetchAllData();
        await preloadPages(2, "", pagination.total_pages);
      }
    } catch (err) {
      console.error("GenerateKey failed:", err);
      setError(`Failed to generate key(s): ${err.response?.data || err.message}`);
      setIsNetworkError(isNetworkError(err));
      setIsLicensesLoaded(true);
    }
    setShowGeneratePopup(false);
  };

  const handleResetHWID = async (key) => {
    try {
      const response = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `ResetHWIDBrowser;${key}`,
          "Auth-Token": localStorage.getItem("auth-token")
        }
      });
      if (response.data === "Success") {
        setSuccessfulResets(prev => new Set(prev).add(key));
      }
      pageCache.clear();
      setPageCache(new Map());
      await fetchAllData();
    } catch (err) {
      console.error(`Reset HWID failed for key ${key}:`, err.response?.data || err.message);
      setError(`Failed to reset HWID: ${err.response?.data || err.message}`);
      setIsNetworkError(isNetworkError(err));
    }
  };

  const handleDelete = async (key) => {
    try {
      const response = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `DeleteKey;${key}`,
          "Auth-Token": localStorage.getItem("auth-token")
        }
      });
      pageCache.clear();
      setPageCache(new Map());
      await fetchAllData();
    } catch (err) {
      console.error(`Delete failed for key ${key}:`, err.response?.data || err.message);
      setError(`Failed to delete key: ${err.response?.data || err.message}`);
      setIsNetworkError(isNetworkError(err));
    }
  };

  const handleBanToggle = useCallback(debounce((key, currentStatus) => {
    const newStatus = currentStatus === "yes" ? "no" : "yes";

    // Optimistically update UI
    setLicenses(prev => prev.map(l => l.key === key ? { ...l, banstatus: newStatus } : l));
    setPendingBanUpdates(prev => new Map(prev).set(key, newStatus));

    // Clear cache
    pageCache.clear();
    setPageCache(new Map());

    if (!workerRef.current) {
      console.error('Web Worker not initialized');
      setError('Web Worker not initialized');
      // Revert optimistic update
      setLicenses(prev => prev.map(l => l.key === key ? { ...l, banstatus: currentStatus } : l));
      setPendingBanUpdates(prev => { const m = new Map(prev); m.delete(key); return m; });
      return;
    }

    const action = currentStatus === "yes" ? "UnbanKeyBrowser" : "BanKeyBrowser";
    workerRef.current.postMessage({
      action,
      key,
      apiUrl: API_URL,
      headers: {
        "X-BrowserData": `${action};${key};Violation`,
        "Auth-Token": localStorage.getItem("auth-token")
      }
    });
  }, 300), []);

  const processSearchQuery = (query) => {
    const lowerQuery = query.toLowerCase().trim();
    const sdkVersion = androidVersionToSdk[lowerQuery] || '';
    return sdkVersion ? `${query}|${sdkVersion}` : query;
  };

  const debouncedSearchChange = useCallback(
    debounce((value) => {
      const processedQuery = processSearchQuery(value);
      setSearchQuery(processedQuery);
      pageCache.clear();
      setPageCache(new Map());
      setCurrentPage(1);
      const cacheKey = `1_${processedQuery}`;
      if (!pageCache.has(cacheKey)) {
        setIsLicensesLoaded(false);
      }
    }, 600),
    []
  );

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    debouncedSearchChange(value);
  };

  const handleCloseError = async () => {
    setError(null);
    setIsNetworkError(false);
    setIsLicensesLoaded(false);
    pageCache.clear();
    setPageCache(new Map());
    await fetchAllData();
  };

  const handlePageChange = useCallback(async (newPage) => {
    if (newPage < 1 || newPage > totalPages || !isLicensesLoaded) return;

    const cacheKey = `${newPage}_${searchQuery}`;

    if (pageCache.has(cacheKey)) {
      const { licenses, pagination } = pageCache.get(cacheKey);
      setLicenses(licenses);
      setTotalPages(pagination.total_pages);
      setTotalItems(pagination.total_items);
      setCurrentPage(newPage);
      preloadPages(newPage + 1, searchQuery, totalPages).catch((err) =>
        console.warn(`Failed to preload pages: ${err.message}`)
      );
      return;
    }

    setIsLicensesLoaded(false);
    try {
      const { licenses: newLicenses, pagination } = await fetchPageData(newPage, searchQuery);
      if (isMounted.current) {
        setLicenses(newLicenses);
        setTotalPages(pagination.total_pages);
        setTotalItems(pagination.total_items);
        setCurrentPage(newPage);
        setIsLicensesLoaded(true);
        await preloadPages(newPage + 1, searchQuery, pagination.total_pages);
      }
    } catch (err) {
      console.error(`Failed to fetch page ${newPage}:`, err);
      setError(`Failed to fetch page ${newPage}: ${err.message}`);
      setIsLicensesLoaded(true);
    }
  }, [totalPages, isLicensesLoaded, searchQuery, pageCache, preloadPages, fetchPageData]);

  const renderPagination = () => {
    const pageButtons = [];
    const maxPagesToShow = 3;

    pageButtons.push(
      <button
        key="prev"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1 || !isLicensesLoaded}
        className={`px-3 py-1 text-sm rounded disabled:opacity-50 disabled:cursor-not-allowed
          ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
      >
        Previous
      </button>
    );

    pageButtons.push(
      <button
        key="page-1"
        onClick={() => handlePageChange(1)}
        disabled={!isLicensesLoaded}
        className={`px-3 py-1 text-sm rounded
          ${currentPage === 1 ? (theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white') : (theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')}
          ${!isLicensesLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        1
      </button>
    );

    if (totalPages <= maxPagesToShow + 1) {
      for (let i = 2; i < totalPages; i++) {
        pageButtons.push(
          <button
            key={`page-${i}`}
            onClick={() => handlePageChange(i)}
            disabled={!isLicensesLoaded}
            className={`px-3 py-1 text-sm rounded
              ${currentPage === i ? (theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white') : (theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')}
              ${!isLicensesLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {i}
          </button>
        );
      }
    } else {
      if (currentPage <= maxPagesToShow) {
        for (let i = 2; i <= maxPagesToShow; i++) {
          pageButtons.push(
            <button
              key={`page-${i}`}
              onClick={() => handlePageChange(i)}
              disabled={!isLicensesLoaded}
              className={`px-3 py-1 text-sm rounded
                ${currentPage === i ? (theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white') : (theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')}
                ${!isLicensesLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {i}
            </button>
          );
        }
        pageButtons.push(<span key="ellipsis-before-last" className={`px-3 py-1 text-sm ${theme === 'dark' ? 'text-white' : 'text-black'}`}>...</span>);
      } else if (currentPage > maxPagesToShow && currentPage < totalPages) {
        pageButtons.push(<span key="ellipsis-start" className={`px-3 py-1 text-sm ${theme === 'dark' ? 'text-white' : 'text-black'}`}>...</span>);
        pageButtons.push(
          <button
            key={`page-current-${currentPage}`}
            onClick={() => handlePageChange(currentPage)}
            disabled={!isLicensesLoaded}
            className={`px-3 py-1 text-sm rounded ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'}
              ${!isLicensesLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {currentPage}
          </button>
        );
        if (currentPage < totalPages - 1) {
          pageButtons.push(<span key="ellipsis-before-last" className={`px-3 py-1 text-sm ${theme === 'dark' ? 'text-white' : 'text-black'}`}>...</span>);
        }
      } else {
        pageButtons.push(<span key="ellipsis-start" className={`px-3 py-1 text-sm ${theme === 'dark' ? 'text-white' : 'text-black'}`}>...</span>);
      }
    }

    if (totalPages > 1) {
      pageButtons.push(
        <button
          key={`page-last-${totalPages}`}
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage === totalPages || !isLicensesLoaded}
          className={`px-3 py-1 text-sm rounded
            ${currentPage === totalPages ? (theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white') : (theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300')}
            ${!isLicensesLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {totalPages}
        </button>
      );
    }

    pageButtons.push(
      <button
        key="next"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages || !isLicensesLoaded}
        className={`px-3 py-1 text-sm rounded disabled:opacity-50 disabled:cursor-not-allowed
          ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
      >
        Next
      </button>
    );

    return pageButtons;
  };

  if (!isLoaded) {
    return (<></>);
  }

  return (
    <div className={`min-h-screen p-2 sm:p-4 flex flex-col items-center
      ${theme === 'dark' ? 'bg-black text-white' : 'bg-gray-100 text-black'}`}>
      {/* <BrowserInfo user={{ username, level: ulevel }} /> */}
      {error && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className={`p-4 sm:p-6 rounded-lg shadow-lg w-full max-w-xs sm:max-w-md mx-2 ${theme === 'dark' ? 'bg-red-600 text-white' : 'bg-red-500 text-white'}`}>
            <h2 className="text-lg sm:text-xl font-bold mb-2 sm:mb-4">Error</h2>
            <p className="text-sm sm:text-base">{error}</p>
            <button
              className={`mt-4 px-4 py-2 rounded w-full ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-200 hover:bg-gray-300'}`}
              onClick={handleCloseError}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div ref={headerRef} className={`fixed top-0 left-0 right-0 z-50 border-b border-dashed shadow-lg mb-2 sm:mb-0
        ${theme === 'dark' ? 'bg-black border-gray-600' : 'bg-white border-gray-200'}`}>
        <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 sm:py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex items-center justify-between w-full sm:w-auto gap-2">
              <div className={`rounded-lg px-3 py-1 sm:px-4 sm:py-2 flex items-center gap-2 ${theme === 'dark' ? 'bg-zinc-900' : 'bg-gray-200'}`}>
                <span className={`text-md sm:text-base ${theme === 'dark' ? 'text-zinc-300' : 'text-gray-600'}`}>Balance:</span>
                <span className={`font-bold text-md sm:text-base ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>₹{animatedBalance.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 sm:hidden relative" ref={profileRef}>
                <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                <span className={`font-medium text-md sm:text-sm ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>{username}</span>
                <img
                  src="https://img.freepik.com/premium-vector/avatar-profile-icon-flat-style-male-user-profile-vector-illustration-isolated-background-man-profile-sign-business-concept_157943-38764.jpg?w=100"
                  alt="GitHub Profile"
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 cursor-pointer hover:border-blue-500 transition-colors duration-200
        ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}
                  onClick={() => setShowDropdown(!showDropdown)}
                />
                {showDropdown && (
                  <div
                    data-dropdown
                    className={`sm:hidden absolute top-full right-0 mt-2 w-36 sm:w-40 shadow-lg rounded-lg overflow-hidden z-50 origin-top-right
      ${theme === 'dark' ? 'bg-gray-800' : 'bg-white border border-gray-200'}`}
                  >
                    <button
                      onClick={handleLogout}
                      className={`w-full text-left px-4 py-2 transition-colors duration-200 text-sm
        ${theme === 'dark' ? 'text-white hover:bg-gray-700' : 'text-black hover:bg-gray-100'}`}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-4">
              <div className="hidden sm:flex items-center gap-4">
                <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                {ulevel > 0 && (
                  <button
                    className={`font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg
                    ${theme === 'dark' ? 'bg-rose-500 hover:bg-rose-800 text-white' : 'bg-rose-400 hover:bg-rose-500 text-white'}`}
                    onClick={() => setShowGeneratePopup(true)}
                  >
                    Generate Key
                  </button>
                )}
                {ulevel === 3 && (
                  <Link href="/admin" className="focus:outline-none text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2  dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-900">Admin</Link>
            )}
              </div>
              <div className="hidden sm:flex items-center gap-2 relative" ref={profileRef}>
                <span className={`font-medium text-base ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>{username}</span>
                <img
                  src="https://img.freepik.com/premium-vector/avatar-profile-icon-flat-style-male-user-profile-vector-illustration-isolated-background-man-profile-sign-business-concept_157943-38764.jpg?w=100"
                  alt="GitHub Profile"
                  className={`w-10 h-10 rounded-full border-2 cursor-pointer hover:border-blue-500 transition-colors duration-200
                    ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}
                  onClick={() => setShowDropdown(!showDropdown)}
                />
                {showDropdown && (
                  <div className={`absolute top-full right-0 mt-2 w-40 shadow-lg rounded-lg overflow-hidden z-50 origin-top-right
                    ${theme === 'dark' ? 'bg-gray-800' : 'bg-white border border-gray-200'}`}>
                    <button
                      onClick={handleLogout}
                      className={`w-full text-left px-4 py-2 transition-colors duration-200
                        ${theme === 'dark' ? 'text-white hover:bg-gray-700' : 'text-black hover:bg-gray-100'}`}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
              <button
                className={`sm:hidden font-semibold px-4 py-2 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg w-full
                  ${theme === 'dark' ? 'bg-rose-500 hover:bg-rose-800 text-white' : 'bg-rose-400 hover:bg-rose-500 text-white'}`}
                onClick={() => setShowGeneratePopup(true)}
              >
                Generate Key
              </button>
              {ulevel === 3 && (
                  <Link href="/admin" className="sm:hidden focus:outline-none text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-2 py-2.5 me-2  dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-900">Admin</Link>
            )}
            </div>
          </div>
        </div>
      </div>

      <div ref={containerRef} className={`w-full max-w-full sm:max-w-[90rem] mx-auto p-2 sm:p-4 rounded-[0.5rem] mt-28 sm:mt-20 md:mt-15 xl:mt-15
        ${theme === 'dark' ? 'border border-gray-600' : 'border border-gray-200'}`}>
        <SearchInput
          inputValue={inputValue}
          onInputChange={handleSearchChange}
          isLicensesLoaded={isLicensesLoaded}
          inputRef={searchInputRef}
          theme={theme}
        />

        <div ref={tableRef} className="hidden xl:block p-0 sm:p-4 overflow-x-auto ">
          <table className={`w-full min-w-[700px] max-w-full text-center shadow-lg border-collapse rounded-xl table-fixed
            ${theme === 'dark' ? 'border-gray-400 border ' : 'bg-white'}`}>
            <thead ref={tableHeaderRef}>
              <tr className={theme === 'dark' ? 'text-white bg-zinc-800 !rounded-xl' : 'text-black bg-gray-300'}>
                <th className={`p-2 border-b w-[30px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}></th>
                <th className={`p-2 border-b text-left text-xs sm:text-sm w-[120px] sm:w-[170px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>License Key</th>
                <th className={`p-2 border-b text-left text-xs sm:text-sm w-[140px] sm:w-[240px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Expiry Time</th>
                <th className={`p-2 border-b text-left text-xs sm:text-sm w-[140px] sm:w-[240px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Last Login</th>
                <th className={`p-2 border-b text-left text-xs sm:text-sm w-[60px] sm:w-[80px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Brand</th>
                <th className={`p-2 border-b text-left text-xs sm:text-sm w-[90px] sm:w-[170px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Model</th>
                <th className={`p-2 border-b text-left text-xs sm:text-sm w-[60px] sm:w-[90px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Android</th>
                {ulevel === 3 && (
                  <th className={`p-2 border-b text-left text-xs sm:text-sm w-[80px] sm:w-[120px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Generated by</th>
                )}
                <th className={`p-2 border-b text-xs sm:text-sm w-[120px] sm:w-[200px] ${theme === 'dark' ? 'border-gray-400' : 'border-gray-200'}`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isInitialLoad && !isLicensesLoaded ? (
                <tr>
                  <td colSpan="8" className={`p-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Loading licenses...
                  </td>
                </tr>
              ) : licenses.length === 0 && !isInitialLoad ? (
                <tr>
                  <td colSpan="8" className={`p-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    No licenses found.
                  </td>
                </tr>
              ) : (
                licenses.map((license) => (
                  <LicenseRow
                    key={license.key}
                    license={license}
                    isOnline={isOnline}
                    getAndroidVersion={getAndroidVersion}
                    successfulResets={successfulResets}
                    handleResetHWID={handleResetHWID}
                    handleBanToggle={handleBanToggle}
                    theme={theme}
                    ulevel={ulevel}
                    username={username}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div ref={cardRef} className="xl:hidden space-y-2 md:space-y-4">
          {isInitialLoad && !isLicensesLoaded ? (
            <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Loading licenses...
            </p>
          ) : licenses.length === 0 && !isInitialLoad ? (
            <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              No licenses found.
            </p>
          ) : (
            licenses.map((license) => (
              <LicenseCard
                key={license.key}
                license={license}
                isOnline={isOnline}
                getAndroidVersion={getAndroidVersion}
                successfulResets={successfulResets}
                handleResetHWID={handleResetHWID}
                handleBanToggle={handleBanToggle}
                activeDropdown={activeDropdown}
                setActiveDropdown={setActiveDropdown}
                theme={theme}
                ulevel={ulevel}
                username={username}
              />
            ))
          )}
        </div>

        <div ref={paginationRef} className="mt-2 sm:mt-4 flex justify-center items-center gap-1 flex-nowrap overflow-x-auto">
          {renderPagination()}
        </div>
      </div>

      {showGeneratePopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/25 backdrop-blur-sm z-50">
          <div className={`border border-dashed p-3 sm:p-6 rounded-lg shadow-lg w-full max-w-xs sm:max-w-md mx-2
            ${theme === 'dark' ? 'bg-black border-gray-600' : 'bg-white border-gray-200'}`}>
            <div className="flex justify-between items-center">
              <h2 className={`text-lg sm:text-xl font-bold mb-2 sm:mb-4 ${theme === 'dark' ? 'text-white' : 'text-black'}`}>Generate Key</h2>
              <button
                className={`rounded p-1 sm:p-2 ${theme === 'dark' ? 'bg-black hover:bg-gray-800' : 'bg-white hover:bg-gray-100'}`}
                onClick={() => setShowGeneratePopup(false)}
              >
                <svg
                  className={`h-5 w-5 sm:h-6 sm:w-6 ${theme === 'dark' ? 'text-white' : 'text-black'}`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <label className={`block text-sm mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Select Product</label>
            <select
              className={`w-full p-2 rounded mb-4 focus:outline-none focus:ring-0 ${theme === 'dark'
                ? 'bg-zinc-700 text-white border border-zinc-600 focus:border-zinc-600'
                : 'bg-gray-100 text-black border border-gray-300 focus:border-gray-300'
                }`}
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option>Vision</option>
              <option>Lethal</option>
            </select>

            <label className={`block text-sm mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Duration</label>
            <select
              className={`w-full p-2 rounded mb-4 focus:outline-none focus:ring-0 ${theme === 'dark'
                ? 'bg-zinc-700 text-white border border-zinc-600 focus:border-zinc-600'
                : 'bg-gray-100 text-black border border-gray-300 focus:border-gray-300'
                }`}
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
            >
              <option>Day</option>
              <option>Week</option>
              {ulevel === 3 && (
                <>
                  <option>Month</option>
                  <option>Test</option>
                  <option>Lifetime</option>
                </>
              )}
            </select>

            <label className={`block text-sm mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Number of Keys</label>
            <input
              type="number"
              min="1"
              max="30"
              value={numberOfKeys}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 1;
                setNumberOfKeys(value > 30 ? 1 : Math.max(1, value));
              }}
              onClick={(e) => e.target.select()}
              className={`w-full p-2 rounded mb-4 border focus:outline-none focus:border-blue-500
                ${theme === 'dark' ? 'bg-zinc-700 text-white border-gray-600' : 'bg-white text-black border-gray-300'}`}
            />
            <div className="flex justify-between">
              <button
                className={`px-4 py-2 rounded w-full ${theme === 'dark' ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-rose-400 hover:bg-rose-500 text-white'}`}
                onClick={handleGenerateKey}
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}