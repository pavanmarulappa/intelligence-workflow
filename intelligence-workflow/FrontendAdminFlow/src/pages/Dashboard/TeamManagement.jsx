import {
  Users,
  Search,
  UserCog,
  Crown,
  Trash2,
  ChevronRight,
  UserPlus, Shield, Settings, Sparkles, Rocket, Check, UserCheck
} from "lucide-react";

import { useState, useEffect, useRef } from "react";
import toast from "../../components/toast";

import sarah from "../../assets/dashboard/sarah.jpg";
import michael from "../../assets/dashboard/michael.jpg";
import emily from "../../assets/dashboard/emily.jpg";
import james from "../../assets/dashboard/james.jpg";
import alex from "../../assets/dashboard/alex.jpg";

const users = [
  { name: "Sarah Johnson", role: "Senior Designer · Designer", img: sarah },
  { name: "Michael Chen", role: "Finance · Finance Head", img: michael },
  { name: "Emily Rodriguez", role: "Customer support · Support", img: emily },
  { name: "James Wilson", role: "DevOps Engineer · Infrastructure", img: james },
  { name: "Alex Turner", role: "UI/UX Designer · Design", img: alex },
];

export default function TeamManagement({ teams = [] }) {
  const isEmpty = teams.length === 0;

  const [openModal, setOpenModal] = useState(false);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedLeader, setSelectedLeader] = useState(0);
  const [selectedMembers, setSelectedMembers] = useState(["Sarah", "Michael"]);
  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({});
  
  const toastShownRef = useRef(false);
  const deleteToastShownRef = useRef(false);

  const [teamList, setTeamList] = useState([
    {
      name: "Support Alpha",
      leader: users[2],
      color: 0,
      members: ["Emily", "James"],
      tickets: 14,
      description: "Front-line customer support handling billing, accounts, and general inquiries",
    },
    {
      name: "Engineering Core",
      leader: users[0],
      color: 1,
      members: ["Sarah", "Alex"],
      tickets: 22,
      description: "Technical issues, bugs, performance problems, and API integrations",
    },
    {
      name: "Product & Design",
      leader: users[1],
      color: 2,
      members: ["Michael", "Emily"],
      tickets: 8,
      description: "Feature requests, UX issues, product feedback, and design improvements",
    },
    {
      name: "DevOps & Infra",
      leader: users[3],
      color: 3,
      members: ["James", "Alex"],
      tickets: 11,
      description: "Deployment, monitoring, security, SSO, and infrastructure-related tickets",
    },
  ]);

  const totalTeams = teamList.length;
  const totalMembers = teamList.reduce((acc, team) => acc + team.members.length, 0);
  const totalTickets = teamList.reduce((acc, team) => acc + team.tickets, 0);

  const handleCreateTeam = () => {
    let newErrors = {};

    if (!teamName.trim()) newErrors.teamName = "Team name is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Validation Error", "Please fill in all required fields");
      return;
    }

    const newTeam = {
      name: teamName,
      leader: users[selectedLeader],
      color: selectedColor,
      members: selectedMembers,
      tickets: Math.floor(Math.random() * 20) + 1,
      description: description || "No description provided",
    };

    setTeamList((prev) => [...prev, newTeam]);
    toast.success("Team Created", `"${teamName}" team has been created successfully`);
    
    setOpenModal(false);
    setTeamName("");
    setDescription("");
  };

  const [deleteIndex, setDeleteIndex] = useState(null);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  const handleDeleteConfirm = () => {
    const deletedTeamName = teamList[deleteIndex]?.name;
    setTeamList(prev => prev.filter((_, idx) => idx !== deleteIndex));
    setOpenDeleteModal(false);
    setDeleteIndex(null);
    
    toast.success("Team Deleted", `"${deletedTeamName}" team has been deleted`);
    
    setShowDeleteSuccess(true);
    setTimeout(() => {
      setShowDeleteSuccess(false);
    }, 2000);
  };

  const [openMembersModal, setOpenMembersModal] = useState(false);
  const [activeTeamIndex, setActiveTeamIndex] = useState(null);
  const [tempMembers, setTempMembers] = useState([]);

  const handleSaveMembers = () => {
    const teamName = teamList[activeTeamIndex]?.name;
    setTeamList(prev =>
      prev.map((team, idx) =>
        idx === activeTeamIndex
          ? {
              ...team,
              members: tempMembers,
              leader: users.find(u => u.name.split(" ")[0] === tempMembers[0]) || team.leader,
            }
          : team
      )
    );
    
    toast.success("Members Updated", `Team members for "${teamName}" have been updated`);
    setOpenMembersModal(false);
  };

  const [openLeaderModal, setOpenLeaderModal] = useState(false);
  const [selectedNewLeader, setSelectedNewLeader] = useState(null);

  const handleAssignLeader = () => {
    const teamName = teamList[activeTeamIndex]?.name;
    const newLeader = users.find(u => u.name.split(" ")[0] === selectedNewLeader);
    
    setTeamList(prev =>
      prev.map((team, idx) =>
        idx === activeTeamIndex
          ? { ...team, leader: newLeader }
          : team
      )
    );
    
    toast.success("Leader Assigned", `${newLeader?.name} is now the team leader of "${teamName}"`);
    setOpenLeaderModal(false);
  };

  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const screenH = window.innerHeight;
      const modalH = 900;
      const scaleValue = Math.min(1, screenH / modalH - 0.05);
      setScale(scaleValue);
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  

  return (
    <div className="w-full min-h-screen bg-[#f6f7fb] flex justify-center">
      
      {/* MAIN WRAPPER (4K Friendly) */}
      <div className="w-full max-w-[1440px] 2xl:max-w-full 3xl:max-w-full mx-auto px-0 md:px-0 2xl:px-0 py-0 space-y-8">

        {/* ================= HEADER ================= */}
        <div className="flex items-center justify-between h-[68px]">
          
          {/* LEFT */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <div className="w-[50px] h-[50px] flex items-center justify-center rounded-lg bg-blue-100">
                <Users className="text-blue-600" size={30} />
              </div>
              <h1 className="text-2xl md:text-3xl xl:text-4xl 2xl:text-5xl font-bold leading-[40px] font-bold tracking-[0px] text-gray-900">
                Team Management
              </h1>
            </div>
            <p className="text-[13px] text-gray-500 leading-[20px] ml-[0px] mt-1 max-w-[420px]">
              Create teams, assign leaders, and manage member workloads
            </p>
          </div>

          {/* BUTTON (156x40) */}
          <button
            onClick={() => setOpenModal(true)}
            className="w-[156px] h-[40px] rounded-[14px] bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-medium shadow-md hover:opacity-90 transition"
          >
            + Create Team
          </button>
        </div>

        {/* ================= CARDS ================= */}
        <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-4 gap-4 md:gap-5 2xl:gap-6">
          {[
            { label: "Total Teams", value: totalTeams, color: "text-purple-500" },
            { label: "Team Members", value: totalMembers, color: "text-blue-500" },
            { label: "Online Now", value: Math.min(totalMembers, 4), color: "text-green-500" },
            { label: "Active Tickets", value: totalTickets, color: "text-orange-500" },
          ].map((item, i) => (
            <div
              key={i}
              className="h-[98px] bg-white border border-gray-200 rounded-[16px] px-[21px] py-[21px] shadow-sm flex flex-col items-center justify-center text-center"
            >
              <p className={`text-lg md:text-xl 2xl:text-2xl font-semibold ${item.color}`}>
                {item.value}
              </p>
              <p className="text-xs text-gray-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>

        {/* ================= SEARCH ================= */}
        <div className="max-w-[420px]">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 h-[42px] shadow-sm">
            <Search size={16} className="text-purple-400" />
            <input
              type="text"
              placeholder="Search teams..."
              className="w-full text-sm outline-none bg-transparent placeholder:text-purple-300"
            />
          </div>
        </div>

        {/* ================= MAIN CONTAINER ================= */}
        <div className="w-full">
          {teamList.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 text-center h-[300px]">
              <div className="w-[48px] h-[48px] flex items-center justify-center rounded-full bg-gray-100">
                <UserCog className="text-gray-400" size={35} />
              </div>
              <p className="text-sm text-gray-500">No team were created yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {teamList.map((team, i) => (
                <div key={i} className="w-full min-h-[300px] rounded-[16px] border bg-white overflow-hidden shadow-sm">
                  {/* HEADER GRADIENT */}
                  <div
                    className="h-[90px] p-4 text-white flex flex-col justify-between"
                    style={{
                      background:
                        team.color === 0
                          ? "linear-gradient(to right, #3b82f6, #06b6d4)"
                          : team.color === 1
                          ? "linear-gradient(to right, #9333ea, #ec4899)"
                          : team.color === 2
                          ? "linear-gradient(to right, #ec4899, #f97316)"
                          : "linear-gradient(to right, #f97316, #ef4444)",
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        {i === 0 && <Shield size={18} />}
                        {i === 1 && <Settings size={18} />}
                        {i === 2 && <Sparkles size={18} />}
                        {i === 3 && <Rocket size={18} />}
                        <h3 className="font-semibold text-[16px]">{team.name}</h3>
                      </div>
                      <div
                        onClick={() => {
                          setDeleteIndex(i);
                          setOpenDeleteModal(true);
                        }}
                        className="w-[26px] h-[26px] flex items-center justify-center rounded-[10px] bg-white/10 hover:bg-white/20 transition cursor-pointer"
                      >
                        <Trash2 size={14} className="text-white" />
                      </div>
                    </div>
                    <p className="text-xs opacity-90">{team.members.length} members · {team.tickets} active tickets</p>
                  </div>

                  {/* BODY */}
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-gray-500">{team.description}</p>

                    {/* LEADER */}
                    <div className="flex items-center gap-3 border border-yellow-300 bg-yellow-50 rounded-xl px-4 py-3">
                      <Crown size={18} className="text-orange-500" />
                      <img src={team.leader.img} className="w-10 h-10 rounded-full border-2 border-white" />
                      <div className="flex flex-col">
                        <p className="text-sm font-semibold text-gray-800">{team.leader.name}</p>
                        <p className="text-xs text-gray-500">Team Leader</p>
                      </div>
                    </div>

                    {/* MEMBERS */}
                    <div className="flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {team.members.map((m, idx) => {
                          const user = users.find(u => u.name.includes(m));
                          return (
                            <img key={idx} src={user?.img} className="w-6 h-6 rounded-full border" />
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-1 text-xs font-medium text-purple-600 cursor-pointer hover:underline">
                        <span>View members</span>
                        <ChevronRight size={14} />
                      </div>
                    </div>

                    {/* BUTTONS */}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => {
                          setActiveTeamIndex(i);
                          setSelectedNewLeader(team.leader.name.split(" ")[0]);
                          setOpenLeaderModal(true);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 text-xs rounded-lg py-2 border border-purple-200 text-purple-600 bg-purple-50 hover:bg-purple-100"
                      >
                        <Crown size={14} />
                        Assign Leader
                      </button>

                      <button
                        onClick={() => {
                          setActiveTeamIndex(i);
                          setTempMembers(team.members);
                          setOpenMembersModal(true);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 text-xs rounded-lg py-2 border border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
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

      {/* CREATE TEAM MODAL */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[600px] 2xl:w-[700px] bg-white rounded-[16px] border border-gray-200 shadow-xl px-5 py-6 space-y-5" style={{ transform: `scale(${scale})`, transformOrigin: "center" }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Users className="text-purple-600" size={18} />
                </div>
                <h2 className="text-[18px] font-semibold text-gray-900">Create New Team</h2>
              </div>
              <button onClick={() => setOpenModal(false)} className="text-gray-900 hover:text-gray-600">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600">Team Name *</label>
                <input
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Support Alpha"
                  className={`mt-1 w-full h-[42px] px-3 rounded-xl border text-sm outline-none ${errors.teamName ? "border-red-500" : "border-gray-200"} bg-gray-50`}
                />
                {errors.teamName && <p className="text-xs text-red-500 mt-1">{errors.teamName}</p>}
              </div>

              <div>
                <label className="text-sm text-gray-600">Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this team handle?"
                  className="mt-1 w-full h-[42px] px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Team Color</label>
                <div className="flex gap-3 mt-2">
                  {["bg-blue-500", "bg-purple-500", "bg-pink-500", "bg-orange-500", "bg-green-500", "bg-red-500"].map((c, i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedColor(i)}
                      className={`w-8 h-8 rounded-full cursor-pointer transition-all duration-200 ${c} ${selectedColor === i ? "ring-4 ring-offset-2 ring-blue-400 scale-110" : "hover:scale-105"}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-600">Team Leader *</label>
                {users.map((user, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedLeader(i)}
                    className={`flex items-center justify-between mt-2 p-3 rounded-xl cursor-pointer transition-all duration-200 border ${selectedLeader === i ? "border-blue-500 bg-blue-50 shadow-sm scale-[1.01]" : "border-gray-200 bg-gray-50 hover:border-gray-300"}`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={user.img} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.role}</p>
                      </div>
                    </div>
                    {selectedLeader === i && <Crown size={18} className="text-orange-500 stroke-[2]" />}
                  </div>
                ))}
              </div>

              <div>
                <label className="text-sm text-gray-600">Additional Members</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {["Sarah", "Michael", "Emily", "James", "Alex"].map((m, i) => {
                    const isSelected = selectedMembers.includes(m);
                    return (
                      <span
                        key={i}
                        onClick={() => {
                          setSelectedMembers(prev => isSelected ? prev.filter(x => x !== m) : [...prev, m]);
                        }}
                        className={`px-4 py-1.5 text-xs rounded-full cursor-pointer transition-all duration-200 border ${isSelected ? "bg-blue-500 text-white border-blue-500 shadow-sm" : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"}`}
                      >
                        {isSelected && "✓ "} {m}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-4 border-t">
              <button onClick={() => setOpenModal(false)} className="flex-1 h-[42px] rounded-xl border border-gray-200 text-sm text-gray-600">Cancel</button>
              <button onClick={handleCreateTeam} className="flex-1 h-[42px] rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium shadow-[0_8px_20px_rgba(59,130,246,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all">
                + Create Team
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {openDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-[500px] bg-white rounded-2xl shadow-xl p-6">
            <div className="flex justify-between items-start">
              <h2 className="text-red-600 text-xl font-semibold">Do you need to delete this Team?</h2>
              <button onClick={() => setOpenDeleteModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <p className="text-gray-500 mt-2 text-sm">This action will delete which you created</p>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setOpenDeleteModal(false)} className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100">Cancel</button>
              <button onClick={handleDeleteConfirm} className="px-5 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE SUCCESS TOAST (custom animated) */}
      {showDeleteSuccess && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-3 bg-white border border-gray-200 shadow-lg rounded-xl px-5 py-3 min-w-[280px] animate-[slideDown_0.3s_ease]">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100 text-green-600 font-bold">✓</div>
            <p className="text-sm font-medium text-gray-800">Team deleted successfully</p>
          </div>
        </div>
      )}

      {/* MANAGE MEMBERS MODAL */}
      {openMembersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm overflow-hidden">
          <div className="w-[520px] bg-white rounded-2xl shadow-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100">
                  <UserPlus className="text-blue-600" size={18} />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-gray-900">Manage Members</h2>
                  <p className="text-[11px] text-gray-500">{teamList[activeTeamIndex]?.name}</p>
                </div>
              </div>
              <button onClick={() => setOpenMembersModal(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
            </div>

            <div className="text-xs text-gray-500">Toggle members on or off. The team leader is always included and cannot be removed here.</div>

            <div className="flex justify-between items-center bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-sm">
              <span>{tempMembers.length} members selected</span>
              <div className="flex gap-3 text-blue-600 cursor-pointer text-xs">
                <span onClick={() => setTempMembers(users.map(u => u.name.split(" ")[0]))}>All</span>
                <span onClick={() => setTempMembers([])}>None</span>
              </div>
            </div>

            <div className="space-y-3">
              {users.map((user, i) => {
                const shortName = user.name.split(" ")[0];
                const isSelected = tempMembers.includes(shortName);
                return (
                  <div
                    key={i}
                    onClick={() => {
                      if (isSelected && shortName === tempMembers[0]) return;
                      setTempMembers(prev => isSelected ? prev.filter(m => m !== shortName) : [...prev, shortName]);
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-gray-50"}`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={user.img} className="w-8 h-8 rounded-full" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-medium">{user.name}</p>
                          {tempMembers[0] === shortName && (
                            <span className="flex items-center gap-1 text-[10px] px-2 py-[2px] rounded-full bg-orange-100 text-orange-600 font-medium">
                              <Crown size={10} />
                              Leader
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500">{user.role}</p>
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

            <div className="flex gap-3 pt-3">
              <button onClick={() => setOpenMembersModal(false)} className="flex-1 h-[42px] border border-gray-200 rounded-xl text-gray-600">Cancel</button>
              <button onClick={handleSaveMembers} className="flex-1 h-[42px] rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md">
                <div className="flex items-center justify-center gap-2">
                  <UserCheck size={16} />
                  Save Members
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN LEADER MODAL */}
      {openLeaderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[460px] bg-white rounded-2xl shadow-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-orange-100">
                  <Crown className="text-orange-500" size={16} />
                </div>
                <div>
                  <h2 className="text-[14px] font-semibold">Assign Team Leader</h2>
                  <p className="text-[11px] text-gray-500">{teamList[activeTeamIndex]?.name}</p>
                </div>
              </div>
              <button onClick={() => setOpenLeaderModal(false)} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>

            <p className="text-[11px] text-gray-500">Select a member to become the new team leader. The previous leader remains a member.</p>

            <div className="border border-orange-300 bg-orange-50 rounded-lg p-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={teamList[activeTeamIndex]?.leader.img} className="w-7 h-7 rounded-full" />
                <div>
                  <p className="text-[10px] text-orange-600 font-medium">CURRENT LEADER</p>
                  <p className="text-[13px] font-medium">{teamList[activeTeamIndex]?.leader.name}</p>
                </div>
              </div>
              <Crown size={14} className="text-orange-500" />
            </div>

            <div className="space-y-2">
              <p className="text-[10px] text-gray-500 font-medium">SELECT NEW LEADER</p>
              {users.map((user, i) => {
                const shortName = user.name.split(" ")[0];
                const isSelected = selectedNewLeader === shortName;
                return (
                  <div
                    key={i}
                    onClick={() => setSelectedNewLeader(shortName)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${isSelected ? "border-orange-500 bg-orange-50" : "border-gray-200 bg-gray-50"}`}
                  >
                    <div className="flex items-center gap-2">
                      <img src={user.img} className="w-7 h-7 rounded-full" />
                      <div>
                        <p className="text-[13px] font-medium">{user.name}</p>
                        <p className="text-[11px] text-gray-500">{user.role}</p>
                      </div>
                    </div>
                    {isSelected ? <Crown size={14} className="text-orange-500" /> : <div className="w-4 h-4 border rounded-full" />}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setOpenLeaderModal(false)} className="flex-1 h-[36px] rounded-lg border border-gray-200 text-[13px]">Cancel</button>
              <button onClick={handleAssignLeader} className="flex-1 h-[36px] rounded-lg bg-gradient-to-r from-orange-400 to-orange-600 text-white text-[13px] font-medium flex items-center justify-center gap-2">
                <Crown size={14} />
                Assign Leader
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}