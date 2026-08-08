import { Search, Bell, Sun, Moon, User, LogOut, CircleCheck, ChevronRight, ExternalLink, Mail, CheckCheck, BellRing } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import logo from "../assets/dashboard/Logo.png";
import defaultProfileImg from "../assets/dashboard/profile.jpg";
import alertIcon from "../assets/dashboard/pending.png";
import messageIcon from "../assets/dashboard/notification.png";
import successIcon from "../assets/dashboard/completed.png";
import { useNavigate } from "react-router-dom";
import api from "../utils/axiosConfig";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../components/Toast";

export default function Topbar({ darkMode, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [status, setStatus] = useState("Available");
  const [showLogout, setShowLogout] = useState(false);
  const [user, setUser] = useState(null);
  const [profileImage, setProfileImage] = useState(defaultProfileImg);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState("unread"); // "unread" or "read"

  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const popupRef = useRef(null);
  const profileRef = useRef(null);
  const toast = useToast();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
  console.log("🔍 API_BASE_URL from env:", import.meta.env.VITE_API_BASE_URL);
  console.log("🔍 Full import.meta.env:", import.meta.env);

  const getStatusStyles = (status) => {
    switch (status) {
      case "Available":
        return { text: "text-green-500", dot: "bg-green-500" };
      case "Offline":
        return { text: "text-red-500", dot: "bg-red-500" };
      case "Do not disturb":
        return { text: "text-gray-500", dot: "bg-gray-500" };
      case "Be right back":
        return { text: "text-yellow-500", dot: "bg-yellow-500" };
      default:
        return { text: "text-green-500", dot: "bg-green-500" };
    }
  };

  const statusStyle = getStatusStyles(status);

  const clearSearchInput = () => {
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
      setSearchQuery("");
    }
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target) &&
        profileRef.current &&
        !profileRef.current.contains(e.target)
      ) {
        setOpen(false);
        setProfileOpen(false);
        setStatusOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const savedStatus = localStorage.getItem("userStatus");
    if (savedStatus) setStatus(savedStatus);
  }, []);

  useEffect(() => {
    fetchUserData();
    fetchNotifications();
    fetchUnreadCount();
  }, []);

  useEffect(() => {
    clearSearchInput();

    const timer1 = setTimeout(clearSearchInput, 50);
    const timer2 = setTimeout(clearSearchInput, 100);
    const timer3 = setTimeout(clearSearchInput, 200);
    const timer4 = setTimeout(clearSearchInput, 500);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        clearSearchInput();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("load", clearSearchInput);

    const observer = new MutationObserver(() => {
      if (searchInputRef.current && searchInputRef.current.value !== searchQuery) {
        if (searchInputRef.current.value.includes('@') ||
          (searchInputRef.current.value && !searchQuery)) {
          clearSearchInput();
        }
      }
    });

    if (searchInputRef.current) {
      observer.observe(searchInputRef.current, {
        attributes: true,
        attributeFilter: ['value']
      });
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("load", clearSearchInput);
      observer.disconnect();
    };
  }, []);

  const fetchUserData = async () => {
  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);

      if (userData.id) {
        const response = await api.get(`/users/${userData.id}`);
        if (response.data.profile_picture) {
          const imageUrl = `${API_BASE_URL}/${response.data.profile_picture}`;
          setProfileImage(imageUrl);
        }
      }
    }
  } catch (error) {
    console.error("Error fetching user data:", error);
  }
};

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get("/notifications/");
      console.log("Notifications received:", response.data);

      const formattedNotifications = response.data.map((notif) => {
        let title = "Notification";
        if (notif.message) {
          if (notif.message.includes("ticket")) {
            title = "Ticket Update";
          } else if (notif.message.includes("Welcome")) {
            title = "Welcome";
          } else {
            title = notif.message.substring(0, 30);
          }
        }

        return {
          id: notif.id,
          title: title,
          desc: notif.message || "New notification",
          time: formatTimeAgo(notif.created_at),
          unread: !notif.is_read,
          icon: messageIcon,
        };
      });

      setNotifications(formattedNotifications);
      setUnreadCount(formattedNotifications.filter(n => n.unread).length);
      console.log("Formatted notifications:", formattedNotifications);
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get("/notifications/unread-count");
      setUnreadCount(response.data.unread_count);
    } catch (error) {
      console.log("Unread count fetch error:", error);
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour ago`;
    return `${diffDays} day ago`;
  };

  const handleNotificationClick = async (notification) => {
    console.log("Notification clicked:", notification);

    try {
      await api.put(`/notifications/${notification.id}/read`);
      const updatedNotifications = notifications.map(notif =>
        notif.id === notification.id ? { ...notif, unread: false } : notif
      );
      setNotifications(updatedNotifications);
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }

    setOpen(false);
    navigate("/notifications");
  };

  const handleMarkAllRead = async () => {
    console.log("Marking all as read");

    try {
      await api.put("/notifications/mark-all-read");
      const updatedNotifications = notifications.map(notif => ({
        ...notif,
        unread: false
      }));
      setNotifications(updatedNotifications);
      setUnreadCount(0);
      
      toast.success("All notifications marked as read", {
        title: "Success",
        duration: 3000,
      });
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("Failed to mark all as read", {
        title: "Error",
        duration: 3000,
      });
    }
  };

  const handleViewAll = () => {
    console.log("Viewing all notifications");
    setOpen(false);
    navigate("/notifications");
  };

  // ✅ UPDATED LOGOUT FUNCTION
  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      console.log("🚪 Logging out user...");
      
      const response = await api.post(
        "/auth/logout",
        {},
        {
          withCredentials: true,
        }
      );
      
      console.log("✅ Logout response:", response.data);
      
      localStorage.removeItem("user");
      localStorage.removeItem("rememberEmail");
      localStorage.removeItem("rememberedUsername");
      localStorage.removeItem("userStatus");
      
      sessionStorage.clear();
      
      toast.success("Logged out successfully! 👋", {
        title: "See you soon!",
        duration: 3000,
      });
      
      setShowLogout(false);
      
      setTimeout(() => {
        navigate("/login");
      }, 500);
      
    } catch (error) {
      console.error("❌ Logout error:", error);
      
      localStorage.clear();
      sessionStorage.clear();
      
      toast.error(
        error.response?.data?.detail || "Logout failed. Redirecting to login...",
        {
          title: "Error",
          duration: 4000,
          action: true,
          actionLabel: "Retry",
          onActionClick: () => {
            handleLogout();
          },
        }
      );
      
      setTimeout(() => {
        navigate("/login");
      }, 1000);
      
    } finally {
      setIsLoggingOut(false);
    }
  };

  const dropdownAnimation = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.25, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: { duration: 0.2, ease: "easeIn" },
    },
  };

  // Get filtered notifications based on active tab
  const getFilteredNotifications = () => {
    if (activeTab === "unread") {
      return notifications.filter(n => n.unread);
    } else {
      return notifications.filter(n => !n.unread);
    }
  };

  const filteredNotifications = getFilteredNotifications();

  return (
    <div
      className={`fixed top-0 left-0 right-0 h-[81px] px-6 flex justify-between items-center z-10 transition-colors duration-300
rounded-b-[30px]
        ${darkMode
          ? "bg-[#101828] border-b border-[#1E293B] text-white"
          : "bg-white border-b border-gray-200 text-black"
        }`}
      style={{ fontFamily: "Inter" }}
    >
      <div className="flex items-center gap-[12px] w-[174px] h-[44px]">
        <img src={logo} className="w-[36px] h-[36px] object-contain rounded-[12px]" alt="logo" />
        <div className="flex flex-col justify-center leading-none">
          <p className={`text-[18px] font-semibold ${darkMode ? "text-white" : "text-blue-600"}`}>
            Support Hub
          </p>
          <p className={`text-[12px] mt-2 ${darkMode ? "text-slate-400" : "text-gray-600"}`}>
            Team Ticketing
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className={`relative w-[320px] h-[42px] rounded-[12px] ${darkMode ? "bg-slate-900" : "bg-[#F5F7FB]"}`}>
          <Search className={`absolute left-3 top-[11px] w-5 h-5 ${darkMode ? "text-slate-500" : "text-gray-400"}`} />
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            name="search_term"
            id="search_input"
            data-form-type="other"
            data-lpignore="true"
            data-1p-ignore="true"
            className={`w-full h-full pl-10 pr-3 rounded-[12px] bg-transparent outline-none text-[14px] ${darkMode ? "text-slate-100 placeholder:text-slate-500 border border-gray-600" : "text-slate-900 placeholder:text-gray-400 border border-gray-400"
              }`}
            onFocus={(e) => {
              if (e.target.value && (e.target.value.includes('@') || e.target.value.includes('.com'))) {
                e.target.value = '';
                setSearchQuery('');
              }
            }}
          />
        </div>

        <button onClick={toggleTheme}>
          {darkMode ? (
            <Sun className="text-[#FFB900] drop-shadow-[0_0_6px_rgba(255,185,0,0.6)]" />
          ) : (
            <Moon className="text-gray-600" />
          )}
        </button>

        {/* NOTIFICATION BELL - WITH TABS */}
        <div className="relative" ref={popupRef}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => {
              setOpen(!open);
              setProfileOpen(false);
              if (!open) {
                fetchNotifications();
                fetchUnreadCount();
                setActiveTab("unread");
              }
            }}
            className={`w-[40px] h-[40px] rounded-[12px] flex justify-center items-center relative transition ${darkMode ? "bg-slate-900 hover:bg-slate-800" : "bg-[#F5F7FB] hover:bg-gray-100"
              }`}
          >
            <BellRing size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold px-1">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {open && (
              <motion.div
                variants={dropdownAnimation}
                initial="hidden"
                animate="visible"
                exit="exit"
                className={`absolute right-0 mt-2 w-[320px] rounded-xl shadow-lg border overflow-hidden z-50 ${darkMode
                  ? "bg-[#0F172A] border-slate-700"
                  : "bg-white border-gray-100"
                  }`}
              >
                {/* Header with Tabs */}
                <div className={`border-b ${darkMode ? "border-slate-700" : "border-gray-100"}`}>
                  <div className="flex items-center justify-between px-4 pt-3">
                    <h3 className={`text-[13px] font-semibold ${darkMode ? "text-white" : "text-gray-800"}`}>
                      Notifications
                    </h3>
                    <div className="flex items-center gap-1">
                      <span className={`text-[10px] ${darkMode ? "text-slate-400" : "text-gray-400"}`}>
                        {unreadCount} unread
                      </span>
                    </div>
                  </div>
                  
                  {/* Tabs */}
                  <div className="flex px-4 pt-2 pb-0 gap-1">
                    <button
                      onClick={() => setActiveTab("unread")}
                      className={`flex-1 py-2 text-[11px] font-medium rounded-t-lg transition relative ${
                        activeTab === "unread"
                          ? darkMode
                            ? "text-blue-400"
                            : "text-blue-600"
                          : darkMode
                            ? "text-slate-400 hover:text-slate-300"
                            : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      Unread
                      {unreadCount > 0 && (
                        <span className={`ml-1 px-1.5 py-0.5 text-[9px] rounded-full ${
                          activeTab === "unread"
                            ? "bg-blue-500 text-white"
                            : darkMode
                              ? "bg-slate-700 text-slate-300"
                              : "bg-gray-200 text-gray-600"
                        }`}>
                          {unreadCount}
                        </span>
                      )}
                      {activeTab === "unread" && (
                        <motion.div
                          layoutId="activeTab"
                          className={`absolute bottom-0 left-0 right-0 h-[2px] ${
                            darkMode ? "bg-blue-400" : "bg-blue-600"
                          }`}
                        />
                      )}
                    </button>
                    <button
                      onClick={() => setActiveTab("read")}
                      className={`flex-1 py-2 text-[11px] font-medium rounded-t-lg transition relative ${
                        activeTab === "read"
                          ? darkMode
                            ? "text-blue-400"
                            : "text-blue-600"
                          : darkMode
                            ? "text-slate-400 hover:text-slate-300"
                            : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      Read
                      {notifications.filter(n => !n.unread).length > 0 && (
                        <span className={`ml-1 px-1.5 py-0.5 text-[9px] rounded-full ${
                          activeTab === "read"
                            ? "bg-blue-500 text-white"
                            : darkMode
                              ? "bg-slate-700 text-slate-300"
                              : "bg-gray-200 text-gray-600"
                        }`}>
                          {notifications.filter(n => !n.unread).length}
                        </span>
                      )}
                      {activeTab === "read" && (
                        <motion.div
                          layoutId="activeTab"
                          className={`absolute bottom-0 left-0 right-0 h-[2px] ${
                            darkMode ? "text-blue-400" : "text-blue-600"
                          }`}
                        />
                      )}
                    </button>
                  </div>
                </div>

                {/* Mark all read button - only show on unread tab */}
                {activeTab === "unread" && unreadCount > 0 && (
                  <div className={`px-4 py-1.5 border-b ${darkMode ? "border-slate-700" : "border-gray-100"}`}>
                    <button
                      onClick={handleMarkAllRead}
                      className={`text-[10px] font-medium transition ${
                        darkMode ? "text-blue-400 hover:text-blue-300" : "text-blue-600 hover:text-blue-700"
                      }`}
                    >
                      Mark all as read
                    </button>
                  </div>
                )}

                {/* Notifications List */}
                <div
                  className="max-h-[300px] overflow-y-auto"
                  style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>{`
                    .max-h-\\[300px\\]::-webkit-scrollbar {
                      display: none;
                    }
                  `}</style>

                  {loading ? (
                    <div className="flex justify-center py-6">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                    </div>
                  ) : filteredNotifications.length === 0 ? (
                    <div className="text-center py-8">
                      <BellRing size={24} className={`mx-auto mb-2 ${darkMode ? "text-slate-600" : "text-gray-300"}`} />
                      <p className={`text-[11px] ${darkMode ? "text-slate-400" : "text-gray-500"}`}>
                        {activeTab === "unread" ? "No unread notifications" : "No read notifications"}
                      </p>
                    </div>
                  ) : (
                    filteredNotifications.slice(0, 5).map((n, i) => (
                      <motion.div
                        key={n.id || i}
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02 }}
                        onClick={() => {
                          if (n.unread) {
                            handleNotificationClick(n);
                          } else {
                            setOpen(false);
                            navigate("/notifications");
                          }
                        }}
                        className={`px-4 py-2.5 border-b cursor-pointer transition ${
                          n.unread
                            ? darkMode
                              ? "bg-slate-800/30 hover:bg-slate-800/50"
                              : "bg-blue-50/30 hover:bg-blue-50"
                            : darkMode
                              ? "hover:bg-slate-800/30"
                              : "hover:bg-gray-50"
                        } ${darkMode ? "border-slate-700" : "border-gray-100"}`}
                      >
                        <div className="flex gap-2.5">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                            n.unread
                              ? darkMode ? "bg-blue-500/20" : "bg-blue-100"
                              : darkMode ? "bg-slate-800" : "bg-gray-100"
                          }`}>
                            <Mail size={12} className={
                              n.unread
                                ? "text-blue-500"
                                : darkMode ? "text-slate-500" : "text-gray-400"
                            } />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className={`text-[11px] font-medium truncate ${
                                n.unread
                                  ? darkMode ? "text-white" : "text-gray-900"
                                  : darkMode ? "text-slate-400" : "text-gray-500"
                              }`}>
                                {n.title}
                              </p>
                              {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></span>}
                              {!n.unread && (
                                <span className="text-[8px] text-gray-400 flex-shrink-0">✓ Read</span>
                              )}
                            </div>
                            <p className={`text-[10px] mt-0.5 line-clamp-2 ${
                              darkMode ? "text-slate-400" : "text-gray-500"
                            }`}>
                              {n.desc}
                            </p>
                            <p className={`text-[9px] mt-0.5 ${darkMode ? "text-slate-500" : "text-gray-400"}`}>
                              {n.time}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                  <div className={`px-4 py-2 border-t text-center ${darkMode ? "border-slate-700" : "border-gray-100"}`}>
                    <button
                      onClick={handleViewAll}
                      className={`text-[10px] font-medium ${darkMode ? "text-blue-400" : "text-blue-600"} hover:underline`}
                    >
                      View all notifications
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Section */}
        <div className="relative" ref={profileRef}>
          <motion.div
            whileTap={{ scale: 0.96 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              setProfileOpen(!profileOpen);
              setOpen(false);
            }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img
              src={profileImage}
              className="w-[30px] h-[30px] rounded-full object-cover"
              alt="profile"
            />
            <div>
              <p className={`text-[14px] font-medium ${darkMode ? "text-white" : "text-slate-900"}`}>
                {user?.full_name || "User"}
              </p>
              <div className={`flex items-center gap-1 text-[12px] ${statusStyle.text}`}>
                <span className={`w-2 h-2 ${statusStyle.dot} rounded-full`}></span>
                {status === "Available" ? "Online" : status}
              </div>
            </div>
          </motion.div>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                variants={dropdownAnimation}
                initial="hidden"
                animate="visible"
                exit="exit"
                className={`absolute right-0 mt-3 w-[280px] rounded-[16px] border shadow-xl z-50 overflow-hidden ${darkMode
                  ? "bg-[#111827] border-slate-700"
                  : "bg-white border-gray-200"
                  }`}
              >
                <div className={`flex items-center gap-3 p-4 border-b ${darkMode ? "border-slate-700" : "border-gray-200"
                  }`}>
                  <img
                    src={profileImage}
                    className="w-[44px] h-[44px] rounded-full object-cover"
                    alt="profile"
                  />
                  <div>
                    <p className={`text-[15px] font-semibold ${darkMode ? "text-white" : "text-slate-900"
                      }`}>
                      {user?.full_name || "User"}
                    </p>
                    <p className={`text-[12px] ${darkMode ? "text-blue-400" : "text-gray-500"
                      }`}>
                      {user?.email || "No Email"}
                    </p>
                    <div className={`flex items-center gap-2 text-[12px] mt-1 ${statusStyle.text}`}>
                      <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`}></span>
                      {status === "Available" ? "Online" : status}
                    </div>
                  </div>
                </div>
                <div className="py-2">
                  <div
                    onClick={() => setStatusOpen(!statusOpen)}
                    className={`flex justify-between items-center px-4 py-3 cursor-pointer transition ${darkMode ? "hover:bg-slate-800" : "hover:bg-gray-50"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      {status === "Available" ? (
                        <CircleCheck size={20} className="text-green-500" />
                      ) : (
                        <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
                      )}
                      <span
                        className={`text-[15px] font-medium ${status === "Available"
                          ? "text-green-500"
                          : statusStyle.text
                          }`}
                      >
                        {status}
                      </span>
                    </div>
                    <ChevronRight
                      size={18}
                      className={darkMode ? "text-slate-400" : "text-gray-400"}
                    />
                  </div>
                  <div
                    onClick={() => {
                      navigate("/profile");
                      setProfileOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition ${darkMode ? "hover:bg-slate-800" : "hover:bg-gray-50"
                      }`}
                  >
                    <User size={18} className={darkMode ? "text-white" : "text-slate-900"} />
                    <span className={`text-[14px] ${darkMode ? "text-white" : "text-slate-900"
                      }`}>View Profile</span>
                  </div>
                  <div
                    onClick={() => {
                      setShowLogout(true);
                      setProfileOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer font-medium transition ${darkMode ? "text-red-400 hover:bg-red-900/20" : "text-red-500 hover:bg-red-50"
                      }`}
                  >
                    <LogOut size={18} />
                    <span className="text-[14px]">Logout</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {statusOpen && (
            <div className={`absolute right-0 top-[505%] mt-2 w-[180px] rounded-[12px] shadow-xl border p-2 z-[999] ${darkMode
              ? "bg-[#111827] border-slate-700"
              : "bg-white border-gray-200"
              }`}>
              {[
                { name: "Available", color: "bg-green-500" },
                { name: "Offline", color: "bg-red-500" },
                { name: "Do not disturb", color: "bg-gray-500" },
                { name: "Be right back", color: "bg-yellow-500" },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setStatus(item.name);
                    localStorage.setItem("userStatus", item.name);
                    window.dispatchEvent(new Event("storage"));
                    setStatusOpen(false);
                  }}
                  className={`flex gap-2 px-2 py-2 rounded cursor-pointer text-[12px] transition ${darkMode
                    ? "text-white hover:bg-slate-700"
                    : "text-slate-900 hover:bg-gray-100"
                    }`}
                >
                  <span className={`w-2 h-2 ${item.color} rounded-full`} />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ✅ UPDATED LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isLoggingOut && setShowLogout(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-md"
            />
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 30,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: 30,
              }}
              transition={{
                duration: 0.25,
              }}
              className="relative w-[500px] bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-white/10 rounded-[28px] p-8 shadow-2xl"
            >
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-500/15 flex items-center justify-center mx-auto">
                {isLoggingOut ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                ) : (
                  <LogOut className="w-8 h-8 text-red-500 dark:text-red-400" />
                )}
              </div>
              <h2 className="text-[24px] font-bold text-center text-[#111827] dark:text-white mt-5">
                {isLoggingOut ? "Logging out..." : "Confirm Logout"}
              </h2>
              <p className="text-center text-[#6B7280] dark:text-[#9CA3AF] text-[14px] mt-3 leading-7">
                {isLoggingOut 
                  ? "Please wait while we log you out..." 
                  : "Logging out will end your current session. Are you sure you want to logout?"
                }
              </p>
              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setShowLogout(false)}
                  disabled={isLoggingOut}
                  className={`flex-1 h-[54px] rounded-2xl bg-[#F3F4F6] dark:bg-white/5 text-[#111827] dark:text-white font-semibold transition-all ${
                    isLoggingOut 
                      ? "opacity-50 cursor-not-allowed" 
                      : "hover:bg-[#E5E7EB] dark:hover:bg-white/10"
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className={`flex-1 h-[54px] rounded-2xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-all ${
                    isLoggingOut ? "opacity-50 cursor-not-allowed" : ""
                  } flex items-center justify-center gap-2`}
                >
                  {isLoggingOut ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Logging out...
                    </>
                  ) : (
                    "Logout"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
