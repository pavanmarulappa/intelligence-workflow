import { motion } from "framer-motion";
import {
  Bell,
  Mail,
  Info,
  Files,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Users,
  Workflow,
  Cpu,
  Clock,
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Network,
  Search,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import api from "../../utils/axiosConfig";
import toast from "../../components/toast";

export default function NotificationsPage() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    warning: 0,
    success: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedItems, setSelectedItems] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);

  const scrollRef = useRef(null);
  const [thumbTop, setThumbTop] = useState(0);
  const [thumbHeight, setThumbHeight] = useState(80);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await api.get("/admin/notifications");
      const data = response.data || [];
      
      // Format notifications
      const formatted = data.map((notif) => ({
        id: notif.id,
        title: notif.title || "Notification",
        desc: notif.message || "",
        time: formatTimeAgo(notif.created_at),
        unread: !notif.is_read || false,
        type: notif.type || "info",
        icon: getIconForType(notif.type),
        category: notif.category || "general",
        bg: notif.is_read ? "bg-white" : getBgForType(notif.type),
        link: getLinkForCategory(notif.category),
        tags: getTagsForNotification(notif),
      }));
      
      setNotifications(formatted);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      toast.error("Error", "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await api.get("/admin/notifications/stats");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Get icon based on type
  const getIconForType = (type) => {
    const iconMap = {
      info: Info,
      warning: AlertTriangle,
      success: CheckCircle,
      error: XCircle,
      critical: CircleAlert,
    };
    return iconMap[type] || Info;
  };

  // Get background color based on type
  const getBgForType = (type) => {
    const bgMap = {
      info: "bg-[#EAF2FF]",
      warning: "bg-[#FFF6E6]",
      success: "bg-[#E6F7F0]",
      error: "bg-[#FFE8E8]",
      critical: "bg-[#FFE8E8]",
    };
    return bgMap[type] || "bg-white";
  };

  // Get link based on category
  const getLinkForCategory = (category) => {
    const linkMap = {
      workflow: "Execution History",
      sla: "SLA Tracking",
      api: "API Integrations",
      user: "User Management",
      system: "System Analytics",
      ticket: "Ticket Management",
    };
    return linkMap[category] || "View Details";
  };

  // Get tags for notification
  const getTagsForNotification = (notif) => {
    const tags = [];
    
    // Type tag
    const typeMap = {
      info: { label: "Info", type: "info" },
      warning: { label: "Warning", type: "warning" },
      success: { label: "Success", type: "success" },
      error: { label: "Error", type: "error" },
      critical: { label: "Critical", type: "error" },
    };
    if (typeMap[notif.type]) {
      tags.push(typeMap[notif.type]);
    }
    
    // Category tag
    const categoryMap = {
      workflow: { label: "Workflow", type: "workflow", icon: Workflow },
      sla: { label: "SLA", type: "sla", icon: Clock },
      api: { label: "API", type: "api", icon: Network },
      user: { label: "User", type: "user", icon: Users },
      system: { label: "System", type: "system", icon: Cpu },
      ticket: { label: "Ticket", type: "ticket", icon: Files },
    };
    if (categoryMap[notif.category]) {
      tags.push(categoryMap[notif.category]);
    }
    
    return tags;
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
  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/admin/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, unread: false, bg: "bg-white" } : n
        )
      );
      // Update stats
      setStats(prev => ({
        ...prev,
        unread: Math.max(0, prev.unread - 1),
      }));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    setIsUpdating(true);
    try {
      await api.put("/admin/notifications/read-all");
      setNotifications(prev =>
        prev.map(n => ({ ...n, unread: false, bg: "bg-white" }))
      );
      setStats(prev => ({ ...prev, unread: 0 }));
      toast.success("Success", "All notifications marked as read");
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("Error", "Failed to mark all as read");
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    try {
      await api.delete(`/admin/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      // Update stats
      fetchStats();
      toast.success("Success", "Notification deleted");
    } catch (error) {
      console.error("Error deleting notification:", error);
      toast.error("Error", "Failed to delete notification");
    }
  };

  // Clear read notifications
  const clearReadNotifications = async () => {
    try {
      await api.delete("/admin/notifications/clear-read");
      setNotifications(prev => prev.filter(n => n.unread));
      // Update stats
      fetchStats();
      toast.success("Success", "Read notifications cleared");
    } catch (error) {
      console.error("Error clearing read notifications:", error);
      toast.error("Error", "Failed to clear read notifications");
    }
  };

  // Handle scroll
  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const arrowSize = 16;
    const padding = 12;
    const totalOffset = arrowSize * 2 + padding;
    const trackHeight = el.clientHeight - totalOffset;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const scrollRatio = maxScroll > 0 ? el.scrollTop / maxScroll : 0;
    const thumbH = Math.max((el.clientHeight / el.scrollHeight) * trackHeight, 40);
    let top = scrollRatio * (trackHeight - thumbH);
    top = Math.max(0, Math.min(top, trackHeight - thumbH));

    setThumbHeight(thumbH);
    setThumbTop(top);
  };

  const scrollStep = 80;
  const scrollUp = () => scrollRef.current?.scrollBy({ top: -scrollStep, behavior: "smooth" });
  const scrollDown = () => scrollRef.current?.scrollBy({ top: scrollStep, behavior: "smooth" });

  // Filter notifications
  const filteredNotifications = notifications.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.desc.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "All" ||
                          (activeFilter === "Unread" && n.unread) ||
                          n.tags.some(tag => tag.label === activeFilter);
    return matchesSearch && matchesFilter;
  });

  const readCount = notifications.filter((n) => !n.unread).length;

  // Stats cards
  const cards = [
    { title: "Total", value: stats.total, icon: <Files className="text-blue-600" />, bg: "bg-blue-100" },
    { title: "Unread", value: stats.unread, icon: <Mail className="text-orange-500" />, bg: "bg-orange-100" },
    { title: "Warning", value: stats.warning, icon: <CircleAlert className="text-red-500" />, bg: "bg-red-100" },
    { title: "Success", value: stats.success, icon: <CircleCheck className="text-green-500" />, bg: "bg-green-100" },
  ];

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { scrollbar-width: none; }
        `}
      </style>

      <div className="p-0 xl:p-0 w-full">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl xl:text-3xl font-semibold flex items-center gap-2">
            <Bell className="text-blue-600" />
            Notifications
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Get real-time updates on all important activities
          </p>
        </motion.div>

        {/* CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-6">
          {cards.map((card, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.03 }}
              className="bg-white border rounded-2xl p-5 shadow-sm flex justify-between items-center"
            >
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-gray-500 text-sm">{card.title}</p>
              </div>
              <div className={`w-12 h-12 flex items-center justify-center rounded-xl ${card.bg}`}>
                {card.icon}
              </div>
            </motion.div>
          ))}
        </div>

        {/* MAIN CONTAINER */}
        <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
          {/* SEARCH + FILTER */}
          <div className="flex flex-wrap gap-3 items-center p-4 border-b">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {["All", "Unread", "Workflow", "SLA", "API", "User", "System", "Ticket"].map(
              (btn) => (
                <button
                  key={btn}
                  onClick={() => setActiveFilter(btn)}
                  className={`px-4 py-1.5 rounded-full text-sm transition ${
                    activeFilter === btn
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {btn}
                </button>
              )
            )}
          </div>

          {/* SELECT BAR */}
          <div className="flex items-center gap-2 px-4 py-2 border-b text-sm">
            <input
              type="checkbox"
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedItems(filteredNotifications.map(n => n.id));
                } else {
                  setSelectedItems([]);
                }
              }}
              className="w-4 h-4 rounded border-gray-300 cursor-pointer"
            />
            <span className="text-gray-500">
              Select all {filteredNotifications.length}
            </span>
            {selectedItems.length > 0 && (
              <button
                onClick={() => {
                  selectedItems.forEach(id => deleteNotification(id));
                  setSelectedItems([]);
                }}
                className="ml-auto text-red-500 font-medium hover:underline"
              >
                Delete Selected ({selectedItems.length})
              </button>
            )}
          </div>

          {/* NOTIFICATIONS LIST */}
          <div className="relative overflow-hidden">
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="max-h-[500px] overflow-y-scroll pr-6 scroll-smooth hide-scrollbar"
            >
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No notifications found</p>
                </div>
              ) : (
                filteredNotifications.map((n) => {
                  const Icon = n.icon;
                  return (
                    <div
                      key={n.id}
                      className={`flex items-start gap-4 px-4 py-4 border-b ${n.bg}`}
                    >
                      {/* LEFT SIDE */}
                      <div className="flex items-start gap-2 pt-1">
                        {n.unread && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-[8px]" />
                        )}
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(n.id)}
                          onChange={() => {
                            setSelectedItems(prev =>
                              prev.includes(n.id)
                                ? prev.filter(id => id !== n.id)
                                : [...prev, n.id]
                            );
                          }}
                          className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                        />
                      </div>

                      {/* ICON */}
                      <div
                        className={`w-10 h-10 flex items-center justify-center rounded-full border ${
                          n.type === "info"
                            ? "border-blue-200 bg-blue-50"
                            : n.type === "warning"
                            ? "border-yellow-200 bg-yellow-50"
                            : n.type === "success"
                            ? "border-green-200 bg-green-50"
                            : "border-red-200 bg-red-50"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 ${
                            n.type === "info"
                              ? "text-blue-600"
                              : n.type === "warning"
                              ? "text-yellow-600"
                              : n.type === "success"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        />
                      </div>

                      {/* CONTENT */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">{n.title}</p>

                          {n.tags.map((tag, idx) => {
                            const TagIcon = tag.icon;
                            return (
                              <span
                                key={idx}
                                className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md ${
                                  tag.type === "info"
                                    ? "bg-blue-100 text-blue-600"
                                    : tag.type === "warning"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : tag.type === "success"
                                    ? "bg-green-100 text-green-700"
                                    : tag.type === "error"
                                    ? "bg-red-100 text-red-600"
                                    : tag.type === "workflow"
                                    ? "bg-blue-100 text-blue-600"
                                    : tag.type === "api"
                                    ? "bg-purple-100 text-purple-600"
                                    : tag.type === "user"
                                    ? "bg-green-100 text-green-700"
                                    : tag.type === "system"
                                    ? "bg-gray-200 text-gray-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {TagIcon && <TagIcon className="w-3 h-3" />}
                                {tag.label}
                              </span>
                            );
                          })}
                        </div>

                        <p className="text-sm text-gray-500">{n.desc}</p>

                        <div className="flex items-center gap-4 text-[13px] text-gray-400 mt-1.5">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {n.time}
                          </span>

                          {n.unread && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(n.id);
                              }}
                              className="text-blue-600 text-xs hover:underline"
                            >
                              Mark as read
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(n.id);
                            }}
                            className="text-red-500 text-xs hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* CUSTOM SCROLLBAR */}
            {notifications.length > 0 && (
              <div className="absolute right-2 top-0 bottom-0 w-[17px] flex flex-col items-center">
                <div className="w-full h-full bg-[#6b7280] rounded-[30px] flex flex-col items-center py-0">
                  <button
                    onClick={scrollUp}
                    className="text-white text-[10px] h-[16px] flex items-center justify-center"
                  >
                    ▲
                  </button>
                  <div className="flex-1 w-full relative flex items-center justify-center px-[4px] py-[6px]">
                    <div
                      className="absolute w-[6px] bg-blue-500 rounded-[30px] transition-all duration-75"
                      style={{
                        height: `${thumbHeight}px`,
                        top: `${thumbTop + 6}px`,
                      }}
                    />
                  </div>
                  <button
                    onClick={scrollDown}
                    className="text-white text-[10px] h-[16px] flex items-center justify-center"
                  >
                    ▼
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center px-4 py-3 border-t text-sm">
            <p className="text-gray-400">
              Showing {filteredNotifications.length} of {notifications.length} notifications
            </p>

            <div className="flex gap-4 font-medium">
              <button
                onClick={markAllAsRead}
                disabled={isUpdating || stats.unread === 0}
                className={`transition-colors ${
                  stats.unread === 0
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-blue-600 hover:text-blue-700"
                }`}
              >
                {isUpdating ? "Updating..." : "Mark all read"}
              </button>

              <button
                onClick={clearReadNotifications}
                className={`transition-colors ${
                  readCount === 0
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-red-500 hover:text-red-600"
                }`}
                disabled={readCount === 0}
              >
                Clear read ({readCount})
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
