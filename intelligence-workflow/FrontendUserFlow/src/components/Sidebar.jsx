import {
  LayoutDashboard,
  Ticket,
  Plus,
  Bell,
  Settings,
  LogOut,
  Clock4,
   ChartNoAxesColumn,
  UserCheck,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showLogout, setShowLogout] = useState(false);

  /* =============================== */
  /* MAIN MENU */
  /* =============================== */

  const menuItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: <LayoutDashboard size={24} strokeWidth={2.2} />,
  },
  {
    title: "My Tickets",
    path: "/my-tickets",
    icon: <Ticket size={24} strokeWidth={2.2} />,
  },
  {
    title: "New Ticket",
    path: "/new-ticket",
    icon: <Plus size={24} strokeWidth={2.2} />,
  },
  {
    title: "Notifications",
    path: "/notifications",
    icon: <Bell size={24} strokeWidth={2.2} />,
  },
  {
    title: "Settings",
    path: "/settings",
    icon: <Settings size={24} strokeWidth={2.2} />,
  },
];

  /* =============================== */
  /* WORKSPACE MENU */
  /* =============================== */

  const workspaceItems = [
    {
      title: "Assigned to Me",
      path: "/assigned",
      icon: <UserCheck size={28} strokeWidth={2.2} />,
    },
    {
      title: "SLA Dashboard",
      path: "/sla",
      icon: <Clock4 size={28} strokeWidth={2.2} />,
    },
    {
      title: "Reports",
      path: "/reports",
      icon: <ChartNoAxesColumn size={28} strokeWidth={2.2} />,
    },
  ];

  return (
  
    <div
  className="
    min-h-screen

    pl-0
    md:pl-[240px]
    lg:pl-[250px]
    xl:pl-[260px]

    transition-all
    duration-300
  "
> 
 

      {/* ================================================= */}
      {/* SIDEBAR */}
      {/* ================================================= */}

      <motion.div
  initial={{ x: -50, opacity: 0 }}
  animate={{ x: 0, opacity: 1 }}
  transition={{ duration: 0.35 }}
 className="fixed left-0 top-[81px] bottom-0 w-[240px] lg:w-[260px] bg-white dark:bg-[#101828] border-r border-gray-200 dark:border-transparent flex flex-col justify-between" style={{ fontFamily: "Inter" }}>
        
        {/* ============================================= */}
        {/* TOP */}
        {/* ============================================= */}

        <div className="flex flex-col flex-1">
          
          {/* MENU ITEMS */}
         <div className="pt-3 px-3 flex flex-col gap-1">
  {menuItems.map((item, index) => {
    const isActive = location.pathname === item.path;

    return (
      <motion.button
        key={index}
        whileHover={{
          x: 4,
          scale: 1.02,
        }}
        whileTap={{
          scale: 0.97,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
        }}
        onClick={() => navigate(item.path)}
        className={`
          w-full
h-[42px]
lg:h-[44px]
          rounded-[14px]
          flex
          items-center
          gap-3
          pl-4
          transition-all
          duration-300

          ${
            isActive
              ? "text-white"
              : ":text-[#4B5563] dark:text-[#A0A0A0] hover:bg-[#F3F4F6] dark:hover:bg-white/5"
          }
        `}
        style={
          isActive
            ? {
                background:
                  "linear-gradient(90deg, #2B7FFF 0%, #4F39F6 100%)",

                boxShadow:
                  "0px 10px 20px rgba(43,127,255,0.18)",
              }
            : {}
        }
      >
        {/* ICON */}
        <motion.div
          whileHover={{
            rotate: -8,
          }}
          className="w-6 h-6 flex items-center justify-start"
        >
          {item.icon}
        </motion.div>

        {/* TEXT */}
        <span className="text-[13px] font-[500] leading-[10px] whitespace-nowrap">
          {item.title}
        </span>
      </motion.button>
    );
  })}
</div>
          {/* ============================================= */}
          {/* DIVIDER */}
          {/* ============================================= */}

          <div className="border-t border-[#E5E7EB] mt-3 mx-2"></div>

         {/* ============================================= */}
{/* WORKSPACE */}
{/* ============================================= */}

<div className="mt-5 px-2">
  <h2
    className="
      text-[12px] 2xl:text-[15px]
      font-[700]
      tracking-[2px]
      text-[#9CA3AF] dark:text-[#A0A0A0]
      mb-3
    "
  >
    WORKSPACE
  </h2>

  <div className="flex flex-col gap-3">
    {workspaceItems.map((item, index) => {
      const isActive = location.pathname === item.path;

      return (
        <motion.button
          key={index}
          whileHover={{
            x: 4,
            scale: 1.02,
          }}
          whileTap={{
            scale: 0.97,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
          }}
          onClick={() => navigate(item.path)}
         className={`
  w-full
h-[44px]


  rounded-[14px]

  flex
  items-center

  gap-3
  pl-[16px]
  pr-2

  transition-all
  duration-300

  ${
    isActive
      ? "text-white"
      : ":text-[#4B5563] dark:text-[#A0A0A0] hover:bg-[#F3F4F6] dark:hover:bg-white/5"
  }

          `}
          style={
            isActive
              ? {
                  background:
                    "linear-gradient(90deg, #2B7FFF 0%, #4F39F6 100%)",
                  boxShadow:
                    "0px 10px 20px rgba(43,127,255,0.18)",
                }
              : {}
          }
        >
          {/* ICON */}
          <motion.div
            animate={
              item.title === "Assigned to Me"
                ? {
                    y: [0, -2, 0],
                  }
                : {}
            }
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            className="w-6 h-6 flex items-center justify-center"
          >
            {item.icon}
          </motion.div>

          {/* TEXT */}
          <span className="text-[13px] lg:text-[13px] font-[500] leading-[20px] truncate">
            {item.title}
          </span>
        </motion.button>
      );
    })}
  </div>
</div>

</div>

{/* ============================================= */}
{/* DIVIDER */}
{/* ============================================= */}

<div className="border-t border-[#E5E7EB] dark:border-white/10 mt-2 mx-1"></div>

{/* ============================================= */}
{/* LOGOUT */}
{/* ============================================= */}

<div className="px-3 pt-1 pb-1 flex justify-center">
  <motion.button
    whileHover={{
      x: 4,
      scale: 1.01,
    }}
    whileTap={{
      scale: 0.97,
    }}
    onClick={() => setShowLogout(true)}
    className="
      w-full
      h-[44px]

      rounded-[14px]

      flex
      items-center

      gap-3
      pl-4

      text-[#EF4444]
      dark:text-[#F87171]

      hover:bg-[#F3F4F6]
      dark:hover:bg-white/5


      transition-all
      duration-300
    "
  >
    {/* ICON */}
    <motion.div
      whileHover={{
        rotate: -12,
      }}
      className="w-6 h-6 flex items-center justify-center shrink-0"
    >
      <LogOut size={22} strokeWidth={2.2} />
    </motion.div>

    {/* TEXT */}
    <span className="text-[13px] font-[500] leading-[20px] whitespace-nowrap">
      Logout
    </span>
  </motion.button>
</div>
</motion.div>

     {/* ================================================= */}
{/* LOGOUT MODAL */}
{/* ================================================= */}

<AnimatePresence>
  {showLogout && (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      
      {/* BACKDROP */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setShowLogout(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-md"
      />

      {/* MODAL */}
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
        className="
          relative
          w-[500px]

          bg-white
          dark:bg-[#111827]

          border
          border-[#E5E7EB]
          dark:border-white/10

          rounded-[28px]
          p-8

          shadow-2xl
        "
      >
        
        {/* ICON */}
        <div
          className="
            w-16 h-16
            rounded-full

            bg-red-100
            dark:bg-red-500/15

            flex items-center justify-center
            mx-auto
          "
        >
          <LogOut className="w-8 h-8 text-red-500 dark:text-red-400" />
        </div>

        {/* TITLE */}
        <h2
          className="
            text-[24px]
            font-bold
            text-center

            text-[#111827]
            dark:text-white

            mt-5
          "
        >
          Confirm Logout
        </h2>

        {/* SUBTEXT */}
        <p
          className="
            text-center

            text-[#6B7280]
            dark:text-[#9CA3AF]

            text-[14px]
            mt-3
            leading-7
          "
        >
          Logging out will end your current session.
          Are you sure you want to logout?
        </p>

        {/* BUTTONS */}
        <div className="flex gap-4 mt-8">
          
          {/* CANCEL */}
          <button
            onClick={() => setShowLogout(false)}
            className="
              flex-1
              h-[54px]

              rounded-2xl

              bg-[#F3F4F6]
              dark:bg-white/5

              text-[#111827]
              dark:text-white

              font-semibold

              hover:bg-[#E5E7EB]
              dark:hover:bg-white/10

              transition-all
            "
          >
            Cancel
          </button>

          {/* LOGOUT */}
          <button
            className="
              flex-1
              h-[54px]

              rounded-2xl

              bg-red-500
              hover:bg-red-600

              text-white
              font-semibold

              transition-all
            "
          >
            Logout
          </button>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>
 </div>
    
  );
}