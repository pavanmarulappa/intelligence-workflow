import React, { useState, useEffect, useRef } from "react";
import {
  BarChart2, CheckCircle2, Activity, AlertCircle, Calendar, Download, Ticket,FolderKanban, Building2 
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, CartesianGrid
} from "recharts";
import api from "../../utils/axiosConfig";
import html2pdf from "html2pdf.js";

export default function ReportsAnalyticsDashboard() {
  const [range, setRange] = useState("30d");
  const [showCalendar, setShowCalendar] = useState(false);
  const [date, setDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  // State for API data
  const [stats, setStats] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [priorityData, setPriorityData] = useState([]);
  const [workloadData, setWorkloadData] = useState([]);
  const [radarData, setRadarData] = useState([]);
  const [tickets, setTickets] = useState([]);
  // const [projects, setProjects] = useState([]);
  // const [departments, setDepartments] = useState([]);

  const dashboardRef = useRef(null);

  useEffect(() => {
    fetchAllData();
  }, [range]);

  const getDaysFromRange = () => {
    switch (range) {
      case "7d": return 7;
      case "30d": return 30;
      case "90d": return 90;
      default: return 30;
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);

    const days = getDaysFromRange();

    try {
      const [
        statsRes,
        trendRes,
        statusRes,
        priorityRes,
        workloadRes,
        radarRes,
        ticketsRes,
        // projectsRes,
        // departmentsRes
      ] = await Promise.all([
        api.get(`/reports/stats?days=${days}`),
        api.get(`/reports/trend?days=${days}`),
        api.get("/reports/status-breakdown"),
        api.get("/reports/priority-breakdown"),
        api.get("/reports/team-workload"),
        api.get("/reports/completion-by-priority"),
        api.get("/reports/active-tickets"),
        // api.get("/reports/project-summary"),
        // api.get("/reports/department-summary"),
      ]);

      // Update stats
      const statsData = [
        {
          icon: Ticket,
          value: statsRes.data.total_tickets.toString(),
          title: 'Total Tickets',
          sub: `${statsRes.data.unassigned_tickets || 0} unassigned`,
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600'
        },
        {
          icon: CheckCircle2,
          value: `${statsRes.data.resolution_rate}%`,
          title: 'Resolution Rate',
          sub: `${statsRes.data.resolved_tickets} resolved`,
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600'
        },
        {
          icon: Activity,
          value: `${statsRes.data.avg_completion}%`,
          title: 'Avg Completion',
          sub: 'across all tickets',
          iconBg: 'bg-purple-100',
          iconColor: 'text-purple-600'
        },
        {
          icon: AlertCircle,
          value: statsRes.data.critical_issues.toString(),
          title: 'Critical Issues',
          sub: `${statsRes.data.open_tickets} open tickets`,
          iconBg: 'bg-red-100',
          iconColor: 'text-red-500'
        },
        {
          icon: FolderKanban,
          value: statsRes.data.total_projects.toString(),
          title: "Projects",
          sub: "Total Projects",
          iconBg: "bg-indigo-100",
          iconColor: "text-indigo-600"
        },
        {
          icon: Building2,
          value: statsRes.data.total_departments.toString(),
          title: "Departments",
          sub: "Total Departments",
          iconBg: "bg-orange-100",
          iconColor: "text-orange-600"
        }
        ];

      setStats(statsData);
      setTrendData(trendRes.data);
      setPieData(statusRes.data);
      setPriorityData(priorityRes.data);
      setWorkloadData(workloadRes.data);
      setRadarData(radarRes.data);
      setTickets(ticketsRes.data);
      // setProjects(projectsRes.data);
      // setDepartments(departmentsRes.data);

    } catch (err) {
      console.error("Error fetching reports data:", err);
      setError("Failed to load report data");
    } finally {
      setLoading(false);
    }
  };

  // PDF Export Function
  const exportToPDF = async () => {
    if (!dashboardRef.current) return;

    setExporting(true);

    const element = dashboardRef.current;
    const opt = {
      margin: [0.5, 0.5, 0.5, 0.5],
      filename: `reports-analytics-${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        letterRendering: true,
        useCORS: true,
        logging: false
      },
      jsPDF: {
        unit: 'in',
        format: 'a4',
        orientation: 'landscape'
      },
      pagebreak: {
        mode: ["avoid-all", "css", "legacy"],
        avoid: [".pdf-card"],
      },
    

    };

    try {
      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error("PDF Export Error:", err);
      alert("Failed to export PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const getBtnClass = (value) => {
    return `px-4 py-2 rounded-xl transition ${range === value
      ? "bg-[#F1F5F9] dark:bg-white/10 shadow text-[#0F172A] dark:text-white"
      : "text-[#94A3B8] dark:text-[#64748B]"
      }`;
  };

  const StatCard = ({ item }) => {
    const Icon = item.icon;
    return (
      <div className='bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm p-5'>
        <div className={`w-10 h-10 rounded-2xl ${item.iconBg} flex items-center justify-center mb-3`}>
          <Icon className={`w-5 h-5 ${item.iconColor}`} />
        </div>
        <h3 className='text-2xl font-bold text-[#0F172A] dark:text-white'>{item.value}</h3>
        <p className='text-sm text-[#64748B] dark:text-[#94A3B8] mt-1'>{item.title}</p>
        <p className='text-xs text-[#94A3B8] dark:text-[#64748B]'>{item.sub}</p>
      </div>
    )
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#101828] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#101828] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchAllData}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#101828] p-3 transition-colors duration-300">
      <div ref={dashboardRef} className="w-full px-0 lg:px-0 xl:px-0 mx-auto">

        {/* Header - This will be included in PDF */}
        <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8'>
          <div>
            <div className='flex items-center gap-4 mb-2'>
              <div className='w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-500 flex items-center justify-center shadow-lg'>
                <BarChart2 className='w-5 h-5 text-white' />
              </div>
              <h1 className='text-2xl font-bold text-[#0F172A] dark:text-white'>Reports & Analytics</h1>
            </div>
            <p className='text-[#64748B] dark:text-[#94A3B8] text-[16px]'>Comprehensive analytics across tickets, team performance, and product health</p>
          </div>

          {/* Export Button - Not included in PDF */}
          <div className="flex flex-wrap items-center gap-3 no-export">
            <div className="flex bg-white dark:bg-[#020817] text-sm rounded-2xl bg-[#E2E8F0] p-1">
              <button onClick={() => setRange("7d")} className={getBtnClass("7d")}>7d</button>
              <button onClick={() => setRange("30d")} className={getBtnClass("30d")}>30d</button>
              <button onClick={() => setRange("90d")} className={getBtnClass("90d")}>90d</button>
            </div>

            <button
              onClick={exportToPDF}
              disabled={exporting}
              className="flex items-center gap-2 px-5 py-3 text-sm rounded-2xl border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-[#020817] text-[#0F172A] dark:text-white hover:bg-gray-50 dark:hover:bg-slate-800 transition disabled:opacity-50"
            >
              {exporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" /> Export PDF
                </>
              )}
            </button>
          </div>
        </div>

        {/* STATS CARDS */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8 mb-6'>
          {stats.map((s, i) => <StatCard key={i} item={s} />)}
        </div>

        {/* TREND CHART */}
        <div className='grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6'>
          <div className='lg:col-span-2 bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm p-6'>
            <div className='flex justify-between items-start mb-6'>
              <div>
                <h3 className='text-lg font-bold text-[#0F172A] dark:text-white'>
                  Ticket Activity ({range})
                </h3>
                <p className='text-sm text-[#94A3B8] dark:text-[#64748B]'>
                  New tickets submitted over time
                </p>
              </div>
              <div className="relative no-export">
                <Calendar
                  className="text-[#94A3B8] dark:text-[#64748B] cursor-pointer"
                  onClick={() => setShowCalendar(!showCalendar)}
                />
                {showCalendar && (
                  <div className="absolute right-0 mt-2 z-50 bg-white dark:bg-[#020817] shadow-lg p-2 rounded-xl border border-[#E2E8F0] dark:border-white/10">
                    <input
                      type="date"
                      value={date ? date.toISOString().split('T')[0] : ''}
                      onChange={(e) => {
                        setDate(e.target.value ? new Date(e.target.value) : null);
                        setShowCalendar(false);
                      }}
                      className="border-none outline-none p-2 w-48 rounded bg-transparent"
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="w-full h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" vertical={true} horizontal={true} stroke="#E2E8F0" />
                  <XAxis dataKey="day" axisLine={{ stroke: "#94A3B8", strokeWidth: 1.5 }} tickLine={false} tick={{ fill: '#737373', fontSize: 13 }} />
                  <YAxis axisLine={{ stroke: "#94A3B8", strokeWidth: 1.5 }} tickLine={true} tick={{ fill: '#737373', fontSize: 14 }} />
                  <Tooltip contentStyle={{ borderRadius: '14px', border: 'none', backgroundColor: '#ffffff', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }} />
                  <Area type="monotone" dataKey="value" stroke="#10B981" fill="#10B981" fillOpacity={0.12} strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#10B981', strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* PIE CHART - Status Breakdown */}
          <div className='bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm p-6'>
            <h3 className='text-xl font-bold text-[#0F172A] dark:text-white'>Status Breakdown</h3>
            <p className='text-[#94A3B8] dark:text-[#64748B] text-sm mb-5'>Current distribution</p>
            <div className="w-full">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={85} paddingAngle={4} cornerRadius={8}>
                    {pieData.map((item, idx) => (
                      <Cell key={idx} fill={item.color || (idx === 0 ? "#f59e0b" : idx === 1 ? "#3b82f6" : "#10b981")} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className='space-y-4'>
              {pieData.map((item, idx) => (
                <div key={idx} className='flex items-center gap-3'>
                  <div className='w-3 h-3 rounded-full' style={{ background: item.color || (idx === 0 ? "#f59e0b" : idx === 1 ? "#3b82f6" : "#10b981") }} />
                  <span className='w-24 text-sm text-[#64748B] dark:text-[#94A3B8]'>{item.name}</span>
                  <div className='flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden'>
                    <div className='h-2 rounded-full' style={{ background: item.color || (idx === 0 ? "#f59e0b" : idx === 1 ? "#3b82f6" : "#10b981"), width: `${(item.value / pieData.reduce((sum, d) => sum + d.value, 0)) * 100}%` }} />
                  </div>
                  <span className='font-semibold text-[#0F172A] dark:text-white'>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PRIORITY & WORKLOAD */}
        <div className='grid grid-cols-1 xl:grid-cols-2 gap-6 xl:gap-8 mb-6'>
          <div className='bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm transition-all p-6'>
            <h3 className='text-xl font-bold text-[#0F172A] dark:text-white'>Tickets by Priority</h3>
            <p className='text-[#94A3B8] dark:text-[#64748B] text-sm mb-6'>Total ticket count per priority level</p>
            <div className="w-full">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priorityData} layout='vertical'>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type='number' axisLine={false} tickLine={false} />
                  <YAxis dataKey='name' type='category' axisLine={false} tickLine={false} />
                  <Bar dataKey='value' radius={[0, 8, 8, 0]} barSize={23}>
                    {priorityData.map((x, idx) => (
                      <Cell key={idx} fill={x.fill || (idx === 0 ? "#f59e0b" : idx === 1 ? "#3b82f6" : "#10b981")} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className='bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm transition-all p-6'>
            <h3 className='text-2xl font-bold text-[#0F172A] dark:text-white'>Team Workload</h3>
            <p className='text-[#94A3B8] dark:text-[#64748B] text-base mb-8'>Assigned vs resolved tickets per user</p>
            <div className="w-full h-[300px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }} barCategoryGap="28%">
                  <CartesianGrid strokeDasharray="4 4" stroke="#E2E8F0" vertical={true} />
                  <XAxis dataKey='name' axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 16 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 16 }} domain={[0, 'auto']} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#fff' }} />
                  <Bar dataKey='assigned' fill='#3B82F6' radius={[8, 8, 0, 0]} barSize={36} />
                  <Bar dataKey='resolved' fill='#10B981' radius={[8, 8, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className='flex justify-center gap-10 mt-6 text-base no-export'>
              <div className='flex items-center gap-3'>
                <div className='w-4 h-4 bg-blue-500 rounded-sm'></div>
                <span className='text-[#3B82F6] font-medium'>Assigned</span>
              </div>
              <div className='flex items-center gap-3'>
                <div className='w-4 h-4 bg-green-500 rounded-sm'></div>
                <span className='text-[#10B981] font-medium'>Resolved</span>
              </div>
            </div>
          </div>
        </div>

        {/* RADAR & ACTIVE TICKETS */}
        <div className='grid grid-cols-1 xl:grid-cols-3 gap-6 xl:gap-8'>
          <div className='bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm transition-all p-6'>
            <h3 className='text-xl font-bold text-[#0F172A] dark:text-white'>Completion by Priority</h3>
            <p className='text-[#94A3B8] dark:text-[#64748B] text-sm mb-6'>Average % complete per priority</p>
            <div className="w-full h-[300px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey='subject' />
                  <PolarRadiusAxis domain={[0, 100]} />
                  <Radar dataKey='A' stroke='#8b5cf6' fill='#8b5cf6' fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className='lg:col-span-2 bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm transition-all p-6'>
            <h3 className='text-xl font-bold text-[#0F172A] dark:text-white'>Most Active Tickets</h3>
            <p className='text-[#94A3B8] dark:text-[#64748B] text-sm mb-5'>Top tickets by comment count</p>
            <div className='space-y-5'>
              {tickets.map((t, i) => (
                <div key={i} className='flex items-center justify-between border-b border-[#E2E8F0] dark:border-white/10 pb-4 last:border-0'>
                  <div className='flex gap-5'>
                    <span className='font-semibold text-[#94A3B8] dark:text-[#64748B]'>{i + 1}</span>
                    <div>
                      <p className='font-semibold text-[#0F172A] dark:text-white'>{t.title}</p>
                      <div className='flex items-center gap-2 mt-1'>
                        <span className='text-xs text-[#94A3B8] dark:text-[#64748B]'>{t.app}</span>
                        <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${t.tagColor}`}>{t.tag}</span>
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center gap-8'>
                    <div className='text-right'>
                      <p className='font-semibold text-blue-600'>{t.comments}</p>
                      <p className='text-xs text-[#94A3B8] dark:text-[#64748B]'>comments</p>
                    </div>
                    <div className='text-right'>
                      <p className='font-semibold'>{t.complete}</p>
                      <p className='text-xs text-[#94A3B8] dark:text-[#64748B]'>complete</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${t.statusColor}`}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Table */}
        {/* <div className="bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm p-6 mt-6">
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-white mb-4">Projects</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[#64748B] dark:text-[#94A3B8] border-b border-[#E2E8F0] dark:border-white/10">
                  <th className="py-3 pr-4">Project</th>
                  <th className="py-3 pr-4">Department</th>
                  <th className="py-3 pr-4">Priority</th>
                  <th className="py-3 pr-4">Tickets</th>
                  <th className="py-3 pr-4">Completed</th>
                  <th className="py-3">Pending</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((item) => (
                  <tr key={item.id} className="border-b border-[#E2E8F0] dark:border-white/10 last:border-0">
                    <td className="py-3 pr-4 font-medium text-[#0F172A] dark:text-white">{item.project}</td>
                    <td className="py-3 pr-4 text-[#64748B] dark:text-[#94A3B8]">{item.department}</td>
                    <td className="py-3 pr-4 text-[#64748B] dark:text-[#94A3B8]">{item.priority}</td>
                    <td className="py-3 pr-4 text-[#0F172A] dark:text-white">{item.tickets}</td>
                    <td className="py-3 pr-4 text-green-600">{item.completed}</td>
                    <td className="py-3 text-amber-600">{item.pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div> */}

        {/* Department Table */}
        {/* <div className="bg-white dark:bg-[#0F172A] rounded-3xl border border-[#E2E8F0] dark:border-white/10 shadow-sm p-6 mt-6">
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-white mb-4">Departments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[#64748B] dark:text-[#94A3B8] border-b border-[#E2E8F0] dark:border-white/10">
                  <th className="py-3 pr-4">Department</th>
                  <th className="py-3 pr-4">Projects</th>
                  <th className="py-3">Users</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((item, index) => (
                  <tr key={index} className="border-b border-[#E2E8F0] dark:border-white/10 last:border-0">
                    <td className="py-3 pr-4 font-medium text-[#0F172A] dark:text-white">{item.department}</td>
                    <td className="py-3 pr-4 text-[#0F172A] dark:text-white">{item.projects}</td>
                    <td className="py-3 text-[#0F172A] dark:text-white">{item.users}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div> */}

        {/* Report Footer - Included in PDF */}
        <p className='text-center text-[#94A3B8] dark:text-[#64748B] text-sm mt-8 pb-4'>
          Report generated on {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}. Data refreshes in real time.
        </p>

      </div>
    </div>
  );
}