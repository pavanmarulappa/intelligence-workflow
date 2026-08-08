import { useState, useRef } from "react";
import toast from "../../components/toast";

import {
  Activity,
  Clock,
  CheckCircle,
  BarChart3,
  TrendingUp,
  FileText,
  ShieldCheck,
  Clock3,
  Star,
  Download,
  Users,
} from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const stats = [
  {
    title: "Success Rate",
    value: "94.2%",
    change: "+2.1% this week",
    icon: <TrendingUp size={20} />,
    color: "bg-gradient-to-br from-green-400 to-emerald-600",
  },
  {
    title: "Avg Response",
    value: "1.2s",
    change: "-0.3s improvement",
    icon: <Clock size={20} />,
    color: "bg-gradient-to-br from-blue-400 to-blue-600",
  },
  {
    title: "SLA Compliance",
    value: "97.5%",
    change: "+0.5% this month",
    icon: <CheckCircle size={20} />,
    color: "bg-gradient-to-br from-purple-400 to-pink-500",
  },
  {
    title: "Executions",
    value: "5",
    change: "Total tracked",
    icon: <BarChart3 size={20} />,
    color: "bg-gradient-to-br from-orange-400 to-red-500",
  },
];

const barData = [
  { day: "Mon", completed: 45, failed: 10 },
  { day: "Tue", completed: 52, failed: 12 },
  { day: "Wed", completed: 48, failed: 10 },
  { day: "Thu", completed: 60, failed: 15 },
  { day: "Fri", completed: 55, failed: 12 },
  { day: "Sat", completed: 38, failed: 8 },
  { day: "Sun", completed: 42, failed: 9 },
];

const lineData = [
  { time: "00:00", value: 900 },
  { time: "04:00", value: 700 },
  { time: "08:00", value: 1400 },
  { time: "12:00", value: 1800 },
  { time: "16:00", value: 1700 },
  { time: "20:00", value: 1200 },
  { time: "23:00", value: 950 },
];

const analyticsCards = [
  {
    title: "SLA Compliance",
    value: "7%",
    sub: "+5% vs last period",
    icon: ShieldCheck,
    iconBg: "bg-purple-600",
  },
  {
    title: "Avg Resolution",
    value: "2.1h",
    sub: "-0.4h vs last period",
    icon: Clock3,
    iconBg: "bg-blue-500",
  },
  {
    title: "Total Resolved",
    value: "1",
    sub: "+8 vs last period",
    icon: TrendingUp,
    iconBg: "bg-green-600",
  },
  {
    title: "Avg CSAT",
    value: "4.5 ★",
    sub: "+0.2 vs last period",
    icon: Star,
    iconBg: "bg-orange-500",
  },
];

const analyticsLine = [
  { name: "W1", value: 88 },
  { name: "W2", value: 91 },
  { name: "W3", value: 87 },
  { name: "W4", value: 95 },
  { name: "W5", value: 93 },
  { name: "W6", value: 98 },
];

const resolutionData = [
  { name: "Emily R.", value: 0.9, fill: "#8B5CF6" },
  { name: "Sarah J.", value: 1.8, fill: "#EC4899" },
  { name: "Michael", value: 3.2, fill: "#3B82F6" },
  { name: "James W.", value: 2.1, fill: "#10B981" },
  { name: "Alex T.", value: 4.0, fill: "#F59E0B" },
];

const ticketData = [
  { month: "Oct", low: 2, med: 12, high: 25 },
  { month: "Nov", low: 3, med: 18, high: 38 },
  { month: "Dec", low: 2, med: 10, high: 20 },
  { month: "Jan", low: 4, med: 25, high: 50 },
  { month: "Feb", low: 3, med: 15, high: 32 },
  { month: "Mar", low: 4, med: 22, high: 44 },
  { month: "Apr", low: 1, med: 6, high: 13 },
];

const pieData = [
  { name: "Done", value: 92 },
  { name: "Remaining", value: 8 },
];

const COLORS = ["#8B5CF6", "#E5E7EB"];

export default function MonitoringAndAnalytics() {
  const [activeTab, setActiveTab] = useState("monitoring");
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const toastShownRef = useRef(false);

  const handleExport = () => {
    if (toastShownRef.current) return;
    
    toastShownRef.current = true;
    toast.success("Export Started", `${activeTab === "monitoring" ? "Monitoring" : "Analytics"} data is being exported`);
    
    setTimeout(() => {
      toastShownRef.current = false;
    }, 2000);
  };

  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
    toast.info("Period Changed", `Viewing data for last ${period}`);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    toast.info("Tab Changed", `Switched to ${tab === "monitoring" ? "Monitoring" : "Analytics"} view`);
  };

  return (
    <div className="bg-white min-h-screen text-black p-0 xl:p-0">
      
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 mb-10">
        {/* LEFT SIDE */}
        <div className="flex items-start gap-4">
          {/* ICON */}
          <div className="w-[28px] h-[28px] flex items-center justify-center mt-1">
            {activeTab === "monitoring" ? (
              <Activity className="w-7 h-7 text-[#2563EB]" strokeWidth={2.5} />
            ) : (
              <div className="flex items-end gap-[3px]">
                <div className="w-[4px] h-6 bg-[#A855F7] rounded-full"></div>
                <div className="w-[4px] h-8 bg-[#A855F7] rounded-full"></div>
                <div className="w-[4px] h-4 bg-[#A855F7] rounded-full"></div>
              </div>
            )}
          </div>
          
          {/* TEXT */}
          <div>
            <h1 className="text-[36px] leading-[40px] font-bold text-[#111827]">
              {activeTab === "monitoring" ? "System Monitoring" : "Analytics"}
            </h1>
            <p className="text-[14px] text-[#9CA3AF] mt-2">
              {activeTab === "monitoring"
                ? "Real-time performance metrics and workflow execution analytics"
                : "SLA tracking, resolution time metrics, and team performance comparison"}
            </p>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="w-full xl:w-auto flex items-center justify-end">
          {/* OUTER CONTAINER */}
          <div className="flex items-center gap-[10px] bg-[#EEE7F8] border border-[#D9CCF3] rounded-[30px] px-[12px] py-[12px] shadow-[0px_4px_20px_rgba(168,85,247,0.08)]">
            {/* MONITORING */}
            <button
              onClick={() => handleTabChange("monitoring")}
              className={`
                min-w-[150px] h-[48px] rounded-[18px] text-[15px] font-[600] transition-all duration-300 border
                ${
                  activeTab === "monitoring"
                    ? `bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white border-transparent shadow-[0px_8px_24px_rgba(79,70,229,0.35)]`
                    : `bg-transparent text-[#9CA3AF] border-[#A5B4FC] hover:bg-white hover:text-[#4F46E5] hover:border-[#818CF8] hover:shadow-[0px_4px_12px_rgba(99,102,241,0.15)]`
                }
              `}
            >
              Monitoring
            </button>

            {/* ANALYTICS */}
            <button
              onClick={() => handleTabChange("analytics")}
              className={`
                min-w-[150px] h-[48px] rounded-[18px] text-[15px] font-[600] transition-all duration-300 border
                ${
                  activeTab === "analytics"
                    ? `bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white border-transparent shadow-[0px_8px_24px_rgba(79,70,229,0.35)]`
                    : `bg-transparent text-[#9CA3AF] border-[#A5B4FC] hover:bg-white hover:text-[#4F46E5] hover:border-[#818CF8] hover:shadow-[0px_4px_12px_rgba(99,102,241,0.15)]`
                }
              `}
            >
              Analytics
            </button>
          </div>
        </div>
      </div>

      {activeTab === "monitoring" && (
        <>
          {/* STAT CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
            {stats.map((item, i) => (
              <div
                key={i}
                className="bg-card text-black rounded-2xl p-6 shadow-card flex justify-between items-center h-[120px]"
              >
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className="text-3xl font-bold">{item.value}</h2>
                  <p className="text-sm text-green-500">{item.change}</p>
                </div>
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-md ${item.color}`}>
                  {item.icon}
                </div>
              </div>
            ))}
          </div>

          {/* CHARTS */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
            {/* BAR CHART */}
            <div className="bg-card rounded-2xl p-6 shadow-card text-black h-[320px]">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                Workflow Completions (7 Days)
              </h2>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={barData} barGap={6}>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip cursor={{ fill: "transparent" }} />
                  <Bar dataKey="completed" fill="#22c55e" radius={[8,8,0,0]} />
                  <Bar dataKey="failed" fill="#ec4899" radius={[8,8,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* LINE CHART */}
            <div className="bg-card rounded-2xl p-6 shadow-card text-black h-[320px]">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                Response Time (ms) – Today
              </h2>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={lineData}>
                  <XAxis dataKey="time" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "10px", border: "none" }} />
                  <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* STATUS OVERVIEW */}
          <div className="bg-card rounded-2xl p-6 shadow-card text-black mb-8">
            <h2 className="font-semibold mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-500" />
              Workflow Status Overview
            </h2>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
              <StatusCard title="Active" value="3" color="bg-gradient-to-r from-green-300 to-emerald-500" />
              <StatusCard title="Inactive" value="1" color="bg-gradient-to-r from-gray-300 to-gray-500" />
              <StatusCard title="Failed" value="1" color="bg-gradient-to-r from-red-300 to-pink-500" />
              <StatusCard title="Total" value="5" color="bg-gradient-to-r from-purple-300 to-purple-500" />
            </div>
          </div>

          {/* RECENT LOGS */}
          <div className="bg-card rounded-2xl p-6 shadow-card text-black">
            <h2 className="font-semibold mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-500" />
              Recent Execution Logs
            </h2>
            <div className="space-y-4">
              <LogItem
                title="Auto-Assign Critical Tickets"
                desc="Executed successfully in 1.2s"
                color="text-green-600"
              />
              <LogItem
                title="SLA Breach Alert"
                desc="Execution time exceeded threshold (2.5s)"
                color="text-orange-600"
              />
              <LogItem
                title="Daily Digest Report"
                desc="Report sent to 15 recipients"
                color="text-green-600"
              />
              <LogItem
                title="Team Performance Analytics"
                desc="Data collection completed for 23 members"
                color="text-blue-600"
              />
              <LogItem
                title="Ticket Auto-Close"
                desc="Closed 7 resolved tickets older than 7 days"
                color="text-green-600"
              />
            </div>
          </div>
        </>
      )}

      {activeTab === "analytics" && (
        <div className="mt-2">
          {/* STAT CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
            {analyticsCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={index}
                  className="bg-white border border-[#E5E7EB] rounded-2xl h-[168px] p-5 flex flex-col justify-between"
                >
                  <div className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                    <Icon className="text-white w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-[22px] font-bold text-[#111827]">{card.value}</h2>
                    <p className="text-[#4B5563] font-medium text-[15px]">{card.title}</p>
                    <p className="text-[#16A34A] text-sm font-semibold mt-1">↑ {card.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* DAYS */}
          <div className="flex justify-end mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-white border border-[#D4D4D4] rounded-full p-1 flex items-center gap-2">
                <button 
                  onClick={() => handlePeriodChange("7d")}
                  className={`px-5 py-2 rounded-full font-semibold text-sm transition-all ${
                    selectedPeriod === "7d" 
                      ? "bg-[#3B82F6] text-white" 
                      : "text-black hover:bg-gray-100"
                  }`}
                >
                  7d
                </button>
                <button 
                  onClick={() => handlePeriodChange("30d")}
                  className={`px-5 py-2 rounded-full font-semibold text-sm transition-all ${
                    selectedPeriod === "30d" 
                      ? "bg-[#3B82F6] text-white" 
                      : "text-black hover:bg-gray-100"
                  }`}
                >
                  30d
                </button>
                <button 
                  onClick={() => handlePeriodChange("90d")}
                  className={`px-5 py-2 rounded-full font-semibold text-sm transition-all ${
                    selectedPeriod === "90d" 
                      ? "bg-[#3B82F6] text-white" 
                      : "text-black hover:bg-gray-100"
                  }`}
                >
                  90d
                </button>
              </div>
              <button 
                onClick={handleExport}
                className="h-[38px] px-5 rounded-full border border-[#3B82F6] flex items-center gap-2 font-semibold text-black hover:bg-blue-50 transition-all"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {/* SLA + OVERALL */}
          <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6 mb-6">
            {/* SLA */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
              <h2 className="text-[20px] font-bold text-[#111827]">SLA Compliance Trend</h2>
              <p className="text-[#6B7280] text-sm mb-6">Weekly SLA compliance % — target: 90%</p>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={analyticsLine}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis domain={[75, 100]} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#8B5CF6" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* OVERALL */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col items-center justify-center">
              <h2 className="text-[20px] font-bold text-[#111827]">Overall SLA</h2>
              <p className="text-[#6B7280] text-sm mb-6">Current period</p>
              <div className="w-[220px] h-[220px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={70} outerRadius={90} dataKey="value" stroke="none">
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <h1 className="text-[48px] font-bold text-[#7C3AED]">92%</h1>
                  <p className="text-[#6B7280] text-sm">compliance</p>
                </div>
              </div>
            </div>
          </div>

          {/* AVG + TICKET */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            {/* AVG */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
              <h2 className="text-[20px] font-bold text-[#111827]">Avg Resolution Time</h2>
              <p className="text-[#6B7280] text-sm mb-6">Hours per agent — lower is better</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={resolutionData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {resolutionData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* TICKET */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6">
              <h2 className="text-[20px] font-bold text-[#111827]">Ticket Volume by Priority</h2>
              <p className="text-[#6B7280] text-sm mb-6">Monthly breakdown</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={ticketData}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="low" fill="#3B82F6" radius={[4,4,0,0]} />
                  <Bar dataKey="med" fill="#F59E0B" radius={[4,4,0,0]} />
                  <Bar dataKey="high" fill="#10B981" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TEAM TABLE */}
          <div className="bg-[#FFFFFFCC] border border-[#E5E7EB] rounded-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E5E7EB] flex items-center gap-3">
              <Users className="w-5 h-5 text-blue-600" />
              <h2 className="text-[18px] font-bold text-[#111827]">Team Comparison</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="text-left text-[#6B7280] text-sm">
                    <th className="px-6 py-4">AGENT</th>
                    <th className="px-6 py-4">TICKETS RESOLVED</th>
                    <th className="px-6 py-4">AVG RESOLUTION</th>
                    <th className="px-6 py-4">CSAT SCORE</th>
                    <th className="px-6 py-4">PERFORMANCE</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      name: "Emily R.",
                      tickets: 14,
                      avg: "0.9h",
                      avgColor: "text-green-600",
                      csat: "4.9",
                      performance: "Excellent",
                      badge: "bg-green-100 text-green-700",
                    },
                    {
                      name: "Sarah J.",
                      tickets: 12,
                      avg: "1.8h",
                      avgColor: "text-green-600",
                      csat: "4.8",
                      performance: "Excellent",
                      badge: "bg-green-100 text-green-700",
                    },
                    {
                      name: "Michael C.",
                      tickets: 9,
                      avg: "3.2h",
                      avgColor: "text-red-500",
                      csat: "4.5",
                      performance: "Good",
                      badge: "bg-blue-100 text-blue-700",
                    },
                  ].map((item, index) => (
                    <tr key={index} className="border-t border-[#E5E7EB]">
                      <td className="px-6 py-6 font-semibold text-[#111827]">{item.name}</td>
                      <td className="px-6 py-6 font-bold text-[#111827]">{item.tickets}</td>
                      <td className={`px-6 py-6 font-semibold ${item.avgColor}`}>{item.avg}</td>
                      <td className="px-6 py-6 font-semibold text-[#111827]">⭐ {item.csat}</td>
                      <td className="px-6 py-6">
                        <span className={`px-4 py-1 rounded-full text-sm font-semibold ${item.badge}`}>
                          {item.performance}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusCard({ title, value, color }) {
  return (
    <div className={`rounded-xl p-6 h-[94px] flex flex-col justify-center text-white shadow-md ${color}`}>
      <p className="text-sm opacity-90">{title}</p>
      <h2 className="text-2xl font-bold">{value}</h2>
    </div>
  );
}

function LogItem({ title, desc, color }) {
  return (
    <div className="flex justify-between items-center bg-gray-100 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <div className="mt-2 w-2.5 h-2.5 rounded-full bg-green-500"></div>
        <div>
          <p className="font-medium">{title}</p>
          <p className={`text-sm ${color}`}>{desc}</p>
        </div>
      </div>
      <span className="text-xs text-gray-500">1h ago</span>
    </div>
  );
}