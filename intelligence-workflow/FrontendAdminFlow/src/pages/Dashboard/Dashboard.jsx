import { motion } from "framer-motion";
import {
  Workflow,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Brain,
  AlertTriangle,
  Lightbulb,
  Ticket, ArrowUpRight, ArrowDownRight, Activity,  ArrowRight
} from "lucide-react";

export default function Dashboard() {
  return (
    <motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
  className="space-y-4"
>

      {/* ================= HEADER ================= */}
      <div>
        <motion.h1
  initial={{ opacity: 0, y: -10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4 }}
  className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard Overview
        </motion.h1>
        <p className="text-gray-500 mt-1">
          Real-time system performance and workflow activity overview
        </p>
      </div>

      {/* ================= TOP CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {[
          {
            title: "Active Workflows",
            value: "3",
            change: "+12%",
            trend: "up",
            color: "text-green-500",
            iconBg: "bg-blue-500",
            icon: <Workflow size={18} strokeWidth={2.5} />,
          },
          {
            title: "Completed Today",
            value: "1",
            change: "+8%",
            trend: "up",
            color: "text-green-500",
            iconBg: "bg-green-500",
            icon: <CheckCircle size={18} />,
          },
          {
            title: "Failed Workflows",
            value: "1",
            change: "-3%",
            trend: "down",
            color: "text-red-500",
            iconBg: "bg-pink-500",
            icon: <AlertCircle size={18} />,
          },
          {
            title: "Success Rate",
            value: "93.2%",
            change: "+2.3%",
            trend: "up",
            color: "text-green-500",
            iconBg: "bg-gradient-to-r from-pink-500 to-purple-500",
            icon: <TrendingUp size={18} />,
          },
        ].map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
animate={{ opacity: 1, y: 0 }}
transition={{
  duration: 0.45,
  delay: i * 0.08,
}}
whileHover={{
  scale: 1.045,
  y: -6,
  rotateX: 4,
  rotateY: -4,
  boxShadow: "0px 20px 45px rgba(59,130,246,0.18)",
}}
whileTap={{ scale: 0.98 }}
            className="bg-white dark:bg-[#111827] p-6 rounded-2xl border shadow-md"
          >
            <p className="text-sm text-gray-500">{card.title}</p>

            <div className="flex items-center justify-between mt-4">
              <h2 className="text-3xl font-bold">{card.value}</h2>

              <motion.div
  animate={{
    y: [0, -4, 0],
  }}
  transition={{
    duration: 2,
    repeat: Infinity,
    ease: "easeInOut",
  }}
  className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${card.iconBg}`}>
                {card.icon}
              </motion.div>
            </div>

           <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${card.color}`}>
  {card.trend === "up" ? (
    <ArrowUpRight size={16} />
  ) : (
    <ArrowDownRight size={16} />
  )}
  <span>{card.change}</span>
</div>
          </motion.div>
        ))}
      </div>

      {/* ================= CHART + WORKFLOW ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* GRAPH */}
        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl shadow border">
          <div className="flex justify-between mb-4">
            <h3 className="font-semibold">Workflow Executions</h3>
            <span className="text-sm text-gray-400">Weekly</span>
          </div>

          <div className="flex items-end gap-3 h-[180px] relative">
  {[60, 70, 90, 140, 80, 40, 30].map((h, i) => (
    <motion.div
      key={i}
      initial={{ height: 0 }}
      animate={{ height: h }}
      transition={{
  type: "spring",
  stiffness: 120,
  damping: 10,
  delay: i * 0.08,
}}
whileHover={{
  scaleY: 1.08,
  filter: "brightness(1.08)",
}}
      className={`w-full rounded-xl ${
        i === 3 ? "bg-blue-500 relative" : "bg-gray-300"
      }`}
    >
      {i === 3 && (
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded">
          1420
        </span>
      )}
    </motion.div>
  ))}
</div>

          <div className="flex justify-between text-xs text-gray-400 mt-2">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=> <span key={d}>{d}</span>)}
          </div>
        </div>

        {/* ACTIVE WORKFLOWS */}
        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl shadow border">
          <div className="flex justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
  <Activity size={18} className="text-black-500" />
  Active Workflows
</h3>
            <span className="text-blue-500 text-sm cursor-pointer">View all</span>
          </div>

          {[
            { name: "Customer Support Ticket Routing", time: "2 min ago", runs: "1,243" },
            { name: "Invoice Processing & Payment", time: "15 min ago", runs: "892" },
            { name: "Email Marketing Campaign", time: "30 min ago", runs: "2,341" },
          ].map((item, i) => (
            <motion.div
  key={i}
  initial={{ opacity: 0, x: 20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ delay: i * 0.08 }}
  whileHover={{
    x: 6,
    backgroundColor: "rgba(59,130,246,0.04)",
  }}
  className="flex justify-between py-3 border-b last:border-none rounded-xl px-2 cursor-pointer transition-all"
>
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                    Running
                  </span>
                  <span className="text-xs text-gray-400">{item.time}</span>
                </div>
              </div>
              <div className="text-right text-sm text-gray-500">
                {item.runs}
                <p className="text-xs">runs</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

     {/* ================= TICKET OVERVIEW ================= */}
<div className="bg-white dark:bg-[#111827] p-4 rounded-xl shadow border">
  
  {/* HEADER */}
  <div className="flex justify-between mb-4">
    <h3 className="font-semibold flex items-center gap-2">
      <Ticket size={18} className="text-yellow-500" />
      <span>Ticket Overview</span>
    </h3>

   <span className="flex items-center gap-[3px] text-blue-500 text-sm font-medium cursor-pointer group hover:opacity-80">
  Manage Tickets
  <ArrowRight
    size={16}
    className="transition-all duration-300 group-hover:translate-x-1"
  />
</span>
  </div>

  {/* CARDS */}
  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
    {[
      {
        title: "Total Tickets",
        value: "8",
        color: "bg-gradient-to-b from-blue-500 via-blue-600 to-gray-700",
      },
      {
        title: "Open",
        value: "4",
        color: "bg-gradient-to-b from-green-400 via-green-500 to-gray-700",
      },
      {
        title: "In Progress",
        value: "3",
        color: "bg-gradient-to-b from-orange-400 via-orange-500 to-gray-700",
      },
      {
        title: "Critical Open",
        value: "1",
        color: "bg-gradient-to-b from-red-500 via-red-600 to-gray-800",
      },
    ].map((item, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, scale: 0.9 }}
animate={{ opacity: 1, scale: 1 }}
transition={{
  duration: 0.35,
  delay: i * 0.08,
}}
whileHover={{
  scale: 1.06,
  y: -6,
  boxShadow: "0px 20px 45px rgba(0,0,0,0.22)",
}}
whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.3 }}
        className={`
          p-4 rounded-xl text-white 
          ${item.color}
          shadow-[0_10px_30px_rgba(0,0,0,0.15)]
          transition-all duration-300
          cursor-pointer
        `}
      >
       <p className="text-sm opacity-90">{item.title}</p>
<h2 className="text-2xl font-bold mt-1">{item.value}</h2>
      </motion.div>
    ))}
  </div>

</div>
      {/* ================= INSIGHTS + ACTIVITY ================= */}
       <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              
     <div className="bg-white dark:bg-[#111827] p-6 rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.08)]">

  {/* HEADER */}
  <div className="flex items-center justify-between mb-3">
    <h3 className="text-[22px] font-semibold flex items-center gap-2">
      <Brain size={20} className="text-purple-500" />
      AI-Driven Insights
    </h3>

    <span className="flex items-center gap-[3px] text-blue-500 text-sm font-medium cursor-pointer group hover:opacity-80">
  View All
  <ArrowRight
    size={16}
    className="transition-all duration-300 group-hover:translate-x-1"
  />
</span>
  </div>

  {/* CARDS */}
  {[
    {
      icon: <Brain size={20} />,
      title: "Potential SLA Breach Predicted",
      desc: "Based on current ticket volume and team capacity, there's an 85% chance of SLA breaches in the next 4 hours.",
      descColor: "text-purple-500",
      bg: "bg-gradient-to-br from-purple-500 to-pink-500",
      impact: "High Impact",
      impactColor: "text-red-500",
      confidence: "85%",
    },
    {
      icon: <AlertTriangle size={20} />,
      title: "Unusual Spike in Failed Workflows",
      desc: "Product Update Sync workflow has failed 5 times in the last hour, significantly higher than baseline.",
      descColor: "text-red-400",
      bg: "bg-gradient-to-br from-red-500 to-orange-500",
      impact: "High Impact",
      impactColor: "text-red-500",
      confidence: "92%",
    },
    {
      icon: <Lightbulb size={20} />,
      title: "Optimize Team Assignment",
      desc: "Consider redistributing tickets from Emily Rodriguez (15 open tickets) to Sarah Johnson (3 open tickets) for better load balancing.",
      descColor: "text-blue-400",
      bg: "bg-gradient-to-br from-blue-500 to-cyan-500",
      impact: "Medium Impact",
      impactColor: "text-yellow-500",
      confidence: "72%",
    },
  ].map((item, i) => (
    <motion.div
      key={i}
      initial={{ opacity: 0, y: 30 }}
animate={{ opacity: 1, y: 0 }}
transition={{
  duration: 0.4,
  delay: i * 0.1,
}}
whileHover={{
  scale: 1.02,
  y: -4,
  boxShadow: "0px 18px 40px rgba(139,92,246,0.15)",
}}
     className="p-3 mb-3 rounded-2xl ring-1 ring-gray-100 dark:ring-[#1F2937]
bg-white dark:bg-[#0F172A]
border border-gray-300 dark:border-[#1F2937]
shadow-[0_8px_25px_rgba(0,0,0,0.08)]
hover:shadow-[0_12px_35px_rgba(0,0,0,0.12)]
transition-all duration-300"
    >
      <div className="flex gap-2">

        {/* ICON */}
        <div className={`w-[50px] h-[50px] rounded-2xl flex items-center justify-center text-white ${item.bg}`}>
          {item.icon}
        </div>

        {/* CONTENT */}
        <div className="flex-1">

          {/* TITLE */}
          <p className="text-[15px] font-semibold text-gray-900 dark:text-white">
            {item.title}
          </p>

          {/* DESC */}
          <p className={`text-[13px] mt-2 leading-[24px] ${item.descColor}`}>
            {item.desc}
          </p>

          {/* FOOTER */}
          <div className="flex items-center gap-2 mt-2 text-[13px] text-gray-500">
            <span>Confidence: {item.confidence}</span>

            <span className="w-1 h-1 bg-purple-400 rounded-full"></span>

            <span className={item.impactColor}>
              {item.impact}
            </span>
          </div>

        </div>
      </div>
    </motion.div>
  ))}
</div>

        {/* ACTIVITY */}
        <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl shadow border">
          <div className="flex items-center justify-between mb-4">
  <h3 className="font-semibold flex items-center gap-2">
    Recent Activity
  </h3>
</div>

          {[
  {
    title: "Workflow Completed",
    desc: "SLA Breach Alert completed",
    time: "2 min ago",
    color: "bg-green-500",
  },
  {
    title: "New User Added",
    desc: "Jessica Davis joined as Developer",
    time: "15 min ago",
    color: "bg-blue-500",
  },
  {
    title: "Workflow Failed",
    desc: "Product Update Sync error",
    time: "45 min ago",
    color: "bg-red-500",
  },
  {
    title: "API Connected",
    desc: "GitHub Enterprise connected",
    time: "1 hour ago",
    color: "bg-green-500",
  },
  {
    title: "Ticket Unassigned",
    desc: "0 tickets awaiting assignment",
    time: "Now",
    color: "bg-orange-500",
  },
].map((item, i) => (
  <motion.div
    key={i}
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: i * 0.1 }}
    whileHover={{
  x: 6,
  backgroundColor: "rgba(168,85,247,0.04)",
}}
className="flex items-start gap-3 py-3 px-2 rounded-xl cursor-pointer transition-all"
  >
    <span className={`w-3 h-3 mt-2 rounded-full ${item.color}`}></span>

    <div>
      <p className="font-medium">{item.title}</p>
      <p className="text-blue-500 text-sm">{item.desc}</p>
      <p className="text-sm text-purple-500">{item.time}</p>
    </div>
  </motion.div>
))}
        </div>

      </div>
    </motion.div>
  );
}