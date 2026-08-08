import { useState, useEffect, useCallback } from "react";
import api from "../../utils/axiosConfig";
import {
  Users,
  Search,
  UserCog,
  Crown,
  Trash2,
  ChevronRight,
  UserPlus,
  Shield,
  Settings,
  Sparkles,
  Rocket,
  Check,
  UserCheck,
} from "lucide-react";
import toast from "../../components/Toast";


const COLOR_OPTIONS = ["blue", "purple", "pink", "orange", "green", "red"];

const COLOR_GRADIENTS = {
  blue:   "linear-gradient(to right, #3b82f6, #06b6d4)",
  purple: "linear-gradient(to right, #9333ea, #ec4899)",
  pink:   "linear-gradient(to right, #ec4899, #f97316)",
  orange: "linear-gradient(to right, #f97316, #ef4444)",
  green:  "linear-gradient(to right, #22c55e, #06b6d4)",
  red:    "linear-gradient(to right, #ef4444, #f97316)",
};

const getGradient = (teamColor, teamId) => {
  if (COLOR_GRADIENTS[teamColor]) return COLOR_GRADIENTS[teamColor];
  
  const fallbackKey = COLOR_OPTIONS[(teamId ?? 0) % COLOR_OPTIONS.length];
  return COLOR_GRADIENTS[fallbackKey];
};


const COLOR_CLASSES = [
  "bg-blue-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-orange-500",
  "bg-green-500",
  "bg-red-500",
];

const TEAM_ICONS = [
  <Shield size={18} />,
  <Settings size={18} />,
  <Sparkles size={18} />,
  <Rocket size={18} />,
];


export default function TeamManagement() {

  
  const [openModal, setOpenModal]                       = useState(false);
  const [searchTerm, setSearchTerm]                     = useState("");
  const [scale, setScale]                               = useState(1);

  
  const [teamList, setTeamList]                         = useState([]);
  const [loadingTeams, setLoadingTeams]                 = useState(false);

  
  const [teamName, setTeamName]                         = useState("");
  const [description, setDescription]                   = useState("");
  const [project, setProject]                           = useState("");
  const [selectedColor, setSelectedColor]               = useState(0);
  const [errors, setErrors]                             = useState({});
  const [creating, setCreating]                         = useState(false);
  const [createMemberIds, setCreateMemberIds]           = useState([]);
  const [createMemberSearch, setCreateMemberSearch]     = useState("");

  
  const [projects, setProjects]                         = useState([]);

  
  const [onlineCount, setOnlineCount]                   = useState(0);

  
  const [deleteTarget, setDeleteTarget]                 = useState(null);
  const [openDeleteModal, setOpenDeleteModal]           = useState(false);
  const [deleting, setDeleting]                         = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess]       = useState(false);

  
  const [members, setMembers]                           = useState([]);
  const [openMembersModal, setOpenMembersModal]         = useState(false);
  const [activeTeam, setActiveTeam]                     = useState(null);
  const [loadingMembers, setLoadingMembers]             = useState(false);
  const [savingMembers, setSavingMembers]               = useState(false);
  const [selectedMemberIds, setSelectedMemberIds]       = useState([]);
  const [allUsers, setAllUsers]                         = useState([]);

  
  const [openLeaderModal, setOpenLeaderModal]           = useState(false);
  const [selectedLeaderMemberId, setSelectedLeaderMemberId] = useState(null);
  const [assigningLeader, setAssigningLeader]           = useState(false);

  
  const [openViewMembersModal, setOpenViewMembersModal] = useState(false);
  const [viewMembersList, setViewMembersList]           = useState([]);
  const [loadingViewMembers, setLoadingViewMembers]     = useState(false);
  const [viewMembersTeam, setViewMembersTeam]           = useState(null);

  
  const [openAssignModal, setOpenAssignModal]           = useState(false);
  const [assignProjectId, setAssignProjectId]           = useState("");
  const [assigningProject, setAssigningProject]         = useState(false);

  
  useEffect(() => {
    const updateScale = () => {
      const screenH = window.innerHeight;
      const modalH  = 900;
      setScale(Math.min(1, screenH / modalH - 0.05));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  
  const fetchTeams = useCallback(async () => {
    setLoadingTeams(true);
    try {
      const response = await api.get("/teams");
      setTeamList(response.data);
    } catch (error) {
      console.error("Fetch Teams Error:", error);
      toast.error("Error", "Unable to load teams.");
    } finally {
      setLoadingTeams(false);
    }
  }, []);

  
  const fetchProjects = useCallback(async () => {
    try {
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch (error) {
      console.error("Fetch Projects Error:", error);
    }
  }, []);

  
  const fetchAllUsers = useCallback(async () => {
    try {
      const response = await api.get("/users");
      setAllUsers(response.data);
    } catch (error) {
      console.error("Fetch Users Error:", error);
    }
  }, []);


  const fetchOnlineCount = useCallback(async (teams) => {
    if (!teams || teams.length === 0) {
      setOnlineCount(0);
      return;
    }
    try {
      const results = await Promise.all(
        teams.map((t) => api.get(`/teams/${t.team_id}/online-count`))
      );
      const total = results.reduce(
        (acc, r) => acc + (r.data?.online_members ?? 0),
        0
      );
      setOnlineCount(total);
    } catch (error) {
      console.error("Fetch Online Count Error:", error);
    }
  }, []);

  
  useEffect(() => {
    fetchTeams();
    fetchProjects();
    fetchAllUsers();
  }, [fetchTeams, fetchProjects, fetchAllUsers]);

  // Re-fetch online count whenever teamList changes
  useEffect(() => {
    fetchOnlineCount(teamList);
  }, [teamList, fetchOnlineCount]);

  
  const totalTeams   = teamList.length;
  const totalMembers = teamList.reduce((acc, t) => acc + (t.members_count ?? 0), 0);
  const totalTickets = 0;

  const filteredTeams = teamList.filter(
    (team) =>
      team.team_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.project?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  
  const handleCreateTeam = async () => {
    const newErrors = {};
    if (!teamName.trim()) newErrors.teamName = "Team name is required";
    if (!project)         newErrors.project  = "Project is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setCreating(true);
    try {
      await api.post("/teams", {
        team_name:   teamName.trim(),
        project:     project,
        description: description.trim(),
        team_color:  COLOR_OPTIONS[selectedColor],
        member_ids:  createMemberIds,
      });
      toast.success("Team Created", "The team has been created successfully.");
      await fetchTeams();
      setOpenModal(false);
      setTeamName("");
      setDescription("");
      setProject("");
      setSelectedColor(0);
      setCreateMemberIds([]);
      setCreateMemberSearch("");
      setErrors({});
    } catch (error) {
      console.error("Create Team Error:", error);
      toast.error(
        "Team Creation Failed",
        error.response?.data?.detail || "Something went wrong."
      );
    } finally {
      setCreating(false);
    }
  };

  
  const openDeleteFor = (team, index) => {
    setDeleteTarget({ team, index });
    setOpenDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      // await api.delete(`/teams/${deleteTarget.team.team_id}`);
      setTeamList((prev) => prev.filter((_, idx) => idx !== deleteTarget.index));
      toast.success("Team Deleted", "The team has been removed.");
      setOpenDeleteModal(false);
      setDeleteTarget(null);
      setShowDeleteSuccess(true);
      setTimeout(() => setShowDeleteSuccess(false), 2000);
    } catch (error) {
      console.error("Delete Team Error:", error);
      toast.error("Delete Failed", error.response?.data?.detail || "Something went wrong.");
    } finally {
      setDeleting(false);
    }
  };

  
  const loadMembers = async (team) => {
    setActiveTeam(team);
    setLoadingMembers(true);
    setOpenMembersModal(true);
    try {
      const response = await api.get(`/teams/${team.team_id}/members`);
      setMembers(response.data);
      setSelectedMemberIds(response.data.map((m) => m.user_id));
    } catch (err) {
      console.error("Load Members Error:", err);
      toast.error("Error", "Unable to load team members.");
      setOpenMembersModal(false);
    } finally {
      setLoadingMembers(false);
    }
  };


  const addMemberToTeam = async (userId) => {
    try {
      await api.post("/team-members", {
        team_id:      activeTeam.team_id,
        user_id:      userId,
        is_team_lead: false,
      });
    } catch (error) {
      if (error.response?.status === 400) return; // already a member
      throw error;
    }
  };

  const removeMemberFromTeam = async (teamMemberId) => {
    await api.delete(`/team-members/${teamMemberId}`);
  };

  
  const handleSaveMembers = async () => {
    setSavingMembers(true);
    try {
      const currentIds = members.map((m) => m.user_id);
      const toAdd      = selectedMemberIds.filter((id) => !currentIds.includes(id));
      const toRemove   = members.filter((m) => !selectedMemberIds.includes(m.user_id));

      await Promise.all([
        ...toAdd.map((uid) => addMemberToTeam(uid)),
        ...toRemove.map((m) => removeMemberFromTeam(m.team_member_id)),
      ]);

      toast.success("Members Updated", "Team members have been saved successfully.");
      await fetchTeams();
      setOpenMembersModal(false);
    } catch (error) {
      console.error("Save Members Error:", error);
      toast.error(
        "Update Failed",
        error.response?.data?.detail || "Could not update members."
      );
    } finally {
      setSavingMembers(false);
    }
  };

 
  const toggleMember = (userId, isCurrentLead) => {
    if (isCurrentLead && selectedMemberIds.includes(userId)) return;
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const openViewMembersFor = async (team) => {
    setViewMembersTeam(team);
    setLoadingViewMembers(true);
    setOpenViewMembersModal(true);
    try {
      const response = await api.get(`/teams/${team.team_id}/members`);
      setViewMembersList(response.data);
    } catch (error) {
      console.error("View Members Error:", error);
      toast.error("Error", "Unable to load team members.");
      setOpenViewMembersModal(false);
    } finally {
      setLoadingViewMembers(false);
    }
  };

  
  const openLeaderFor = async (team) => {
    setActiveTeam(team);
    setSelectedLeaderMemberId(null);
    setOpenLeaderModal(true);
    try {
      const response = await api.get(`/teams/${team.team_id}/members`);
      setMembers(response.data);
      const lead = response.data.find((m) => m.is_team_lead);
      if (lead) setSelectedLeaderMemberId(lead.team_member_id);
    } catch (error) {
      console.error("Open Leader Modal Error:", error);
      toast.error("Error", "Unable to load team members.");
      setOpenLeaderModal(false);
    }
  };

  
const handleAssignLeader = async () => {
  if (!selectedLeaderMemberId) {
    toast.info("Select Leader", "Please select a member to assign as leader.");
    return;
  }

  if (!activeTeam) {
    toast.error("Error", "No team selected.");
    return;
  }

  setAssigningLeader(true);

  try {
    const selectedMember = members.find(
      (m) => m.team_member_id === selectedLeaderMemberId
    );

    if (!selectedMember) {
      toast.error("Error", "Selected member not found.");
      return;
    }

    await api.put(`/teams/${activeTeam.team_id}/set-lead`, {
      user_id: selectedMember.user_id,
    });

    toast.success("Leader Assigned", "Team leader has been updated.");

    // Refresh members
    const response = await api.get(`/teams/${activeTeam.team_id}/members`);
    setMembers(response.data);

    // Refresh teams so leader name updates on the cards
    await fetchTeams();

    setOpenLeaderModal(false);
  } catch (error) {
    console.error("Assign Leader Error:", error);

    toast.error(
      "Assignment Failed",
      error.response?.data?.detail || "Could not assign leader."
    );
  } finally {
    setAssigningLeader(false);
  }
};
  
  const handleAssignToProject = async () => {
    if (!assignProjectId) {
      toast.info("Select Project", "Please select a project first.");
      return;
    }
    if (!activeTeam) return;
    setAssigningProject(true);
    try {
      await api.post("/project-teams", {
        project_id: parseInt(assignProjectId, 10),
        team_id:    activeTeam.team_id,
      });
      toast.success("Assigned", "Team has been assigned to the project.");
      await fetchTeams();
      setOpenAssignModal(false);
      setAssignProjectId("");
    } catch (error) {
      console.error("Assign to Project Error:", error);
      toast.error(
        "Assignment Failed",
        error.response?.data?.detail || "Could not assign team to project."
      );
    } finally {
      setAssigningProject(false);
    }
  };

  
  const getCurrentLead = () => members.find((m) => m.is_team_lead) ?? null;

  
  return (
    <div className="w-full min-h-screen bg-[#f6f7fb] dark:bg-[#0F172A] flex justify-center transition-all duration-700 animate-[fadeIn_.6s_ease]">

      {/* MAIN WRAPPER */}
      <div className="w-full max-w-[1440px] 2xl:max-w-full mx-auto px-0 py-0 space-y-8">

        {/* ═══════════════════════ HEADER ═══════════════════════ */}
        <div className="flex items-center justify-between h-[68px] animate-[fadeUp_.6s_ease]">

          {/* LEFT — icon + title + subtitle */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <div className="w-[40px] h-[40px] flex items-center justify-center rounded-lg">
                <Users className="text-blue-600" size={30} />
              </div>
              <h1 className="text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-bold leading-[40px] tracking-[0px] text-gray-900 dark:text-white transition-colors">
                Team Management
              </h1>
            </div>
            <p className="text-[13px] text-gray-500 dark:text-gray-400 leading-[20px] mt-1 max-w-[420px]">
              Create teams, assign leaders, and manage member workloads
            </p>
          </div>

          {/* RIGHT — create button */}
          <button
            onClick={() => setOpenModal(true)}
            className="w-[156px] h-[40px] rounded-[14px] bg-blue-500 text-white shadow-[0_10px_25px_rgba(59,130,246,0.45)] hover:shadow-[0_12px_30px_rgba(59,130,246,0.55)] hover:-translate-y-1 hover:scale-[1.03] active:scale-95 transition-all duration-300 text-sm font-medium"
          >
            + Create Team
          </button>
        </div>

        {/* ═══════════════════════ STAT CARDS ═══════════════════════ */}
        <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-4 gap-4 md:gap-5 2xl:gap-6">
          {[
            { label: "Total Teams",    value: totalTeams,   color: "text-purple-500" },
            { label: "Team Members",   value: totalMembers, color: "text-blue-500"   },
            { label: "Online Now",     value: onlineCount,  color: "text-green-500"  },
            { label: "Active Tickets", value: totalTickets, color: "text-orange-500" },
          ].map((item, i) => (
            <div
              key={i}
              style={{ animationDelay: `${i * 120}ms` }}
              className="h-[98px] bg-white dark:bg-[#111827] border border-gray-200 dark:border-[#1E293B] rounded-[16px] px-[21px] py-[21px] shadow-sm flex flex-col items-center justify-center text-center transition-all duration-500 hover:-translate-y-2 hover:scale-[1.03] hover:shadow-2xl animate-[fadeIn_.7s_ease]"
            >
              <p className={`text-xl md:text-2xl 2xl:text-3xl font-semibold ${item.color} transition-all duration-500 group-hover:scale-110`}>
                {item.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        {/* ═══════════════════════ SEARCH ═══════════════════════ */}
        <div className="max-w-[420px]">
          <div className="flex items-center gap-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-[#1E293B] rounded-xl px-3 h-[42px] shadow-sm">
            <Search size={16} className="text-purple-400" />
            <input
              type="text"
              placeholder="Search teams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-sm outline-none bg-transparent text-gray-900 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>
        </div>

        {/* ═══════════════════════ TEAM GRID ═══════════════════════ */}
        <div className="w-full">
          {loadingTeams ? (
            /* LOADING STATE */
            <div className="flex flex-col items-center justify-center gap-3 text-center h-[300px]">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading teams...</p>
            </div>
          ) : teamList.length === 0 ? (
            /* EMPTY STATE */
            <div className="flex flex-col items-center justify-center gap-3 text-center h-[300px]">
              <div className="w-[48px] h-[48px] flex items-center justify-center rounded-full bg-gray-100 dark:bg-[#111827]">
                <UserCog className="text-gray-400" size={35} />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No team were created yet
              </p>
            </div>
          ) : (
            /* TEAM CARDS GRID */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredTeams.map((team, i) => (
                <div
                  key={team.team_id ?? i}
                  style={{ animationDelay: `${i * 150}ms` }}
                  className="group w-full min-h-[300px] rounded-[16px] border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] overflow-hidden shadow-sm transition-all duration-500 ease-out hover:-translate-y-3 hover:scale-[1.015] hover:shadow-[0_25px_50px_rgba(0,0,0,0.12)] hover:border-blue-200 dark:hover:border-blue-500/40 animate-[fadeIn_.7s_ease]"
                >
                  {/* ── CARD HEADER GRADIENT ── */}
                  <div
                    className="h-[90px] p-4 text-white flex flex-col justify-between"
                    style={{ background: getGradient(team.team_color, team.team_id) }}
                  >
                    <div className="flex justify-between items-center">
                      {/* Title + icon */}
                      <div className="flex items-center gap-2">
                        {TEAM_ICONS[i % TEAM_ICONS.length]}
                        <h3 className="font-semibold text-[16px]">{team.team_name}</h3>
                      </div>

                      {/* Delete button */}
                      <div
                        onClick={() => openDeleteFor(team, i)}
                        className="w-[26px] h-[26px] flex items-center justify-center rounded-[10px] bg-white/10 backdrop-blur-sm transition-all duration-300 ease-out hover:bg-red-500 hover:shadow-[0_8px_20px_rgba(239,68,68,0.45)] hover:scale-125 hover:rotate-6 active:scale-95 cursor-pointer"
                      >
                        <Trash2
                          size={14}
                          className="text-white transition-all duration-300 group-hover:rotate-12"
                        />
                      </div>
                    </div>

                    <p className="text-xs opacity-90">
                      {team.members_count ?? 0} members · {0} active tickets
                    </p>
                  </div>

                  {/* ── CARD BODY ── */}
                  <div className="p-4 space-y-3 transition-all duration-500">

                    {/* Description */}
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {team.description}
                    </p>

                    {/* Project badge */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Project:
                      </span>
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        {team.project}
                      </span>
                    </div>

                    {/* Leader row */}
                    <div className="flex items-center gap-3 border border-yellow-300 dark:border-[#1E293B] bg-yellow-50 dark:bg-[#172033] rounded-xl px-4 py-3 transition-all duration-500 hover:scale-[1.02] hover:shadow-lg">
                      <Crown size={18} className="text-orange-500" />
                      <div className="w-10 h-10 rounded-full border-2 border-white dark:border-[#334155] bg-gray-200 dark:bg-[#334155] flex items-center justify-center">
                        <Crown size={14} className="text-orange-400" />
                      </div>
                      <div className="flex flex-col">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white">
                          {team.team_lead_name ?? "No Leader Assigned"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Team Leader
                        </p>
                      </div>
                    </div>

                    {/* Members avatars + View Members */}
                    <div className="flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {Array.from({ length: Math.min(team.members_count ?? 0, 5) }).map((_, idx) => (
                          <div
                            key={idx}
                            className="w-6 h-6 rounded-full border border-white dark:border-[#1E293B] bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-[9px] font-bold transition-all duration-300 hover:scale-125 hover:-translate-y-1 hover:z-20"
                          >
                            {idx + 1}
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => openViewMembersFor(team)}
                        className="flex items-center gap-1 text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline"
                      >
                        <span>View Members</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => openLeaderFor(team)}
                        className="flex-1 flex items-center justify-center gap-2 text-xs rounded-lg py-2 border border-purple-200 dark:border-purple-900 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-[#172033] transition-all duration-300 hover:bg-purple-100 hover:scale-[1.03] hover:-translate-y-1 hover:shadow-lg"
                      >
                        <Crown size={14} />
                        Assign Leader
                      </button>

                      <button
                        onClick={() => loadMembers(team)}
                        className="flex-1 flex items-center justify-center gap-2 text-xs rounded-lg py-2 border border-blue-200 dark:border-blue-900 text-blue-600 bg-blue-50 dark:bg-[#172033] transition-all duration-300 hover:bg-blue-100 hover:scale-[1.03] hover:-translate-y-1 hover:shadow-lg"
                      >
                        <UserPlus size={14} />
                        Add Members
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ══════════════════ CREATE TEAM MODAL ══════════════════ */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div
            className="w-[600px] 2xl:w-[700px] bg-white dark:bg-[#111827] rounded-[16px] border border-gray-200 dark:border-[#1E293B] shadow-xl px-5 py-6 space-y-5"
            style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Users className="text-purple-600 dark:text-purple-400" size={18} />
                </div>
                <h2 className="text-[18px] font-semibold text-gray-900 dark:text-white">
                  Create New Team
                </h2>
              </div>
              <button
                onClick={() => setOpenModal(false)}
                className="text-gray-900 dark:text-gray-300 hover:text-gray-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4">

              {/* Project */}
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Project *</label>
                <select
                  value={project}
                  onChange={(e) => {
                    setProject(e.target.value);
                    setErrors({ ...errors, project: "" });
                  }}
                  className={`mt-1 w-full h-[42px] px-3 rounded-xl border ${
                    errors.project ? "border-red-500" : "border-gray-200 dark:border-[#1E293B]"
                  } bg-gray-50 dark:bg-[#172033] text-sm text-gray-900 dark:text-white outline-none`}
                >
                  <option value="">Select Project</option>
                  {projects.length > 0 ? (
                    projects.map((item) => (
                      <option key={item.id ?? item} value={item.name ?? item}>
                        {item.name ?? item}
                      </option>
                    ))
                  ) : (
                    ["Ticket Management", "Inventory System", "CRM System", "Employee Portal", "E-Commerce"].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))
                  )}
                </select>
                {errors.project && (
                  <p className="text-xs text-red-500 mt-1">{errors.project}</p>
                )}
              </div>

              {/* Team Name */}
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Team Name *</label>
                <input
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    setErrors({ ...errors, teamName: "" });
                  }}
                  placeholder="e.g. Support Alpha"
                  className={`mt-1 w-full h-[42px] px-3 rounded-xl border ${
                    errors.teamName ? "border-red-500" : "border-gray-200 dark:border-[#1E293B]"
                  } bg-gray-50 dark:bg-[#172033] text-sm text-gray-900 dark:text-white outline-none`}
                />
                {errors.teamName && (
                  <p className="text-xs text-red-500 mt-1">{errors.teamName}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this team handle?"
                  className="mt-1 w-full h-[42px] px-3 rounded-xl border border-gray-200 dark:border-[#1E293B] bg-gray-50 dark:bg-[#172033] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 outline-none"
                />
              </div>

              {/* Team Color */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Team Color</label>
                <div className="flex gap-3 mt-2">
                  {COLOR_CLASSES.map((c, i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedColor(i)}
                      className={`w-8 h-8 rounded-full cursor-pointer transition-all duration-200 ${c} ${
                        selectedColor === i
                          ? "ring-4 ring-offset-2 dark:ring-offset-[#111827] ring-blue-400 scale-110"
                          : "hover:scale-105"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Team Members */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Team Members <span className="text-xs text-gray-500 font-normal ml-2">({createMemberIds.length} selected)</span>
                </label>
                <div className="mt-2 flex items-center gap-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-[#1E293B] rounded-xl px-3 h-[38px] shadow-sm">
                  <Search size={14} className="text-purple-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={createMemberSearch}
                    onChange={(e) => setCreateMemberSearch(e.target.value)}
                    className="w-full text-xs outline-none bg-transparent text-gray-900 dark:text-gray-200 placeholder:text-gray-400"
                  />
                </div>
                <div className="mt-3 space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {allUsers
                    .filter((user) => 
                      (user.full_name ?? user.name ?? "").toLowerCase().includes(createMemberSearch.toLowerCase()) || 
                      (user.email ?? "").toLowerCase().includes(createMemberSearch.toLowerCase())
                    )
                    .map((user, i) => {
                      const userId = user.id ?? user.user_id;
                      const isSelected = createMemberIds.includes(userId);
                      return (
                        <div
                          key={userId ?? i}
                          onClick={() => {
                            setCreateMemberIds((prev) =>
                              prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
                            );
                          }}
                          className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition ${
                            isSelected
                              ? "border-blue-500 bg-blue-50 dark:bg-[#1A2942]"
                              : "border-gray-200 dark:border-[#1E293B] bg-gray-50 dark:bg-[#172033]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold">
                              {(user.full_name ?? user.name ?? "?")[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-medium text-gray-900 dark:text-white">
                                {user.full_name ?? user.name}
                              </p>
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                {user.department ?? user.role ?? ""} {user.email ? `· ${user.email}` : ""}
                              </p>
                            </div>
                          </div>
                          {isSelected && (
                            <div className="w-5 h-5 bg-blue-500 text-white flex items-center justify-center rounded-full">
                              <Check size={12} strokeWidth={3} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Leader note */}
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">
                  Team Leader (optional — assign after creation)
                </label>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  You can assign a leader from the team card after creating the team.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-between gap-3 pt-4 border-t border-gray-200 dark:border-[#1E293B]">
              <button
                onClick={() => setOpenModal(false)}
                className="flex-1 h-[42px] rounded-xl border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#172033] text-sm text-gray-600 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTeam}
                disabled={creating}
                className="flex-1 h-[42px] rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium shadow-[0_10px_25px_rgba(59,130,246,0.45)] hover:shadow-[0_12px_30px_rgba(59,130,246,0.55)] hover:-translate-y-[1px] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {creating ? "Creating..." : "+ Create Team"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════ DELETE MODAL ══════════════════ */}
      {openDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-[500px] bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-6">

            {/* Header */}
            <div className="flex justify-between items-start">
              <h2 className="text-red-500 dark:text-red-400 text-xl font-semibold">
                Do you need to delete this Team?
              </h2>
              <button
                onClick={() => setOpenDeleteModal(false)}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Subtext */}
            <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
              This action will delete which you created
            </p>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setOpenDeleteModal(false)}
                className="px-5 py-2 rounded-lg border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#172033] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1E293B]"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-5 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════ DELETE SUCCESS BADGE ══════════════════ */}
      {showDeleteSuccess && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-3 bg-white dark:bg-[#111827] border border-gray-200 dark:border-[#1E293B] shadow-[0_20px_40px_rgba(0,0,0,0.12)] rounded-xl px-5 py-3 min-w-[280px] animate-[popup_.4s_cubic-bezier(0.16,1,0.3,1)] transition-all duration-300 hover:scale-[1.02]">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 font-bold">
              ✓
            </div>
            <p className="text-sm font-medium text-gray-800 dark:text-white">
              Team deleted successfully
            </p>
          </div>
        </div>
      )}

      {/* ══════════════════ MANAGE MEMBERS MODAL ══════════════════ */}
      {openMembersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm overflow-hidden">
          <div className="w-[520px] bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-4 space-y-3">

            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                  <UserPlus className="text-blue-600" size={18} />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white">
                    Manage Members
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {activeTeam?.team_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpenMembersModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            {/* Info */}
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Toggle members on or off. The team leader is always included and cannot be removed here.
            </div>

            {loadingMembers ? (
              <div className="flex items-center justify-center h-[120px]">
                <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <>
                {/* Count bar */}
                <div className="flex justify-between items-center bg-blue-50 dark:bg-[#1A2942] border border-blue-200 dark:border-[#1E293B] px-4 py-2 rounded-xl text-sm">
                  <span>{selectedMemberIds.length} members selected</span>
                  <div className="flex gap-3 text-blue-600 dark:text-blue-400 cursor-pointer text-xs">
                    <span
                      onClick={() =>
                        setSelectedMemberIds(allUsers.map((u) => u.id ?? u.user_id))
                      }
                    >
                      All
                    </span>
                    <span
                      onClick={() => {
                        const lead = members.find((m) => m.is_team_lead);
                        setSelectedMemberIds(lead ? [lead.user_id] : []);
                      }}
                    >
                      None
                    </span>
                  </div>
                </div>

                {/* Users list */}
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                  {allUsers.map((user, i) => {
                    const userId       = user.id ?? user.user_id;
                    const isSelected   = selectedMemberIds.includes(userId);
                    const memberRecord = members.find((m) => m.user_id === userId);
                    const isLead       = memberRecord?.is_team_lead ?? false;

                    return (
                      <div
                        key={userId ?? i}
                        onClick={() => toggleMember(userId, isLead)}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                          isSelected
                            ? "border-blue-500 bg-blue-50 dark:bg-[#1A2942]"
                            : "border-gray-200 dark:border-[#1E293B] bg-gray-50 dark:bg-[#172033]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                            {(user.full_name ?? user.name ?? "?")[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-[13px] font-medium text-gray-900 dark:text-white">
                                {user.full_name ?? user.name}
                              </p>
                              {isLead && (
                                <span className="flex items-center gap-1 text-[10px] px-2 py-[2px] rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 font-medium">
                                  <Crown size={10} />
                                  Leader
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              {user.department ?? user.role ?? ""}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-6 h-6 bg-blue-500 text-white flex items-center justify-center rounded-full">
                            <Check size={14} strokeWidth={3} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Footer */}
            <div className="flex gap-3 pt-3">
              <button
                onClick={() => setOpenMembersModal(false)}
                className="flex-1 h-[42px] rounded-xl border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#172033] text-gray-600 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveMembers}
                disabled={savingMembers || loadingMembers}
                className="flex-1 h-[42px] rounded-xl bg-blue-500 text-white shadow-[0_10px_25px_rgba(59,130,246,0.45)] hover:shadow-[0_12px_30px_rgba(59,130,246,0.55)] hover:-translate-y-[1px] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-2">
                  <UserCheck size={16} />
                  {savingMembers ? "Saving..." : "Save Members"}
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════ ASSIGN LEADER MODAL ══════════════════ */}
      {openLeaderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[460px] bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-4 space-y-3">

            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                  <Crown className="text-orange-500" size={16} />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white">
                    Assign Team Leader
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {activeTeam?.team_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpenLeaderModal(false)}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Info */}
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Select a member to become the new team leader. The previous leader remains a member.
            </p>

            {/* Current leader badge */}
            {(() => {
              const lead = getCurrentLead();
              return lead ? (
                <div className="border border-orange-300 dark:border-orange-900 bg-orange-50 dark:bg-orange-900/20 rounded-lg p-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-xs font-bold">
                      {(lead.full_name ?? "?")[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[10px] text-orange-600 dark:text-orange-400 font-medium">
                        CURRENT LEADER
                      </p>
                      <p className="text-[13px] font-medium text-gray-500 dark:text-gray-400">
                        {lead.full_name}
                      </p>
                    </div>
                  </div>
                  <Crown size={14} className="text-orange-500" />
                </div>
              ) : null;
            })()}

            {/* Select new leader */}
            <div className="space-y-2">
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                SELECT NEW LEADER
              </p>

              {members.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">
                  No members in this team yet.
                </p>
              ) : (
                members.map((member) => {
                  const isSelected = selectedLeaderMemberId === member.team_member_id;
                  return (
                    <div
                      key={member.team_member_id}
                      onClick={() => setSelectedLeaderMemberId(member.team_member_id)}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                        isSelected
                          ? "border-orange-500 dark:border-orange-400 bg-orange-50 dark:bg-orange-900/20"
                          : "border-gray-200 dark:border-[#1E293B] bg-gray-50 dark:bg-[#172033]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                          {(member.full_name ?? "?")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-gray-800 dark:text-white">
                            {member.full_name}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            {member.department ?? member.role ?? ""}
                          </p>
                        </div>
                      </div>
                      {isSelected ? (
                        <Crown size={14} className="text-orange-500" />
                      ) : (
                        <div className="w-4 h-4 border rounded-full" />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setOpenLeaderModal(false)}
                className="flex-1 h-[36px] rounded-lg border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#172033] text-gray-700 dark:text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignLeader}
                disabled={assigningLeader || !selectedLeaderMemberId}
                className="flex-1 h-[36px] rounded-lg bg-gradient-to-r from-orange-400 to-orange-600 text-white text-[13px] font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Crown size={14} />
                {assigningLeader ? "Assigning..." : "Assign Leader"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════ VIEW MEMBERS MODAL ══════════════════ */}
      {openViewMembersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[480px] bg-white dark:bg-[#111827] rounded-2xl shadow-xl p-4 space-y-3">

            {/* Header */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-900/30">
                  <Users className="text-purple-600" size={18} />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-gray-900 dark:text-white">
                    Team Members
                  </h2>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {viewMembersTeam?.team_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpenViewMembersModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg"
              >
                ✕
              </button>
            </div>

            {/* Count bar */}
            {!loadingViewMembers && (
              <div className="flex items-center bg-purple-50 dark:bg-[#1A2942] border border-purple-200 dark:border-[#1E293B] px-4 py-2 rounded-xl text-sm text-purple-700 dark:text-purple-300">
                <Users size={14} className="mr-2" />
                {viewMembersList.length} member{viewMembersList.length !== 1 ? "s" : ""} in this team
              </div>
            )}

            {/* Member list */}
            {loadingViewMembers ? (
              <div className="flex items-center justify-center h-[120px]">
                <div className="w-6 h-6 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : viewMembersList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 dark:bg-[#172033] mb-2">
                  <UserCog className="text-gray-400" size={24} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">No members in this team yet.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {viewMembersList.map((member, i) => (
                  <div
                    key={member.team_member_id ?? i}
                    className="flex items-center justify-between p-3 rounded-xl border border-gray-200 dark:border-[#1E293B] bg-gray-50 dark:bg-[#172033]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                        {(member.full_name ?? "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-medium text-gray-900 dark:text-white">
                            {member.full_name}
                          </p>
                          {member.is_team_lead && (
                            <span className="flex items-center gap-1 text-[10px] px-2 py-[2px] rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 font-medium">
                              <Crown size={10} />
                              Leader
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          {member.department ?? member.role ?? ""}
                          {member.email ? ` · ${member.email}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${member.is_team_lead ? "bg-orange-400" : "bg-blue-400"}`} />
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setOpenViewMembersModal(false)}
                className="flex-1 h-[42px] rounded-xl border border-gray-200 dark:border-[#1E293B] bg-white dark:bg-[#172033] text-gray-600 dark:text-gray-300 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}