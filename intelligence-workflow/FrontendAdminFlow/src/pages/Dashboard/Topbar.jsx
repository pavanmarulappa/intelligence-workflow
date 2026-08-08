import {
  Bell,
  Moon,
  Sun,
  Search,
  User,
  Shield,
  LogOut,
  CheckCircle2,
  MessageSquare,
  SquareArrowOutUpRight,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../utils/axiosConfig";
import toast from "../../components/toast";

export default function Topbar() {
  const [dark, setDark] = useState(false);
  const [openNotif, setOpenNotif] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [user, setUser] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const popupRef = useRef(null);
  const profileRef = useRef(null);

  // Theme handling
  useEffect(() => {
    const updateTheme = () => {
      const isDark = localStorage.getItem("theme") === "dark";
      setDark(isDark);
      document.documentElement.classList.toggle("dark", isDark);
    };

    updateTheme();
    window.addEventListener("storage", updateTheme);

    return () => {
      window.removeEventListener("storage", updateTheme);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  // Fetch user data from localStorage
  useEffect(() => {
    fetchUserProfile();

    const refreshProfile = () => {
      fetchUserProfile();
    };

    window.addEventListener("profileUpdated", refreshProfile);

    return () => {
      window.removeEventListener("profileUpdated", refreshProfile);
    };
  }, []);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, []);

  // Click outside handler
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target) &&
        profileRef.current &&
        !profileRef.current.contains(e.target)
      ) {
        setOpenNotif(false);
        setOpenProfile(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/notifications");

      const formattedNotifications = (response.data || []).map((notif) => ({
        id: notif.id,
        title: notif.title || "Notification",
        desc: notif.message || "",
        time: formatTimeAgo(notif.created_at),
        unread: !notif.is_read || false,
        icon: getNotificationIcon(notif.type || notif.category),
      }));

      setNotifications(formattedNotifications);
      setUnreadCount(formattedNotifications.filter(n => n.unread).length);
    } catch (error) {
      console.error("Notification fetch error:", error);
      // Use empty state if API fails
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const response = await api.get("/admin/notifications/stats");
      setUnreadCount(response.data.unread || 0);
    } catch (error) {
      console.log("Unread count fetch error:", error);
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    const typeMap = {
      'ticket': 'ticket',
      'search': 'search',
      'success': 'success',
      'comment': 'comment',
      'warning': 'search',
      'info': 'ticket',
      'error': 'search',
      'critical': 'search',
    };
    return typeMap[type] || 'ticket';
  };

  // Format time ago
  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch (e) {
      return "Recently";
    }
  };

  // Mark notification as read
  const handleNotificationClick = async (notification) => {
    try {
      await api.put(`/admin/notifications/${notification.id}/read`);
      const updatedNotifications = notifications.map(notif =>
        notif.id === notification.id ? { ...notif, unread: false } : notif
      );
      setNotifications(updatedNotifications);
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
      // Update locally anyway
      const updatedNotifications = notifications.map(notif =>
        notif.id === notification.id ? { ...notif, unread: false } : notif
      );
      setNotifications(updatedNotifications);
      setUnreadCount(prev => Math.max(0, prev - 1));
    }

    setOpenNotif(false);
    navigate("/notification");
  };

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      await api.put("/admin/notifications/read-all");
      const updatedNotifications = notifications.map(notif => ({
        ...notif,
        unread: false
      }));
      setNotifications(updatedNotifications);
      setUnreadCount(0);
      toast.success("Success", "All notifications marked as read");
    } catch (error) {
      console.error("Error marking all as read:", error);
      // Update locally anyway
      const updatedNotifications = notifications.map(notif => ({
        ...notif,
        unread: false
      }));
      setNotifications(updatedNotifications);
      setUnreadCount(0);
      toast.success("Success", "All notifications marked as read");
    }
  };

  const fetchUserProfile = async () => {
    try {
      const response = await api.get("/admin/auth/me");

      setUser(response.data);

      if (response.data.profile_picture_url) {
        setProfileImage(response.data.profile_picture_url);
      } else if (response.data.profile_picture) {
        setProfileImage(
          `http://localhost:8000/profilepic_uploads/${response.data.profile_picture}`
        );
      } else {
        setProfileImage(null);
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
    }
  };

  // View all notifications
  const handleViewAll = () => {
    setOpenNotif(false);
    navigate("/notification");
  };

  // Handle logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setShowLogout(false);

    try {
      await api.post("/admin/auth/logout");;
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      // Clear everything
      localStorage.clear();
      sessionStorage.clear();

      // Clear cookies
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      toast.success("Logged Out", "You have been successfully logged out.");

      // Redirect to login
      window.location.href = '/login';
    }
    setIsLoggingOut(false);
  };

  // Toggle dark mode
  const toggleDark = () => {
    setDark((prev) => !prev);
  };

  return (
    <>
      {/* ================= TOPBAR ================= */}
      <div className="fixed top-0 left-[0px] w-full z-50 h-[72px] flex items-center justify-between pl-2 pr-6 xl:pr-12 2xl:pr-24 bg-white dark:bg-[#0F172A] border-b border-gray-200 dark:border-[#334155]">

        {/* LEFT */}
        <div className="flex items-center gap-2 cursor-pointer ml-0 sm:ml-0 lg:ml-0 2xl:ml-0">
          <img
            src="/src/assets/dashboard/logo.png"
            alt="logo"
            className="w-10 h-10 object-contain"
          />

          <div>
            <h1 className="text-[18px] font-semibold text-blue-600">
              Support Hub
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Team Ticketing
            </p>
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-4">

          <div className="hidden md:block relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-[220px] xl:w-[280px] h-[40px] pl-9 pr-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0F172A] text-sm text-gray-700 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* DARK MODE */}
          <motion.button
            onClick={toggleDark}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.08 }}
            animate={{ rotate: dark ? 180 : 0 }}
            transition={{ duration: 0.35 }}
            className="
              w-[44px] h-[44px] rounded-2xl
              flex items-center justify-center
              bg-gray-100 dark:bg-[#1E293B]
              border border-gray-200 dark:border-[#334155]
              shadow-sm
              hover:bg-blue-50 dark:hover:bg-[#334155]
              transition-all duration-300
            "
          >
            {dark ? (
              <Sun size={20} className="text-amber-500" />
            ) : (
              <Moon size={20} className="text-cyan-400" />
            )}
          </motion.button>

          {/* NOTIFICATION */}
          <div className="relative" ref={popupRef}>
            <button
              onClick={() => {
                setOpenNotif(!openNotif);
                setOpenProfile(false);
                if (!openNotif) {
                  fetchNotifications();
                  fetchUnreadCount();
                }
              }}
              className="
                w-[44px] h-[44px] rounded-2xl
                flex items-center justify-center
                bg-gray-100 dark:bg-[#111827]
                border border-gray-200 dark:border-[#334155]
                hover:bg-blue-50 dark:hover:bg-[#1E293B]
                transition-all duration-300
              "
            >
              <Bell size={18} className="text-gray-700 dark:text-slate-300" />
            </button>

            {/* Badge */}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[24px] h-[24px] px-1 flex items-center justify-center bg-red-600 text-white text-[10px] font-semibold rounded-full border-2 border-white dark:border-[#0F172A]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}

            {/* ================= Notification POPUP ================= */}
            <AnimatePresence>
              {openNotif && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setOpenNotif(false)}
                    className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40"
                  />

                  <motion.div
                    initial={{ opacity: 0, y: -20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className="
                      fixed z-50
                      top-[72px] right-[20px]
                      w-[90%] sm:w-[340px] xl:w-[380px]
                      bg-white dark:bg-[#0F172A]
                      rounded-[16px]
                      border border-gray-200 dark:border-gray-700
                      shadow-[0_20px_50px_rgba(0,0,0,0.15)]
                      overflow-hidden
                    "
                  >
                    {/* HEADER */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <div>
                        <h2 className="text-[18px] font-semibold text-[#111827] dark:text-white">
                          Notifications
                        </h2>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          {unreadCount} unread
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-[11px] font-medium text-[#2563EB] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                        <button
                          onClick={handleViewAll}
                          className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 hover:text-[#2563EB] transition"
                        >
                          View all
                          <SquareArrowOutUpRight size={11} />
                        </button>
                      </div>
                    </div>

                    {/* LIST */}
                    <div className="max-h-[350px] overflow-y-auto">
                      {loading ? (
                        <div className="flex justify-center items-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          <Bell size={32} className="mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No notifications</p>
                        </div>
                      ) : (
                        notifications.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleNotificationClick(item)}
                            className={`
                              flex gap-2.5 px-4 py-3 border-b border-gray-100 dark:border-gray-700
                              cursor-pointer transition
                              ${item.unread
                                ? "bg-[#F8FAFC] dark:bg-[#1E293B]"
                                : "bg-white dark:bg-[#0F172A]"
                              }
                              hover:bg-gray-50 dark:hover:bg-[#1E293B]
                            `}
                          >
                            {/* ICON */}
                            <div
                              className={`
                                w-8 h-8 rounded-full flex items-center justify-center shrink-0
                                ${item.icon === "ticket"
                                  ? "bg-blue-100 dark:bg-blue-500/20"
                                  : item.icon === "search"
                                    ? "bg-orange-100 dark:bg-orange-500/20"
                                    : item.icon === "success"
                                      ? "bg-green-100 dark:bg-green-500/20"
                                      : "bg-purple-100 dark:bg-purple-500/20"
                                }
                              `}
                            >
                              {item.icon === "ticket" && (
                                <Search size={15} className="text-[#2563EB] dark:text-blue-400" />
                              )}
                              {item.icon === "search" && (
                                <MessageSquare size={15} className="text-orange-500 dark:text-orange-400" />
                              )}
                              {item.icon === "success" && (
                                <CheckCircle2 size={15} className="text-green-500 dark:text-green-400" />
                              )}
                              {item.icon === "comment" && (
                                <MessageSquare size={15} className="text-purple-500 dark:text-purple-400" />
                              )}
                            </div>

                            {/* CONTENT */}
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="text-[13px] font-semibold text-[#111827] dark:text-white">
                                    {item.title}
                                  </h4>
                                  <p className="text-[11px] leading-[16px] text-gray-500 dark:text-gray-400 mt-0.5">
                                    {item.desc}
                                  </p>
                                  <p className="text-[10px] text-gray-400 mt-1.5">
                                    {item.time}
                                  </p>
                                </div>
                                {item.unread && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5"></span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* FOOTER */}
                    {notifications.length > 0 && (
                      <div
                        onClick={handleViewAll}
                        className="
                          h-[44px] flex items-center justify-center gap-2
                          text-[#2563EB] text-[12px] font-medium
                          cursor-pointer border-t border-gray-100 dark:border-gray-700
                          hover:bg-gray-50 dark:hover:bg-[#1E293B]
                          transition
                        "
                      >
                        <ArrowLeft size={14} />
                        Open Notifications Center
                      </div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* PROFILE */}
          <div className="relative" ref={profileRef}>
            {/* CLICK AREA */}
            <div
              onClick={() => {
                setOpenProfile(!openProfile);
                setOpenNotif(false);
              }}
              className="flex items-center gap-2 cursor-pointer"
            >
              <img
                src={profileImage || "/src/assets/dashboard/comment2.jpg"}
                className="w-[34px] h-[34px] rounded-full object-cover"
                alt="Profile"
              />

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {user?.full_name || user?.email?.split('@')[0] || "User"}
                </p>
                <p className="text-xs text-gray-400 capitalize">{user?.role || "Admin"}</p>
              </div>
            </div>

            {/* ================= PROFILE POPUP ================= */}
            <AnimatePresence>
              {openProfile && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-40"
                    onClick={() => setOpenProfile(false)}
                  />

                  <motion.div
                    initial={{ opacity: 0, y: -20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 8, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.96 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="
                      absolute right-0 top-[52px]
                      w-[260px]
                      bg-white dark:bg-[#0F172A]
                      rounded-2xl
                      shadow-[0_10px_40px_rgba(0,0,0,0.15)]
                      border border-gray-200 dark:border-gray-700
                      z-50
                      overflow-hidden
                    "
                  >
                    {/* HEADER */}
                    <div className="flex items-center gap-3 px-4 py-4">
                      <img
                        src={profileImage || "/src/assets/dashboard/comment2.jpg"}
                        className="w-10 h-10 rounded-full object-cover"
                        alt="Profile"
                      />
                      <div>
                        <p className="text-[15px] font-semibold text-gray-900 dark:text-white">
                          {user?.full_name || "Admin"}
                        </p>
                        <p className="text-[13px] text-blue-500">
                          {user?.email || "admin@system.com"}
                        </p>
                      </div>
                    </div>

                    {/* DIVIDER */}
                    <div className="h-px bg-gray-200 dark:bg-gray-700" />

                    {/* MENU */}
                    <div className="flex flex-col">
                      {/* VIEW PROFILE */}
                      <div
                        onClick={() => {
                          setOpenProfile(false);
                          navigate("/profile");
                        }}
                        className="flex items-center gap-3 px-4 h-[40px] cursor-pointer hover:bg-blue-100 dark:hover:bg-[#1F2937] transition"
                      >
                        <User size={18} className="text-blue-500" />
                        <span className="text-[15px] text-gray-700 dark:text-gray-200">
                          View Profile
                        </span>
                      </div>

                      {/* SETTINGS */}
                      <div
                        onClick={() => {
                          setOpenProfile(false);
                          navigate("/settings");
                        }}
                        className="flex items-center gap-3 px-4 h-[40px] cursor-pointer hover:bg-gray-100 dark:hover:bg-[#1F2937] transition"
                      >
                        <Shield size={18} className="text-blue-500" />
                        <span className="text-[15px] text-gray-700 dark:text-gray-200">
                          Admin Settings
                        </span>
                      </div>

                      {/* LOGOUT */}
                      <div
                        onClick={() => {
                          setOpenProfile(false);
                          setShowLogout(true);
                        }}
                        className="flex items-center gap-3 px-4 h-[40px] cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                      >
                        <LogOut size={18} className="text-red-500" />
                        <span className="text-[15px] text-red-500 font-medium">
                          Logout
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogout && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogout(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 flex items-center justify-center z-[60]"
            >
              <div className="w-[440px] rounded-2xl bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-[#1E293B] shadow-[0_20px_60px_rgba(0,0,0,.45)] p-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Confirm Logout
                </h2>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Are you sure you want to logout?
                </p>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={() => setShowLogout(false)}
                    disabled={isLoggingOut}
                    className="px-4 py-2 rounded-xl border border-gray-200 dark:border-[#334155] bg-gray-100 dark:bg-[#1E293B] text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-[#334155] transition disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* SPACER */}
      <div className="h-[72px]" />
    </>
  );
}
