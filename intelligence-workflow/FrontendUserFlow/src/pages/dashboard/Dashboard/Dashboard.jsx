import ticketIcon from "../../../assets/dashboard/dashboard.png";
import activeIcon from "../../../assets/dashboard/active.png";
import progressIcon from "../../../assets/dashboard/progress.png";
import completedIcon from "../../../assets/dashboard/completed.png";
import productIcon from "../../../assets/dashboard/product.png";
import notificationIcon from "../../../assets/dashboard/notification.png";
import { useNavigate } from "react-router-dom";
import { motion, animate } from "framer-motion";
import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import api from "../../../utils/axiosConfig";

export default function Dashboard() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    totalTickets: 0,
    activeTickets: 0,
    inProgressTickets: 0,
    completedTickets: 0,
    activeProducts: 0,
    unreadNotifications: 0,
    recentTickets: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function AnimatedNumber({ value, delay }) {
    const [display, setDisplay] = useState(0);

    useEffect(() => {
      const timeout = setTimeout(() => {
        const controls = animate(0, value, {
          duration: 3.8,
          ease: "easeOut",
          onUpdate: (v) => setDisplay(Math.floor(v)),
        });

        return () => controls.stop();
      }, delay);

      return () => clearTimeout(timeout);
    }, [value, delay]);

    return <span>{display}%</span>;
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch ticket counts
      const ticketsRes = await api.get("/tickets/");
      const tickets = ticketsRes.data || [];

      // Fetch unread notifications count
      const notifRes = await api.get("/notifications/unread-count");
      const unreadCount = notifRes.data.unread_count || 0;

      // Fetch recent tickets (last 5)
      const recentRes = await api.get("/tickets/recent");
      const recentTickets = recentRes.data || [];

      // Calculate stats
      const totalTickets = tickets.length;
      const activeTickets = tickets.filter(t => t.status !== "Completed" && t.status !== "Resolved").length;
      const inProgressTickets = tickets.filter(t => t.status === "InProgress").length;
      const completedTickets = tickets.filter(t => t.status === "Completed" || t.status === "Resolved").length;

      // Get active products (unique products from tickets)
      const uniqueProjects = [...new Set(tickets.map(t => t.project).filter(Boolean))];
      const activeProducts = uniqueProjects.length;

      // Format recent tickets
      const formattedRecentTickets = recentTickets.map(ticket => ({
        id: ticket.id,
        title: ticket.issue_title || "Untitled Ticket",
        project: ticket.project || "General",
        date: ticket.created_at
          ? new Date(ticket.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
          : "Unknown",
        progress: calculateProgress(ticket),
        priority: ticket.priority
          ? ticket.priority.toUpperCase()
          : "MEDIUM",
        status: ticket.status || "Open",
      }));

      setDashboardData({
        totalTickets,
        activeTickets,
        inProgressTickets,
        completedTickets,
        activeProducts,
        unreadNotifications: unreadCount,
        recentTickets: formattedRecentTickets
      });

    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");

      // Fallback data for development
      setDashboardData({
        totalTickets: 5,
        activeTickets: 2,
        inProgressTickets: 2,
        completedTickets: 1,
        activeProducts: 3,
        unreadNotifications: 2,
        recentTickets: [
          { id: 1, title: "Sync issues with large files", project: "CloudSync Pro", date: "Feb 1, 2026", progress: 55, priority: "HIGH", status: "Open" },
          { id: 2, title: "Dashboard not loading", project: "DataViz Analytics", date: "Jan 30, 2026", progress: 75, priority: "CRITICAL", status: "In Progress" },
          { id: 3, title: "SMS verification not working", project: "SecureAuth", date: "Jan 28, 2026", progress: 100, priority: "HIGH", status: "Resolved" }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (ticket) => {
    if (ticket.status === "Completed" || ticket.status === "Resolved") return 100;
    if (ticket.status === "InProgress") return 75;
    if (ticket.status === "Open" || ticket.status === "Pending") return 25;
    return 0;
  };

  const getPriorityBadgeStyle = (priority) => {
    const styles = {
      "CRITICAL": "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-300",
      "HIGH": "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-300",
      "MEDIUM": "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
      "LOW": "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300"
    };
    return styles[priority] || "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-300";
  };

  const getPriorityDotColor = (priority) => {
    const colors = {
      "CRITICAL": "bg-red-600",
      "HIGH": "bg-yellow-600",
      "MEDIUM": "bg-blue-600",
      "LOW": "bg-green-600"
    };
    return colors[priority] || "bg-gray-600";
  };

  const getStatusBadgeStyle = (status) => {
    const styles = {
      "Open": "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
      "Pending": "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
      "In Progress": "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-300",
      "Resolved": "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300",
      "Completed": "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-300"
    };
    return styles[status] || "bg-gray-100 text-gray-600 dark:bg-gray-500/10 dark:text-gray-300";
  };

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const card = {
    hidden: { opacity: 0, y: 40 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full"
      style={{
        fontFamily: "Inter, sans-serif",
      }}
    >

      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6"
      >
        <h1 className="text-[26px] text-gray-900 dark:text-white font-semibold">
          Dashboard
        </h1>
        <p className="text-[14px] text-gray-500 dark:text-slate-300 mt-1">
          Welcome back! Here's an overview of your support system.
        </p>
      </motion.div>

      {/* TOP CARDS */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {[
          { icon: ticketIcon, value: dashboardData.totalTickets, label: "Total Tickets", bg: "bg-blue-100 dark:bg-blue-500/10", trend: true },
          { icon: activeIcon, value: dashboardData.activeTickets, label: "Active Tickets", bg: "bg-blue-100 dark:bg-blue-500/10" },
          { icon: progressIcon, value: dashboardData.inProgressTickets, label: "In Progress", bg: "bg-yellow-100 dark:bg-yellow-500/10" },
          { icon: completedIcon, value: dashboardData.completedTickets, label: "Completed", bg: "bg-green-100 dark:bg-green-500/10" },
        ].map((item, i) => (
          <motion.div
            key={i}
            variants={card}
            whileHover={{ scale: 1.05 }}
            className="relative h-[140px] bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 rounded-[16px] p-5 flex flex-col justify-between transition-shadow duration-300 hover:shadow-xl dark:hover:shadow-slate-700"
          >
            {/* ICON */}
            <motion.div
              whileHover={{ rotate: 10, scale: 1.1 }}
              className={`w-[40px] h-[40px] rounded-xl flex items-center justify-center ${item.bg}`}
            >
              <img src={item.icon} className="w-[20px]" alt={item.label} />
            </motion.div>

            {/* TREND ICON */}
            {item.trend && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4 }}
                className="absolute top-7 right-5"
              >
                <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M15.5925 4.9613L9.56814 10.9857L6.02437 7.44194L1.41748 12.0488"
                    stroke="#00C950"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M11.3398 4.9613H15.5924V9.21382"
                    stroke="#00C950"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>
            )}

            {/* TEXT */}
            <div>
              <p className="text-[22px] text-gray-900 dark:text-white font-bold">
                {item.value}
              </p>
              <p className="text-[13px] text-gray-500 dark:text-slate-300">
                {item.label}
              </p>
            </div>

          </motion.div>
        ))}
      </motion.div>

      {/* SECOND ROW */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6"
      >
        {[
          { icon: productIcon, value: dashboardData.activeProducts, label: "Active Projects", bg: "bg-purple-100 dark:bg-purple-500/10" },
          { icon: notificationIcon, value: dashboardData.unreadNotifications, label: "Unread Notifications", bg: "bg-indigo-100 dark:bg-indigo-500/10" },
        ].map((item, i) => (
          <motion.div
            key={i}
            variants={card}
            whileHover={{ scale: 1.05 }}
            className="h-[140px] bg-white dark:bg-[#111827] border border-gray-200 dark:border-slate-700 rounded-[16px] p-5 flex flex-col justify-between transition-shadow duration-300 hover:shadow-xl dark:hover:shadow-slate-700"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              className={`w-[40px] h-[40px] rounded-xl flex items-center justify-center ${item.bg}`}
            >
              <img src={item.icon} className="w-[20px]" alt={item.label} />
            </motion.div>

            <div>
              <p className="text-[22px] text-gray-900 dark:text-white font-bold">
                {item.value}
              </p>
              <p className="text-[13px] text-gray-500 dark:text-slate-300">
                {item.label}
              </p>
            </div>
          </motion.div>
        ))}

        {/* Empty cards to maintain grid layout (optional) */}
        <div className="hidden lg:block"></div>
        <div className="hidden lg:block"></div>
      </motion.div>

      {/* ================= RECENT TICKETS ================= */}
      <div className="mt-6 w-full bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 rounded-[16px]">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center px-6 py-5 border-b border-gray-200 dark:border-slate-700 gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-gray-900 dark:text-white">
              Recent Tickets
            </h2>
            <p className="text-[13px] text-gray-500 dark:text-slate-300 mt-1">
              Latest support requests
            </p>
          </div>

          <button
            onClick={() => navigate("/all-tickets")}
            className="text-blue-600 dark:text-blue-400 text-[14px] font-medium hover:underline"
          >
            View All
          </button>
        </div>

        {/* LIST */}
        <div className="px-6 py-6 flex flex-col gap-4">
          {dashboardData.recentTickets.length > 0 ? (
            dashboardData.recentTickets.map((item, i) => (
              <div
                key={item.id || i}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-[14px] p-4 flex flex-col gap-3 bg-white dark:bg-[#0f172a]"
              >
                {/* TOP */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
                  <div>
                    <h3 className="text-[14px] font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-gray-500 dark:text-slate-400 mt-1">
                      {item.project}
                    </p>
                  </div>

                  {/* BADGES */}
                  <div className="flex gap-2 flex-wrap">
                    {/* PRIORITY */}
                    <span
                      className={`flex items-center gap-2 px-3 py-1 text-[11px] rounded-full font-medium ${getPriorityBadgeStyle(item.priority)}`}
                    >
                      <span className={`w-[6px] h-[6px] rounded-full ${getPriorityDotColor(item.priority)}`} />
                      {item.priority}
                    </span>

                    {/* STATUS */}
                    <span
                      className={`flex items-center gap-2 px-3 py-1 text-[11px] rounded-full font-medium ${getStatusBadgeStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* BOTTOM */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-[12px] text-gray-500 dark:text-slate-400">
                    <Clock size={14} />
                    <span>{item.date}</span>
                  </div>

                  <div className="flex-1 h-[8px] bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600"
                      initial={{ width: "0%" }}
                      animate={{ width: `${item.progress}%` }}
                      transition={{
                        duration: 1.5,
                        delay: i * 0.2,
                        ease: "easeOut",
                      }}
                    />
                  </div>

                  <span className="text-[12px] font-medium text-gray-700 dark:text-slate-200 font-semibold dark:text-slate-300">
                    <AnimatedNumber value={item.progress} delay={i * 600} />
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No recent tickets found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}