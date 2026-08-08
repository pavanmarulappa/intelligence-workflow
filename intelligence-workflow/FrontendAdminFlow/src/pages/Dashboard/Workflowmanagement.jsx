import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Play, Plus, MoreVertical, Pause, SquarePen, CheckCircle2, XCircle, BarChart3, Activity, Search, Workflow, Copy, Trash2 } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from '../../utils/axiosConfig';

// ============ API HELPER FUNCTIONS ============
const workflowAPI = {
  getWorkflows: (search = '', status = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status && status !== 'All') params.append('status', status.toLowerCase());
    return api.get(`/workflows?${params.toString()}`);
  },
  getStats: () => api.get('/workflows/stats'),
  createWorkflow: (data) => api.post('/workflows', data),
  updateWorkflow: (id, data) => api.put(`/workflows/${id}`, data),
  deleteWorkflow: (id) => api.delete(`/workflows/${id}`),
  pauseWorkflow: (id) => api.put(`/workflows/${id}/pause`),
  activateWorkflow: (id) => api.put(`/workflows/${id}/activate`),
  runWorkflow: (id) => api.post(`/workflows/${id}/run`),
};

const containerVariants = {
    
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: "easeOut" },
    },
};
export default function WorkflowDashboard() {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedWorkflow, setSelectedWorkflow] = useState(null);
    const [workflowToDelete, setWorkflowToDelete] = useState(null);
    const [workflows, setWorkflows] = useState([]);
    const [stats, setStats] = useState({
        active: 0,
        total: 0,
        failed: 0,
        successRate: 0,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // ============ DATA FETCHING FUNCTIONS ============
    const fetchWorkflows = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await workflowAPI.getWorkflows(search, filter);
        
            const transformed = response.data.map(wf => ({
                id: wf.id,
                title: wf.name,
                desc: wf.workflow_code || 'No description available',
                status: wf.status_label || wf.status || 'Inactive',
                success: wf.success_label || `${wf.success_rate || 0}%`,
                executions: wf.execution_count || 0,
                triggerType: wf.trigger_type || 'manual',
                ownerTeam: wf.owner_team || 'default',
            }));
        
            setWorkflows(transformed);
        } catch (err) {
            console.error('Error:', err);
            setError('Failed to load workflows');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await workflowAPI.getStats();
            setStats({
                active: response.data.active || 0,
                total: response.data.total_workflows || 0,
                failed: response.data.failed || 0,
                successRate: response.data.average_success_rate || 0,
            });
        } catch (err) {
            console.error('Error fetching stats:', err);
        }
    };

// Load data on component mount
    useEffect(() => {
        fetchWorkflows();
        fetchStats();
    }, []);

// Reload when search or filter changes
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchWorkflows();
        }, 300);
        return () => clearTimeout(timer);
    }, [search, filter]);

// ================================================
    const metaContent = {

        Active: (
            <>
                <ArrowUpRight size={14} /> Running now
            </>
        ),
        Total: (
            <>
                <ArrowUpRight size={14} /> All workflows
            </>
        ),
        Failed: (
            <>
                <ArrowDownRight size={14} /> Need attention
            </>
        ),
       "Success Rate": (
           <>
              <ArrowUpRight size={14} /> +2.1% this week
           </>
        )
    };

    const handleDuplicate = async (workflow) => {
        try {
            await workflowAPI.createWorkflow({
                name: `Copy of ${workflow.title}`,
                workflow_code: workflow.desc,
                trigger_type: workflow.triggerType || 'manual',
                owner_team: workflow.ownerTeam || 'default'
            });
            await fetchWorkflows();
        } catch (err) {
            alert('Failed to duplicate workflow');
        }
    };

    const handleDelete = (workflow) => {
        setWorkflowToDelete(workflow);
    };

    const closeEdit = () => {
        setIsEditOpen(false);
        setSelectedWorkflow(null);
    };

    const confirmDelete = async () => {
        if (!workflowToDelete) return;
        try {
            await workflowAPI.deleteWorkflow(workflowToDelete.id);
            await fetchWorkflows();
            setWorkflowToDelete(null);
            if (selectedWorkflow?.id === workflowToDelete.id) {
                setSelectedWorkflow(null);
                setIsEditOpen(false);
            }
        } catch (err) {
            alert('Failed to delete workflow');
        }
    };

    const cancelDelete = () => {
        setWorkflowToDelete(null);
    };

    const handleSave = async () => {
        if (!selectedWorkflow) return;
        try {
            await workflowAPI.updateWorkflow(selectedWorkflow.id, {
                name: selectedWorkflow.title,
                workflow_code: selectedWorkflow.desc,
                status: selectedWorkflow.status?.toLowerCase() || 'active'
            });
            await fetchWorkflows();
            setIsEditOpen(false);
            setSelectedWorkflow(null);
        } catch (err) {
            alert('Failed to update workflow');
        }
    };

    // ============ WORKFLOW ACTION HANDLERS ============
    const handleRunWorkflow = async (workflowId) => {
        try {
            await workflowAPI.runWorkflow(workflowId);
            await fetchWorkflows();
        } catch (err) {
            alert('Failed to run workflow');
        }
    };

    const handlePauseWorkflow = async (workflowId) => {
        try {
            await workflowAPI.pauseWorkflow(workflowId);
            await fetchWorkflows();
        } catch (err) {
            alert('Failed to pause workflow');
        }
    };

    const handleActivateWorkflow = async (workflowId) => {
        try {
            await workflowAPI.activateWorkflow(workflowId);
            await fetchWorkflows();
        } catch (err) {
            alert('Failed to activate workflow');
        }
    };
// ==================================================

    const filtered = workflows.filter(w => {
        const matchesFilter = filter === "All" || w.status === filter;
        const matchesSearch = w.title.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    })
    return (
        <div className="min-h-screen w-full p-0 md:p-0 lg:p-0  text-gray-900 dark:text-white transition-colors">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className=" ">
                        {<Workflow className="mb-8" size={35} />}
                    </div>
                    <div>

                        <h1 className="text-4xl font-bold">Workflow Management</h1>
                        <p className="text-gray-500 text-[16px] mt-1">
                            Create, manage, and monitor automated workflows
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => navigate("/new-workflow")}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-xl shadow-lg"
                >
                    <Plus size={16} /> New Workflow
                </button>
            </div>


            <motion.div
                className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.div variants={itemVariants}>
                    <StatCard title="Active"value={stats.active} icon={<Play size={25} />} color="green" metaContent={metaContent["Active"]} />
                </motion.div>
                <motion.div variants={itemVariants}>
                    <StatCard title="Total" value={stats.total} icon={<Workflow size={25} />} color="blue" metaContent={metaContent["Total"]} />
                </motion.div>
                <motion.div variants={itemVariants}>
                    <StatCard title="Failed" value={stats.failed} icon={<XCircle size={25} strokeWidth={2.5} />} color="red" metaContent={metaContent["Failed"]} />
                </motion.div>
                <motion.div variants={itemVariants}>
                    <StatCard title="Success Rate" value={`${stats.successRate}%`} icon={<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l6-6 4 4 7-7" /><path d="M14 4h7v7" /></svg>} color="purple" metaContent={metaContent["Success Rate"]} />
                </motion.div>
            </motion.div>


            <div className="bg-white dark:bg-[#111827] p-4 rounded-xl shadow flex mb-8 items-center justify-between gap-4">

                <div className="flex items-center gap-2 bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 text-black dark:text-white px-4 py-2 rounded-lg">
                    <Search size={16} className="text-gray-500 dark:text-gray-300" />
                    <input
                        type="text"
                        placeholder="Search workflows..."
                        className="bg-transparent outline-none text-sm w-full text-gray-900 dark:text-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex gap-2 ml-4">
    {["All", "Active", "Inactive", "Failed"].map((tab) => (
        <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                filter === tab
                    ? "bg-blue-600 text-white shadow"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
        >
            {tab}
        </button>
    ))}
</div>            </div>




            <motion.div
    className={`grid gap-4  w-full ${filter === "All"
        ? "grid-cols-1 md:grid-cols-2  "
        : "grid-cols-1 w-full"
        }`}
    variants={containerVariants}
    initial="hidden"
    animate="visible"
>
    {loading ? (
        <div className="col-span-full flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-2xl">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="text-gray-500 dark:text-gray-300 mt-4">Loading workflows...</p>
        </div>
    ) : error ? (
        <div className="col-span-full flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-2xl">
            <XCircle size={40} className="text-red-500" />
            <p className="text-gray-500 dark:text-gray-300 mt-4">{error}</p>
            <button 
                onClick={() => {
                    fetchWorkflows();
                    fetchStats();
                }}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
                Retry
            </button>
        </div>
    ) : filtered.length === 0 ? (
        <div className="col-span-full flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-2xl">
            <div className="text-purple-400 mb-4">
                <Workflow size={40} />
            </div>
            <p className="text-gray-500 dark:text-gray-300 text-lg font-medium">
                No workflows found
            </p>
            <p className="text-sm text-purple-500 dark:text-purple-400 mt-1">
                Try adjusting your search or filter
            </p>
        </div>
    ) : (
        filtered.map((wf) => (
            <motion.div key={wf.id} variants={itemVariants}>
                <WorkflowCard
                    {...wf}
                    onEdit={() => {
                        setSelectedWorkflow(wf);
                        setIsEditOpen(true);
                    }}
                    onDuplicate={() => handleDuplicate(wf)}
                    onDelete={() => handleDelete(wf)}
                    onRun={() => handleRunWorkflow(wf.id)}
                    onPause={() => handlePauseWorkflow(wf.id)}
                    onActivate={() => handleActivateWorkflow(wf.id)}
                />
            </motion.div>
        ))
    )}
</motion.div>


            {isEditOpen && (
                <motion.div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >

                    <motion.div
                        className="bg-white dark:bg-[#111827] w-[520px] rounded-2xl shadow-xl p-8 relative"
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ duration: 0.3 }}
                    >

                        {/* Close Icon */}
                        <button
                            onClick={() => setIsEditOpen(false)}
                            className="absolute top-5 right-5 text-gray-500 dark:text-gray-300 hover:text-gray-600"
                        >
                            ✕
                        </button>

                        {/* Title */}
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Edit Workflow
                        </h2>

                        <p className="text-gray-500 text-sm mt-1 mb-6">
                            Update the workflow name and description.
                        </p>

                        {/* Workflow Name */}
                        <div className="mb-5">
                            <label className="text-sm font-medium text-black dark:text-gray-300">
                                Workflow Name
                            </label>
                            <input
                                type="text"
                                value={selectedWorkflow?.title || ""}
                                onChange={(e) =>
                                    setSelectedWorkflow({
                                        ...selectedWorkflow,
                                        title: e.target.value,
                                    })
                                }
                                className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#1F2937] text-gray-900 dark:text-white"
                            />
                        </div>


                        <div className="mb-8">
                            <label className="text-sm font-medium text-black dark:text-gray-300">
                                Description
                            </label>
                            <textarea
                                rows={4}
                                value={selectedWorkflow?.desc || ""}
                                onChange={(e) =>
                                    setSelectedWorkflow({
                                        ...selectedWorkflow,
                                        desc: e.target.value,
                                    })
                                }
                                className="w-full mt-2 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#1F2937] text-gray-900 dark:text-white"
                            />
                        </div>


                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setIsEditOpen(false)}
                                className="px-5 py-2.5 rounded-xl border border-gray-800 dark:border-gray-300 text-black dark:text-gray-300  transition"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleSave}
                                className="px-6 py-2.5 rounded-xl text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-md hover:opacity-90 transition"
                            >
                                Save Changes
                            </button>
                        </div>

                    </motion.div>
                </motion.div>
            )}

           {workflowToDelete && (
    <motion.div
        className="fixed inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
    >
        <motion.div
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-[520px] shadow-xl relative"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
        >
            {/* Close Icon */}
            <button
                onClick={cancelDelete}
                className="absolute top-5 right-5 text-gray-500 dark:text-gray-300 hover:text-gray-600 dark:hover:text-white"
            >
                ✕
            </button>

            <h2 className="text-xl font-semibold text-red-600 dark:text-red-500">
                Delete Workflow
            </h2>

            <p className="text-gray-600 dark:text-gray-200 mt-2 mb-6">
                This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
                <button
                    onClick={cancelDelete}
                    className="px-4 py-2 border border-gray-200 dark:border-gray-400 rounded-lg text-sm text-gray-700 dark:text-gray-200"
                >
                    Cancel
                </button>

                <button
                    onClick={confirmDelete}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
                >
                    Delete
                </button>
            </div>
        </motion.div>
    </motion.div>
)}
        </div>
    );
}

function StatCard({ title, value, icon, color, metaContent }) {

    const styles = {
        green: {
            box: "bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-md",
        },
        blue: {
            box: "bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md",
        },
        red: {
            box: "bg-gradient-to-br from-red-500 to-pink-500 text-white shadow-md",
        },
        purple: {
            box: "bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md",
        }
    };

    const metaColor = {
        Active: "text-green-500",
        Total: "text-green-500",
        Failed: "text-red-500",
        "Success Rate": "text-green-500"
    };

    return (
        <motion.div

            className="bg-white dark:bg-[#111827] p-6 rounded-2xl shadow-sm flex justify-between items-center"

            whileHover={{ y: -4, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
            transition={{ duration: 0.2 }}
        >
            <div>
                <p className="text-sm font-semibold text-purple-600 dark:text-purple-400">{title}</p>

                <h2 className="text-4xl font-bold mt-1 text-gray-900 dark:text-white">
                    {value}
                </h2>

                <p className={`text-sm mt-2 ${metaColor[title]}`}>
                    <span className="flex items-center gap-1">
                        {metaContent}
                    </span>
                </p>
            </div>

            <div className={`p-4 rounded-xl ${styles[color].box}`}>
                {icon}
            </div>
        </motion.div>
    );
}
function WorkflowCard({ title, status, success, desc, onEdit, onDuplicate, onDelete, onRun, onPause, onActivate }) {
    const statusStyles = {
        Active: "bg-green-100 text-green-600 border border-green-200",
        Failed: "bg-red-100 text-red-600 border border-red-200",
        Inactive: "bg-gray-200 text-gray-600 border-2 border-gray-200",
    };

    const dotColor = {
        Active: "bg-green-500",
        Failed: "bg-red-500",
        Inactive: "bg-gray-400",
    };

    const [openMenu, setOpenMenu] = useState(false);

    return (
        <motion.div
            className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm"
            whileHover={{ y: -4, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
            transition={{ duration: 0.2 }}
        >

            {/* Header */}
            <div className="flex justify-between items-start mb-3">
                <div className="flex flex-col gap-2 ">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-[18px] text-gray-900 dark:text-white">{title}</h3>

                        {/* Status badge with dot */}
                        <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${statusStyles[status]}`}>
                            <span className={`w-2 h-2 rounded-full ${dotColor[status]}`}></span>
                            {status}
                        </span>
                    </div>

                    <p className="text-sm text-gray-500 leading-snug ">
                        <span>{desc}</span>
                    </p>
                </div>

                <div className="relative">
                    <MoreVertical
                        size={18}
                        className="text-gray-500 dark:text-gray-300 cursor-pointer"
                        onClick={() => setOpenMenu(!openMenu)}
                    />

                    {openMenu && (
                        <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                            <button
                                onClick={onEdit}
                                className="flex items-center gap-2 w-full px-4 py-2  text-sm"
                            >
                                <SquarePen size={14} />
                                Edit
                            </button>

                            <button
                                onClick={onDuplicate}
                                className="flex items-center gap-2 w-full px-4 py-2  text-sm"
                            >
                                <Copy size={14} />
                                Duplicate
                            </button>
                            <hr />
                            <button
                                onClick={onDelete}
                                className="flex items-center gap-2 w-full px-4 py-2  text-red-600 text-sm"
                            >
                                <Trash2 size={14} />
                                Delete
                            </button>

                        </div>
                    )}
                </div>
            </div>

            {/* Stats */}
           <div className="grid grid-cols-3 gap-10 mb-4">

  <div className="bg-gray-50 dark:bg-[#1F2937] p-3 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
    <p className={`font-bold ${status === "Failed" ? "text-red-600" : "text-green-600"}`}>
      {success}
    </p>
    <p className="text-sm text-gray-500 dark:text-gray-300">
      Success Rate
    </p>
  </div>

  <div className="bg-gray-50 dark:bg-[#1F2937] p-3 rounded-xl text-center border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-300 text-sm">
    Executions
  </div>

  <div className="bg-gray-50 dark:bg-[#1F2937] p-3 rounded-xl text-center border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-300 text-sm">
    Trigger
  </div>

</div>

            {/* Actions */}
            <div className="flex gap-2">
                <button 
                    onClick={onRun}
                    className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition"
                >
                    <Play size={14} /> Run
                </button>

                {status === "Inactive" || status === "Failed" ? (
                    <button 
                        onClick={onActivate}
                        className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition"
                    >

                        <Play size={14} /> Activate
                    </button>
                ) : (
                    <button 
                        onClick={onPause}
                        className="flex items-center gap-1 px-3 py-1 border border-gray-300 dark:border-gray-600
hover:bg-gray-100 dark:hover:bg-[#1F2937]
text-gray-900 dark:text-white rounded-lg text-sm transition">
                        <Pause size={14} /> Pause
                    </button>
                )}

                <button onClick={onEdit} className="flex items-center gap-1 px-3 py-1 border border-gray-300 dark:border-gray-600
hover:bg-gray-100 dark:hover:bg-[#1F2937]
text-gray-900 dark:text-white rounded-lg text-sm transition">
                    <SquarePen size={14} strokeWidth={2} />
                    Edit
                </button>
            </div>
        </motion.div>

    );
}