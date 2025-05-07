"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

const API_URL = "https://xapilethalxvision.global.ssl.fastly.net/";
const API_URL_1 = "https://apiv2.nodepanel.site/";

export default function SidebarNavigation() {
  const [isMounted, setIsMounted] = useState(false); // Track client-side mounting
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("recharge");
  const [username, setUsername] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [ulevel, setUlevel] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false); // For mobile sidebar toggle
  const router = useRouter();
  const sidebarRef = useRef(null);

  // Set isMounted to true only on client-side
  useEffect(() => {
    setIsMounted(true);
    // Fetch user info from API or localStorage
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("auth-token");
        if (!token) {
          router.push("/login");
          return;
        }
        const response = await axios.post(
          "https://xapilethalxvision.global.ssl.fastly.net/",
          {},
          {
            headers: {
              "X-BrowserData": `GetUserInfo`,
              "Auth-Token": token,
            },
          }
        );
        const [s_username, , s_level] = response.data.split(";");
        setUsername(s_username);
        setUlevel(parseInt(s_level) || 0);
        if (parseInt(s_level) !== 3) {
          router.push("/dashboard");
        }
      } catch (err) {
        router.push("/login");
      }
    };
    fetchUser();
  }, []);

  // Close sidebar on outside click (mobile only)
  useEffect(() => {
    if (!sidebarOpen) return;
    function handleClick(e) {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setSidebarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [sidebarOpen]);

  const toggleTeamDropdown = () => {
    setIsTeamDropdownOpen(!isTeamDropdownOpen);
  };

  const handleAddFunds = async (quickAmount) => {
    const fundAmount = quickAmount !== undefined ? quickAmount : amount;
    if (!username.trim()) {
      setMessage("Please enter a username.");
      return;
    }
    if (!fundAmount || isNaN(fundAmount) || parseFloat(fundAmount) <= 0) {
      setMessage("Please enter a valid amount greater than 0.");
      return;
    }

    try {
      const response = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `RechargeUserBrowser;${username};${fundAmount}`,
          "Auth-Token": localStorage.getItem("auth-token")
        },
      });
      if (response.data === "Success") {
        setMessage("Funds added successfully!");
        setUsername("");
        setAmount("");
      } else {
        setMessage(response.data);
      }
    } catch (error) {
      setMessage("Error: " + (error.response?.data?.message || error.message));
    }
  };

  const renderContent = () => {
    if (!isMounted) return null; // Prevent rendering until mounted

    switch (activeSection) {
      case "recharge":
        return (
          <div>
            <h2 className="text-2xl font-bold text-white">Recharge</h2>
            <div className="mt-4">
            <Link href="/dashboard" className={` text-white bg-gradient-to-r from-cyan-500 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-cyan-300 dark:focus:ring-cyan-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center  me-2 mb-2`}>Go to Dashboard</Link>
            </div>
            <p className="mt-4 text-gray-400">Add funds or credits to your account.</p>
            <div className="mt-6 space-y-6">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-300">
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  value=""
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="mt-2 p-2 sm:p-3 w-full max-w-xs bg-black border border-gray-800 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-300">
                  Amount ($)
                </label>
                <div className="flex gap-2 mb-2 flex-wrap">
                  <button
                    type="button"
                    className="text-white bg-gradient-to-r from-green-400 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-green-300 dark:focus:ring-green-800 font-medium rounded-lg text-sm px-4 py-2 text-center mb-2"
                    onClick={() => { setAmount("5000"); handleAddFunds(5000); }}
                  >
                    Add $5000
                  </button>
                  <button
                    type="button"
                    className="text-white bg-gradient-to-r from-purple-400 to-pink-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-purple-300 dark:focus:ring-purple-800 font-medium rounded-lg text-sm px-4 py-2 text-center mb-2"
                    onClick={() => { setAmount("10000"); handleAddFunds(10000); }}
                  >
                    Add $10000
                  </button>
                </div>
                <input
                  type="number"
                  id="amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter custom amount"
                  className="mt-2 p-2 sm:p-3 w-full max-w-xs bg-black border border-gray-800 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  min="1"
                  step="0.01"
                />
              </div>
              <button
                className="text-white bg-gradient-to-r from-cyan-500 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-cyan-300 dark:focus:ring-cyan-800 font-medium rounded-lg text-base px-5 py-2.5 text-center me-2 mb-2"
                onClick={() => handleAddFunds()}
              >
                Add Funds
              </button>
              {message && (
                <p className={`mt-4 ${message.includes("success") ? "text-green-400" : "text-red-400"}`}>
                  {message}
                </p>
              )}
            </div>
          </div>
        );
      case "extendTime":
        return (
          <div>
            <h2 className="text-2xl font-bold text-white">Extend Time</h2>
            <p className="mt-4 text-gray-400">Extend the duration of your licenses. Select a license to extend.</p>
            <select className="mt-6 p-3 bg-black border border-gray-800 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200">
              <option>License 1 - Expires: 2025-05-01</option>
              <option>License 2 - Expires: 2025-04-15</option>
            </select>
            <button className="mt-4 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-all duration-200 shadow-lg hover:shadow-blue-500/20">
              Extend
            </button>
          </div>
        );
      case "viewLicenses":
        return (
          <div>
            <h2 className="text-2xl font-bold text-white">View Licenses</h2>
            <p className="mt-4 text-gray-400">List of current licenses:</p>
            <ul className="mt-4 text-gray-400 space-y-2">
              <li>License 1 - Active - Expires: 2025-05-01</li>
              <li>License 2 - Active - Expires: 2025-04-15</li>
              <li>License 3 - Expired - 2025-03-01</li>
            </ul>
          </div>
        );
      case "generateKeys":
        return (
          <div>
            <h2 className="text-2xl font-bold text-white">Generate Keys</h2>
            <p className="mt-4 text-gray-400">Generate new license keys for distribution.</p>
            <input
              type="number"
              placeholder="Number of keys"
              className="mt-6 p-3 bg-black border border-gray-800 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              min="1"
              max="30"
            />
            <button className="mt-4 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-all duration-200 shadow-lg hover:shadow-blue-500/20">
              Generate
            </button>
          </div>
        );
      case "licenseHistory":
        return (
          <div>
            <h2 className="text-2xl font-bold text-white">License History</h2>
            <p className="mt-4 text-gray-400">History of license activities:</p>
            <ul className="mt-4 text-gray-400 space-y-2">
              <li>2025-04-01: Generated 5 keys</li>
              <li>2025-03-15: Extended License 1</li>
              <li>2025-03-01: License 3 expired</li>
            </ul>
          </div>
        );
      default:
        return <div><h2 className="text-2xl font-bold text-white">Select a Section</h2></div>;
    }
  };

  // Render nothing until mounted on client to avoid SSR mismatch
  if (!isMounted || ulevel !== 3) {
    return null; // Or a minimal static placeholder if required
  }

  return (
    <div className="flex flex-col h-screen bg-black">
      {/* Topbar for mobile */}
      <div className="flex items-center justify-between sm:hidden px-4 py-3 border-b border-gray-900 bg-black z-20">
        <button
          aria-label="Open sidebar"
          onClick={() => setSidebarOpen(true)}
          className="focus:outline-none"
        >
          <img
            src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
            alt="Open menu"
            className="w-10 h-10 rounded-full"
          />
        </button>
        <span className="text-white font-semibold text-lg">Admin Dashboard</span>
        <span className="text-gray-400 text-sm">{username}</span>
      </div>
      {/* Sidebar overlay for mobile only */}
      <div
        className={`fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity duration-200 ${sidebarOpen ? 'block' : 'hidden'} sm:hidden`}
        aria-hidden={!sidebarOpen}
      >
        <div
          ref={sidebarRef}
          className={`absolute left-0 top-0 h-full w-64 bg-black border-r border-gray-900 text-white flex flex-col shadow-xl transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="p-4 border-b border-gray-900 flex items-center space-x-3">
            <img
              src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
              alt="GitHub Profile"
              className="w-10 h-10 rounded-full"
            />
            <div>
              <div className="flex items-center">
                <span className="text-sm font-medium">{username || "Admin"}</span>
              </div>
              <span className="text-xs text-gray-500">Admin (Level 3)</span>
            </div>
          </div>
          <nav className="flex-1 p-2 flex flex-col space-y-2 overflow-y-auto">
            {[
              { key: "recharge", label: "Recharge", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-9c-1.657 0-3 .895-3 2s1.343 2 3 2m-3-4c0-1.11.402-2.08 1-2.599M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
              { key: "extendTime", label: "Extend Time", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
              { key: "viewLicenses", label: "View Licenses", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> },
              { key: "generateKeys", label: "Generate Keys", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
              { key: "licenseHistory", label: "License History", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg> },
            ].map(item => (
              <a
                key={item.key}
                href="#"
                onClick={e => { e.preventDefault(); setActiveSection(item.key); setSidebarOpen(false); }}
                className={`flex items-center p-3 rounded-lg ${activeSection === item.key ? "bg-gray-900 text-white" : "text-gray-400 hover:bg-gray-900 hover:text-white transition-all duration-200"}`}
              >
                {item.icon}
                <span className="ml-3 text-sm">{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
      {/* Sidebar for desktop (always visible) */}
      <div className="hidden sm:flex w-64 bg-black border-r border-gray-900 text-white flex-col h-full fixed left-0 top-0 bottom-0 z-10">
        <div className="p-4 border-b border-gray-900 flex items-center space-x-3">
          <img
            src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
            alt="GitHub Profile"
            className="w-10 h-10 rounded-full"
          />
          <div>
            <div className="flex items-center">
              <span className="text-sm font-medium">{username || "Admin"}</span>
            </div>
            <span className="text-xs text-gray-500">Admin (Level 3)</span>
          </div>
        </div>
        <nav className="flex-1 p-4 flex flex-col space-y-2 overflow-y-auto">
          {[
            { key: "recharge", label: "Recharge", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-9c-1.657 0-3 .895-3 2s1.343 2 3 2m-3-4c0-1.11.402-2.08 1-2.599M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
            { key: "extendTime", label: "Extend Time", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
            { key: "viewLicenses", label: "View Licenses", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> },
            { key: "generateKeys", label: "Generate Keys", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
            { key: "licenseHistory", label: "License History", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg> },
          ].map(item => (
            <a
              key={item.key}
              href="#"
              onClick={e => { e.preventDefault(); setActiveSection(item.key); }}
              className={`flex items-center p-3 rounded-lg ${activeSection === item.key ? "bg-gray-900 text-white" : "text-gray-400 hover:bg-gray-900 hover:text-white transition-all duration-200"}`}
            >
              {item.icon}
              <span className="ml-3 text-sm">{item.label}</span>
            </a>
          ))}
        </nav>
      </div>
      {/* Main Content */}
      <div className="flex-1 p-2 sm:p-8 bg-black overflow-y-auto sm:ml-64">
        {renderContent()}
      </div>
    </div>
  );
}