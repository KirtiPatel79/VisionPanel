"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

//const API_URL = process.env.NEXT_PUBLIC_API_URL;
const API_URL = "https://xapilethalxvision.global.ssl.fastly.net/";
//const API_URL = "http://127.0.0.1:8555/";
const API_URL_1 = "https://apiv2.nodepanel.site/";

export default function SidebarNavigation() {
  const [isMounted, setIsMounted] = useState(false); // Track client-side mounting
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("recharge");
  const [username, setUsername] = useState("Admin");
  const [xusername, setXusername] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [ulevel, setUlevel] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false); // For mobile sidebar toggle
  const router = useRouter();
  const sidebarRef = useRef(null);
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [accountsLoaded, setAccountsLoaded] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editAccount, setEditAccount] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [extendKey, setExtendKey] = useState("");
  const [extendDate, setExtendDate] = useState("");
  const [extendLoading, setExtendLoading] = useState(false);
  const [extendMessage, setExtendMessage] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addAccount, setAddAccount] = useState({ username: '', password: '', level: 1, balance: '' });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");

  // Dummy data for accounts fallback
  const dummyAccounts = [
    { username: 'Dushyant', password: '@n7*P', level: 3, balance: '48,770' },
    { username: 'Dushyant67', password: '!yNt#L', level: 1, balance: '5,600' },
    { username: 'Dushyant67', password: '!yNt#L', level: 1, balance: '5,600' },
    { username: 'Dushyant67', password: '!yNt#L', level: 1, balance: '5,600' },
  ];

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
          API_URL,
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
  }, [router]);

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
    if (!xusername.trim()) {
      setMessage("Please enter a username.");
      return;
    }
    if (!fundAmount || isNaN(fundAmount) || parseFloat(fundAmount) <= 0) {
      setMessage("Please enter a valid amount greater than 0.");
      return;
    }
    if(username==xusername){
      setMessage("Please enter a valid Username.");
      return;
    }

    try {
      const response = await axios.post(API_URL, {}, {
        headers: {
          "X-BrowserData": `RechargeUserBrowser;${xusername};${fundAmount}`,
          "Auth-Token": localStorage.getItem("auth-token")
        },
      });
      if (response.data === "Success") {
        setMessage("Funds added successfully!");
        setXusername("");
        setAmount("");
      } else {
        setMessage(response.data);
      }
    } catch (error) {
      setMessage("Error: " + (error.response?.data?.message || error.message));
    }
  };

  // Fetch accounts when View Licenses tab is clicked
  const handleTabClick = async (key) => {
    setActiveSection(key);
    if (key === "viewLicenses" && !accountsLoaded) {
      setAccountsLoading(true);
      try {
        const token = localStorage.getItem("auth-token");
        const response = await axios.post(
          API_URL,
          {},
          {
            headers: {
              "X-BrowserData": `GetAllUsers`,
              "Auth-Token": token,
            },
          }
        );
        // Expecting response.data to be an array of user objects
        // Example: [{ username, password, level, balance }, ...]
        const apiAccounts = response.data.accounts || [];
        setAccounts(apiAccounts.length > 0 ? apiAccounts : dummyAccounts);
        setAccountsLoaded(true);
      } catch (err) {
        setAccounts(dummyAccounts);
      }
      setAccountsLoading(false);
    }
    if (key !== "viewLicenses") {
      setAccountsLoaded(false);
      setAccounts([]);
    }
  };

  // Open edit modal with selected account
  const handleEditClick = (account) => {
    setEditAccount({ ...account });
    setEditModalOpen(true);
    setEditError("");
  };

  // Handle edit form changes
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditAccount((prev) => ({ ...prev, [name]: value }));
  };

  // Save edited account
  const handleEditSave = async () => {
    setEditLoading(true);
    setEditError("");
    try {
      const token = localStorage.getItem("auth-token");
      // Example API call, adjust payload as needed
      await axios.post(
        API_URL,
        {},
        {
          headers: {
            "X-BrowserData": `UpdateUser;${editAccount.username};${editAccount.password};${editAccount.level};${editAccount.balance}`,
            "Auth-Token": token,
          },
        }
      );
      // Update local state
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.username === editAccount.username ? { ...editAccount } : acc
        )
      );
      setEditModalOpen(false);
    } catch (err) {
      setEditError("Failed to update user. Please try again.");
    }
    setEditLoading(false);
  };

  const handleExtendTime = async () => {
    setExtendLoading(true);
    setExtendMessage("");
    if (!extendKey.trim() || !extendDate) {
      setExtendMessage("Please enter a license key and select a date.");
      setExtendLoading(false);
      return;
    }
    try {
      const token = localStorage.getItem("auth-token");
      // Example API call, adjust payload as needed
      await axios.post(
        API_URL,
        {},
        {
          headers: {
            "X-BrowserData": `ExtendLicense;${extendKey};${extendDate}`,
            "Auth-Token": token,
          },
        }
      );
      setExtendMessage("License extended successfully!");
      setExtendKey("");
      setExtendDate("");
    } catch (err) {
      setExtendMessage("Failed to extend license. Please try again.");
    }
    setExtendLoading(false);
  };

  // Handle add member form changes
  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setAddAccount((prev) => ({ ...prev, [name]: value }));
  };

  // Save new member
  const handleAddSave = async () => {
    setAddLoading(true);
    setAddError("");
    try {
      const token = localStorage.getItem("auth-token");
      // Example API call, adjust payload as needed
      await axios.post(
        API_URL,
        {},
        {
          headers: {
            "X-BrowserData": `CreateUser;${addAccount.username};${addAccount.password};${addAccount.level};${addAccount.balance}`,
            "Auth-Token": token,
          },
        }
      );
      setAccounts((prev) => [...prev, { ...addAccount }]);
      setAddModalOpen(false);
      setAddAccount({ username: '', password: '', level: 1, balance: '' });
    } catch (err) {
      setAddError("Failed to add user. Please try again.");
    }
    setAddLoading(false);
  };

  // Delete member
  const handleDeleteAccount = async (username) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem("auth-token");
      await axios.post(
        API_URL,
        {},
        {
          headers: {
            "X-BrowserData": `DeleteUser;${username}`,
            "Auth-Token": token,
          },
        }
      );
      setAccounts((prev) => prev.filter(acc => acc.username !== username));
    } catch (err) {
      alert('Failed to delete user.');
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
                  id="xusername"
                  value={xusername}
                  onChange={(e) => setXusername(e.target.value)}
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
                    onClick={() => { setAmount("6000"); handleAddFunds(6000); }}
                  >
                    Add $5000
                  </button>
                  <button
                    type="button"
                    className="text-white bg-gradient-to-r from-purple-400 to-pink-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-purple-300 dark:focus:ring-purple-800 font-medium rounded-lg text-sm px-4 py-2 text-center mb-2"
                    onClick={() => { setAmount("12000"); handleAddFunds(12000); }}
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
            <h2 className="text-2xl font-bold text-white mb-4">Extend Time</h2>
            <p className="mb-4 text-gray-400">Paste the license key and select the new expiry date.</p>
            <div className="mt-6 space-y-6 max-w-md">
              <div>
                <label htmlFor="extendKey" className="block text-sm font-medium text-gray-300 mb-1">License Key</label>
                <input
                  type="text"
                  id="extendKey"
                  value={extendKey}
                  onChange={e => setExtendKey(e.target.value)}
                  placeholder="Paste license key"
                  className="p-2 w-full rounded bg-black border border-gray-800 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label htmlFor="extendDate" className="block text-sm font-medium text-gray-300 mb-1">New Expiry Date</label>
                <input
                  type="date"
                  id="extendDate"
                  value={extendDate}
                  onChange={e => setExtendDate(e.target.value)}
                  className="p-2 w-full rounded bg-black border border-gray-800 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <button
                className="w-full text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-cyan-800 font-medium rounded-lg text-base px-5 py-2.5 text-center"
                onClick={handleExtendTime}
                disabled={extendLoading}
              >
                {extendLoading ? 'Extending...' : 'Extend'}
              </button>
              {extendMessage && (
                <div className={`mt-2 text-sm ${extendMessage.includes('success') ? 'text-green-400' : 'text-red-400'}`}>{extendMessage}</div>
              )}
            </div>
          </div>
        );
      case "viewLicenses":
        return (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">View Licenses</h2>
            <p className="mb-4 text-gray-400">List of current user accounts:</p>
            {accountsLoading ? (
              <div className="text-white">Loading accounts...</div>
            ) : accounts.length > 0 ? (
              <div className="relative overflow-x-auto shadow-md">
                <div className="flex justify-between items-center mb-2">
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    onClick={() => setAddModalOpen(true)}
                  >
                    Add Member
                  </button>
                </div>
                <table className="w-full text-sm text-left text-gray-200 bg-black border border-gray-700 sm:rounded-lg">
                  <thead className="text-xs uppercase bg-blue-600 text-gray-300 border-b border-gray-700">
                    <tr>
                      <th scope="col" className="px-6 py-3">Username</th>
                      <th scope="col" className="px-6 py-3">Password</th>
                      <th scope="col" className="px-6 py-3">Level</th>
                      <th scope="col" className="px-6 py-3">Balance</th>
                      <th scope="col" className="px-6 py-3">Edit</th>
                      <th scope="col" className="px-6 py-3">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((acc, idx) => (
                      <tr key={idx} className={
                        `border-b border-gray-700 ${idx % 2 === 0 ? 'bg-zinc-900' : 'bg-black'} hover:bg-zinc-800`
                      }>
                        <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">{acc.username}</th>
                        <td className="px-6 py-4 text-gray-200">{acc.password}</td>
                        <td className="px-6 py-4 text-gray-200">{acc.level}</td>
                        <td className="px-6 py-4 text-gray-200">{acc.balance}</td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            className="font-medium text-blue-400 hover:text-blue-300 underline underline-offset-2 focus:outline-none"
                            onClick={() => handleEditClick(acc)}
                          >
                            Edit
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            className="font-medium text-red-400 hover:text-red-300 underline underline-offset-2 focus:outline-none"
                            onClick={() => handleDeleteAccount(acc.username)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-gray-400">No accounts found.</div>
            )}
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
                onClick={async e => { e.preventDefault(); setSidebarOpen(false); await handleTabClick(item.key); }}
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
              onClick={async e => { e.preventDefault(); await handleTabClick(item.key); }}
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
      {/* Edit Account Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-gray-700 rounded-lg shadow-xl p-6 w-full max-w-md mx-2 flex flex-col gap-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-white">Edit User</h3>
              <button
                className="text-gray-400 hover:text-white p-1 rounded-full focus:outline-none"
                onClick={() => setEditModalOpen(false)}
                aria-label="Close"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={e => { e.preventDefault(); handleEditSave(); }}>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Username</label>
                <input
                  name="username"
                  value={editAccount.username}
                  onChange={handleEditChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Password</label>
                <input
                  name="password"
                  value={editAccount.password}
                  onChange={handleEditChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Level</label>
                <input
                  name="level"
                  type="number"
                  min="1"
                  max="3"
                  value={editAccount.level}
                  onChange={handleEditChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Balance</label>
                <input
                  name="balance"
                  value={editAccount.balance}
                  onChange={handleEditChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              {editError && <div className="text-red-400 text-sm mb-2">{editError}</div>}
              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-700 text-white hover:bg-gray-600 focus:outline-none"
                  onClick={() => setEditModalOpen(false)}
                  disabled={editLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 focus:outline-none disabled:opacity-50"
                  disabled={editLoading}
                >
                  {editLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Add Member Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-gray-700 rounded-lg shadow-xl p-6 w-full max-w-md mx-2 flex flex-col gap-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-white">Add Member</h3>
              <button
                className="text-gray-400 hover:text-white p-1 rounded-full focus:outline-none"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={e => { e.preventDefault(); handleAddSave(); }}>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Username</label>
                <input
                  name="username"
                  value={addAccount.username}
                  onChange={handleAddChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Password</label>
                <input
                  name="password"
                  value={addAccount.password}
                  onChange={handleAddChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Level</label>
                <input
                  name="level"
                  type="number"
                  min="1"
                  max="3"
                  value={addAccount.level}
                  onChange={handleAddChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm text-gray-300 mb-1">Balance</label>
                <input
                  name="balance"
                  value={addAccount.balance}
                  onChange={handleAddChange}
                  className="w-full p-2 rounded bg-zinc-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              {addError && <div className="text-red-400 text-sm mb-2">{addError}</div>}
              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-700 text-white hover:bg-gray-600 focus:outline-none"
                  onClick={() => setAddModalOpen(false)}
                  disabled={addLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 focus:outline-none disabled:opacity-50"
                  disabled={addLoading}
                >
                  {addLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}