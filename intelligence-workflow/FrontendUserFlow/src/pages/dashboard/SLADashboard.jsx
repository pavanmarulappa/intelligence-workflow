import React, { useState, useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle2, Clock3, Target, AlertCircle, ChevronRight, ArrowDownLeft, Shield, BarChart2, TrendingUp, TrendingDown, Filter, X } from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";
import api from "../../utils/axiosConfig";

// ==================== HELPER COMPONENTS ====================

function StatCard({ item }) {
    const Icon = item.icon;
    return (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.iconBg}`}>
                    <Icon className={`w-6 h-6 ${item.iconColor}`} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.title}</p>
                    <p className={`text-2xl font-bold ${item.valueColor}`}>{item.value}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{item.sub}</p>
                </div>
            </div>
        </div>
    );
}

function ProgressRow({ item }) {
    const metPct = item.total > 0 ? (item.met / item.total) * 100 : 0;
    const breachPct = item.total > 0 ? (item.breach / item.total) * 100 : 0;

    const dotColor = {
        High: "bg-orange-500",
        Medium: "bg-blue-500",
        Low: "bg-emerald-500"
    };

    return (
        <div className="mb-5">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                    <span className={`w-2 h-2 rounded-full ${dotColor[item.label]}`}></span>
                    <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                </div>
                <span className="text-sm text-gray-500">{item.total} tickets</span>
            </div>
            <div className="flex h-8 rounded-lg overflow-hidden">
                <div className="bg-green-500 flex items-center justify-center text-white text-xs font-medium" style={{ width: `${metPct}%` }}>
                    {metPct > 10 && item.met > 0 ? item.met : ""}
                </div>
                <div className="bg-red-500 flex items-center justify-center text-white text-xs font-medium" style={{ width: `${breachPct}%` }}>
                    {breachPct > 10 && item.breach > 0 ? item.breach : ""}
                </div>
            </div>
        </div>
    );
}

function GaugeRing({ complianceRate, slaMet, slaBreached }) {
    const radius = 65;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(complianceRate || 0, 100);
    const stroke = circumference - (progress / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-40 h-40">
                <svg className="-rotate-90 w-40 h-40">
                    <circle cx="80" cy="80" r={radius} stroke="#e2e8f0" strokeWidth="10" fill="none" />
                    <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        stroke="#3b82f6"
                        strokeWidth="10"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={stroke}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{progress}%</div>
                    <div className="text-xs text-gray-500">Compliance</div>
                </div>
            </div>
            <div className="flex gap-6 text-center mt-3">
                <div>
                    <div className="text-xl font-bold text-green-600">{slaMet}</div>
                    <div className="text-xs text-gray-500">Met</div>
                </div>
                <div>
                    <div className="text-xl font-bold text-red-600">{slaBreached}</div>
                    <div className="text-xs text-gray-500">Breached</div>
                </div>
            </div>
        </div>
    );
}

// ==================== MAIN COMPONENT ====================

export default function SLADashboard() {
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityDropdownOpen, setPriorityDropdownOpen] = useState(false);
    const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [statsData, setStatsData] = useState(null);
    const [trendData, setTrendData] = useState([]);
    const [distributionData, setDistributionData] = useState([]);
    const [priorities, setPriorities] = useState([]);
    const [ticketsData, setTicketsData] = useState([]);
    const [policyData, setPolicyData] = useState([]);
    
    const tableRef = useRef(null);
    const [isTableVisible, setIsTableVisible] = useState(true);

    useEffect(() => {
        fetchSLAData();
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setIsTableVisible(entry.isIntersecting),
            { threshold: 0.2 }
        );
        if (tableRef.current) observer.observe(tableRef.current);
        return () => {
            if (tableRef.current) observer.unobserve(tableRef.current);
        };
    }, []);

    // Close dropdowns on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (priorityDropdownOpen || statusDropdownOpen) {
                setPriorityDropdownOpen(false);
                setStatusDropdownOpen(false);
            }
        };
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, [priorityDropdownOpen, statusDropdownOpen]);

    const fetchSLAData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [statsRes, trendRes, distributionRes, priorityRes, ticketsRes, policyRes] = await Promise.all([
                api.get("/sla/stats"),
                api.get("/sla/trend"),
                api.get("/sla/distribution"),
                api.get("/sla/by-priority"),
                api.get("/sla/tickets"),
                api.get("/sla/policy")
            ]);

            setStatsData(statsRes.data);
            setTrendData(trendRes.data);
            setDistributionData(distributionRes.data);
            setPriorities(priorityRes.data);
            setTicketsData(ticketsRes.data);
            setPolicyData(policyRes.data);
        } catch (err) {
            console.error("Error fetching SLA data:", err);
            setError("Failed to load SLA data");
        } finally {
            setLoading(false);
        }
    };

    const handlePriorityFilter = (priority) => {
        setPriorityFilter(priority);
        setPriorityDropdownOpen(false);
        setSelectedTicket(null);
    };

    const handleStatusFilter = (status) => {
        setStatusFilter(status);
        setStatusDropdownOpen(false);
        setSelectedTicket(null);
    };

    const clearFilters = () => {
        setPriorityFilter("All");
        setStatusFilter("All");
        setSelectedTicket(null);
    };

    const filteredTickets = ticketsData.filter(ticket => {
        const priorityMatch = priorityFilter === "All" || ticket.priority === priorityFilter;
        const statusMatch = statusFilter === "All" || ticket.status === statusFilter;
        return priorityMatch && statusMatch;
    });

    const getPriorityColor = (priority) => {
        const colors = { High: "text-orange-500", Medium: "text-blue-500", Low: "text-green-500" };
        return colors[priority] || "text-gray-500";
    };

    const getStatusBadge = (status) => {
        return status === "Breached"
            ? "bg-red-100 text-red-700 border border-red-200"
            : "bg-green-100 text-green-700 border border-green-200";
    };

    const getProgressColor = (progress) => {
        if (progress >= 100) return "bg-red-500";
        if (progress >= 75) return "bg-orange-500";
        if (progress >= 50) return "bg-yellow-500";
        return "bg-green-500";
    };

    const stats = statsData ? [
        {
            title: "SLA Compliance",
            value: `${statsData.compliance_rate || 0}%`,
            sub: `${statsData.sla_met || 0} of ${statsData.total_tickets || 0} tickets on time`,
            icon: Target,
            iconBg: "bg-rose-100 dark:bg-rose-900/20",
            iconColor: "text-rose-600",
            valueColor: "text-rose-600",
        },
        {
            title: "SLA Met",
            value: `${statsData.sla_met || 0}`,
            sub: `${Math.round((statsData.sla_met / (statsData.total_tickets || 1)) * 100)}% of all tickets`,
            icon: CheckCircle2,
            iconBg: "bg-emerald-100 dark:bg-emerald-900/20",
            iconColor: "text-emerald-600",
            valueColor: "text-emerald-600",
        },
        {
            title: "At Risk",
            value: "0",
            sub: "Tickets near SLA breach",
            icon: AlertTriangle,
            iconBg: "bg-amber-100 dark:bg-amber-900/20",
            iconColor: "text-amber-600",
            valueColor: "text-amber-600",
        },
        {
            title: "Breached",
            value: `${statsData.sla_breached || 0}`,
            sub: `${Math.round((statsData.sla_breached / (statsData.total_tickets || 1)) * 100)}% breached`,
            icon: AlertCircle,
            iconBg: "bg-red-100 dark:bg-red-900/20",
            iconColor: "text-red-600",
            valueColor: "text-red-600",
        },
    ] : [];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
                    <p className="text-gray-500">Loading SLA Dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                        <AlertCircle className="w-7 h-7 text-red-500" />
                    </div>
                    <p className="text-red-500 mb-3">{error}</p>
                    <button onClick={fetchSLAData} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600">
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 p-5">
            <div className="max-w-7xl mx-auto">
                {/* HEADER */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                            <Clock3 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SLA Dashboard</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Service Level Agreement tracking</p>
                        </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-full border border-orange-300 bg-orange-50 text-orange-600 text-xs whitespace-nowrap">
                        ⓘ SLA Policy: High 24h · Medium 48h · Low 72h
                    </div>
                </div>

                {/* STATS CARDS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {stats.map((s, i) => <StatCard key={i} item={s} />)}
                </div>

                {/* GAUGE AND PRIORITY */}
                <div className="grid lg:grid-cols-12 gap-6 mb-6">
                    <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white text-center mb-4 text-sm">Overall Compliance</h3>
                        <GaugeRing 
                            complianceRate={statsData?.compliance_rate || 0}
                            slaMet={statsData?.sla_met || 0}
                            slaBreached={statsData?.sla_breached || 0}
                        />
                    </div>

                    <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm">SLA Status by Priority</h3>
                        {priorities.length > 0 ? (
                            priorities.map((p) => <ProgressRow key={p.label} item={p} />)
                        ) : (
                            <div className="text-center py-6 text-gray-500 text-sm">No data available</div>
                        )}
                        <div className="flex gap-4 text-xs text-gray-500 mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500"></span> Met</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Breached</span>
                        </div>
                    </div>
                </div>

                {/* TREND AND DISTRIBUTION */}
                <div className="grid lg:grid-cols-12 gap-6 mb-6">
                    <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm">7-Day Compliance Trend</h3>
                        <div className="h-64">
                            {trendData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                                        <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                                        <Tooltip />
                                        <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fill="url(#colorTrend)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500 text-sm">No trend data available</div>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white text-center mb-4 text-sm">Distribution</h3>
                        <div className="h-56">
                            {distributionData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={distributionData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={70}
                                            paddingAngle={4}
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            labelLine={false}
                                        >
                                            <Cell fill="#10b981" />
                                            <Cell fill="#ef4444" />
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500 text-sm">No distribution data available</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* SLA POLICY */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-700 mb-6">
                    <div className="p-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm flex items-center gap-2">
                            <Shield className="w-4 h-4 text-blue-500" />
                            SLA Policy Reference
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-gray-700">
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Priority</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">First Response</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Resolution</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Escalation</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Penalty</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {policyData.length > 0 ? (
                                        policyData.map((policy, idx) => (
                                            <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
                                                <td className="py-2 px-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`w-2 h-2 rounded-full ${
                                                            policy.priority === "High" ? "bg-orange-500" : 
                                                            policy.priority === "Medium" ? "bg-blue-500" : "bg-green-500"
                                                        }`}></span>
                                                        <span className="font-medium text-sm">{policy.priority}</span>
                                                    </div>
                                                </td>
                                                <td className="py-2 px-3 text-gray-600 text-sm">{policy.first_response}</td>
                                                <td className="py-2 px-3 text-gray-600 text-sm">{policy.resolution}</td>
                                                <td className="py-2 px-3 text-gray-600 text-sm">{policy.escalation}</td>
                                                <td className="py-2 px-3">
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                                                        policy.priority === "Low" ? "bg-gray-100 text-gray-600" : "bg-red-100 text-red-600"
                                                    }`}>
                                                        {policy.penalty}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center py-6 text-gray-500 text-sm">No policy data available</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* TICKET SLA TRACKER */}
                <div ref={tableRef} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="p-5">
                        {/* FILTERS SECTION */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2">
                                <BarChart2 className="w-4 h-4 text-indigo-500" />
                                Ticket SLA Tracker
                                {(priorityFilter !== "All" || statusFilter !== "All") && (
                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Filtered</span>
                                )}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {/* Priority Filter */}
                                <div className="relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setPriorityDropdownOpen(!priorityDropdownOpen);
                                            setStatusDropdownOpen(false);
                                        }}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 transition"
                                    >
                                        <Filter className="w-3.5 h-3.5" />
                                        {priorityFilter === "All" ? "All Priorities" : priorityFilter}
                                        <svg className={`w-3 h-3 transition-transform ${priorityDropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {priorityDropdownOpen && (
                                        <div className="absolute left-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                                            {['All', 'High', 'Medium', 'Low','Critical'].map(option => (
                                                <button
                                                    key={option}
                                                    onClick={() => handlePriorityFilter(option)}
                                                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700 transition ${
                                                        priorityFilter === option ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600" : "text-gray-700 dark:text-gray-300"
                                                    }`}
                                                >
                                                    {option === 'All' ? 'All Priorities' : option}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Status Filter */}
                                <div className="relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setStatusDropdownOpen(!statusDropdownOpen);
                                            setPriorityDropdownOpen(false);
                                        }}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 transition"
                                    >
                                        <Filter className="w-3.5 h-3.5" />
                                        {statusFilter === "All" ? "All Status" : statusFilter}
                                        <svg className={`w-3 h-3 transition-transform ${statusDropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {statusDropdownOpen && (
                                        <div className="absolute left-0 top-full mt-1 w-32 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                                            {['All', 'Met', 'Breached'].map(option => (
                                                <button
                                                    key={option}
                                                    onClick={() => handleStatusFilter(option)}
                                                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700 transition ${
                                                        statusFilter === option ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600" : "text-gray-700 dark:text-gray-300"
                                                    }`}
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Clear Filters */}
                                {(priorityFilter !== "All" || statusFilter !== "All") && (
                                    <button
                                        onClick={clearFilters}
                                        className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-sm bg-gray-100 dark:bg-slate-800 text-gray-500 hover:bg-gray-200 transition"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Tickets Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800/50">
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">ID</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Ticket</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Priority</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Target</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Progress</th>
                                        <th className="text-left py-2 px-3 font-semibold text-gray-500 text-xs uppercase">Status</th>
                                        <th className="w-8"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTickets.length > 0 ? (
                                        filteredTickets.map((ticket) => (
                                            <tr
                                                key={ticket.id}
                                                onClick={() => setSelectedTicket(ticket)}
                                                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 cursor-pointer transition"
                                            >
                                                <td className="py-2 px-3 text-gray-500 text-xs">{ticket.id}</td>
                                                <td className="py-2 px-3">
                                                    <div className="font-medium text-sm text-gray-900 dark:text-white">{ticket.title}</div>
                                                    <div className="text-xs text-gray-500">{ticket.category}</div>
                                                </td>
                                                <td className="py-2 px-3">
                                                    <span className={`text-xs font-medium ${getPriorityColor(ticket.priority)}`}>{ticket.priority}</span>
                                                </td>
                                                <td className="py-2 px-3 text-gray-600 text-xs">{ticket.target}</td>
                                                <td className="py-2 px-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                                                            <div className={`${getProgressColor(ticket.progress)} h-1.5 rounded-full transition-all`} style={{ width: `${Math.min(ticket.progress, 100)}%` }} />
                                                        </div>
                                                        <span className="text-xs text-gray-500 w-8">{ticket.progress}%</span>
                                                    </div>
                                                </td>
                                                <td className="py-2 px-3">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusBadge(ticket.status)}`}>
                                                        {ticket.status}
                                                    </span>
                                                </td>
                                                <td className="py-2 px-3">
                                                    <ChevronRight className="w-4 h-4 text-gray-400" />
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="text-center py-8 text-gray-500 text-sm">
                                                No tickets found matching the selected filters
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                             </table>
                        </div>
                    </div>
                </div>

                {/* Ticket Detail Sidebar */}
                {selectedTicket && isTableVisible && (
                    <div className="fixed right-4 top-24 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">SLA Detail</h3>
                            <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-4 space-y-3 max-h-[calc(100vh-180px)] overflow-y-auto">
                            <div>
                                <p className="text-xs text-gray-400 uppercase mb-1">Ticket {selectedTicket.id}</p>
                                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{selectedTicket.title}</h4>
                                <p className="text-xs text-gray-500">{selectedTicket.category}</p>
                            </div>
                            <div className={`p-3 rounded-lg ${selectedTicket.status === "Breached" ? "bg-red-50 dark:bg-red-900/20" : "bg-green-50 dark:bg-green-900/20"}`}>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`w-2 h-2 rounded-full ${selectedTicket.status === "Breached" ? "bg-red-500" : "bg-green-500"}`}></span>
                                    <span className={`text-xs font-semibold ${selectedTicket.status === "Breached" ? "text-red-600" : "text-green-600"}`}>
                                        {selectedTicket.slaStatus}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-600">{selectedTicket.slaDetail}</p>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-500">SLA Window</span>
                                    <span className="font-medium">{selectedTicket.slaWindow} used</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div className={`h-1.5 rounded-full ${selectedTicket.status === "Breached" ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${Math.min(parseFloat(selectedTicket.slaWindow), 100)}%` }} />
                                </div>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Priority</span>
                                    <span className={`font-medium ${getPriorityColor(selectedTicket.priority)}`}>{selectedTicket.priority}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Target</span>
                                    <span className="font-medium">{selectedTicket.target}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Created</span>
                                    <span className="font-medium">{selectedTicket.created}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}