import React, { useState } from "react";
import {
  Shield, Users, Briefcase, Eye, Search, RotateCcw, 
  ChevronRight, Lock, CheckCircle2, ChevronDown, Save, 
  Info, XCircle, Settings, SlidersHorizontal, UserPlus 
} from "lucide-react";

const RolePermissions = () => {
  const [activeTab, setActiveTab] = useState("role");
  const [selectedRole, setSelectedRole] = useState("Team Leader");
  const [selectedUser, setSelectedUser] = useState(null);
  const [userSearchQuery, setUserSearchQuery] = useState("");

  const roles = [
    {
      name: "Team Leader",
      icon: Users,
      color: "text-[#FF9900]",
      bg: "bg-[#FFF4E5]",
      border: "border-[#FF9900]",
      modules: 7,
      coreCount: 7,
      desc: "Manages team tasks, approvals, and SLA monitoring",
      items: [
        { title: "My Team", desc: "Team member directory & stats" },
        { title: "Task Board", desc: "Kanban-style task management" },
        { title: "Workload", desc: "Team workload distribution analysis" },
        { title: "SLA Tracking", desc: "SLA breach monitoring & alerts" },
        { title: "Approvals", desc: "Pending approvals queue" },
        { title: "Team Reports", desc: "Team performance & trend reports" }
      ]
    },
    {
      name: "Business User",
      icon: Briefcase,
      color: "text-[#00C06E]",
      bg: "bg-[#E6F9F0]",
      border: "border-[#00C06E]",
      modules: 8,
      coreCount: 4,
      desc: "Submits and tracks business requests and tickets",
      items: [
        { title: "My Tickets", desc: "Track all submitted tickets" },
        { title: "New Tickets", desc: "Submit new requests & issues" },
        { title: "Assigned to me", desc: "Tickets assigned to me" },
        { title: "SLA Tracking", desc: "For tracking the SLA" }
      ]
    },
    {
      name: "Viewer",
        isViewOnly: true,
      icon: Eye,
      color: "text-[#64748B]",
      bg: "bg-[#F1F5F9]",
      border: "border-[#CBD5E1]",
      modules: 4,
      coreCount: 3,
      desc: "Read-only access to reports, analytics, and workflow status",
      items: [
        { title: "Workflow Monitor", desc: "Live workflow status monitoring" },
        { title: "Reports", desc: "View-only report access" },
        { title: "Analytics", desc: "View-only analytics & insights" }
      ]
    }
  ];

  const users = [
    { id: 1, name: "Sarah Chen", role: "Team Leader", email: "sarah@flowiq.io", initial: "SC", color: "bg-[#5D5FEF]", badge: "text-[#FF9900] bg-[#FFF4E5]" },
    { id: 2, name: "Jordan Lee", role: "Business User", email: "jordan@flowiq.io", initial: "JL", color: "bg-[#5D5FEF]", badge: "text-[#00C06E] bg-[#E6F9F0]" },
    { id: 3, name: "Taylor Kim", role: "Viewer", email: "taylor@flowiq.io", initial: "TK", color: "bg-[#5D5FEF]", badge: "text-[#64748B] bg-[#F1F5F9]" },
  ];

  const adminModules = [
    { id: "dash", title: "Dashboard", desc: "Admin overview & system KPIs" },
    { id: "um", title: "User Management", desc: "Invite, edit, and remove organization users" },
    { id: "org", title: "Organizations", desc: "Manage organizations & departments" },
    { id: "api", title: "API Integrations", desc: "Configure API connectors & webhooks" },
    { id: "ana", title: "Analytics", desc: "Platform-wide analytics & usage reports" },
    { id: "audit", title: "Audit Logs", desc: "Full system audit trail" },
    { id: "sys", title: "System Settings", desc: "Global platform configuration" },
    { id: "perm", title: "Role Permissions", desc: "Manage role-based module access" },
  ];

  const currentRole = roles.find(r => r.name === selectedRole);

  return (
    <div className="bg-[#F8F9FD] p-0 font-sans min-h-screen text-[#1E293B]">
      
      {/* HEADER SECTION */}
      <div className="max-w-[1250px] mx-auto flex justify-between items-start mb-10">
        <div>
          <div className="flex items-center gap-3">
            <Shield size={36} className="text-[#3B82F6]" strokeWidth={2.5} />
            <h1 className="text-[34px] font-bold text-[#0F172A] tracking-tight">Role Permissions</h1>
          </div>
          <p className="text-[#64748B] text-base mt-1">Configure module access for each role across the platform</p>
        </div>

        {/* Tab Switcher - Corrected to Figma Glow Style */}
        <div className="flex bg-[#F1F5F9] p-1 rounded-2xl border border-[#E2E8F0]">
          <button 
            onClick={() => { setActiveTab('role'); setSelectedUser(null); }}
            className={`px-8 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${activeTab === 'role' ? 'bg-[#4361EE] text-white shadow-[0_8px_20px_rgba(67,97,238,0.4)]' : 'text-[#94A3B8] hover:text-[#64748B]'}`}
          >
            Role Access
          </button>
          <button 
            onClick={() => setActiveTab('user')}
            className={`px-8 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${activeTab === 'user' ? 'bg-[#4361EE] text-white shadow-[0_8px_20px_rgba(67,97,238,0.4)]' : 'text-[#94A3B8] hover:text-[#64748B]'}`}
          >
            Per-User Override
          </button>
        </div>
      </div>

      <div className="max-w-[1250px] mx-auto bg-white rounded-[32px] border border-[#E2E8F0] shadow-sm min-h-[750px] flex overflow-hidden">
        
        {/* LEFT SIDEBAR */}
        <div className="w-[340px] border-r border-[#F1F5F9] p-7 flex flex-col bg-white">
          <h3 className="text-[12px] font-bold text-[#94A3B8]  tracking-[0.15em] mb-6">
            SELECT {activeTab === 'role' ? ' ROLE' : 'USER'}
          </h3>

          <div className="space-y-4 flex-1 overflow-y-auto pr-1">
            {activeTab === 'role' ? (
              roles.map(role => (
                <div
                  key={role.name}
                  onClick={() => setSelectedRole(role.name)}
                  className={`p-5 rounded-[22px] cursor-pointer border transition-all flex items-center justify-between ${
                    selectedRole === role.name 
                    ? `bg-white ${role.border} shadow-md ring-1 ${role.border}` 
                    : "bg-white border-[#F1F5F9] hover:border-[#CBD5E1]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${role.bg}`}>
                      <role.icon size={22} className={role.color} />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-[#0F172A]">{role.name}</p>
                      <p className="text-[11px] text-[#94A3B8] mt-0.5">{role.modules} modules • Default only</p>
                    </div>
                  </div>
                  {selectedRole === role.name && <ChevronRight size={18} className={role.color} />}
                </div>
              ))
            ) : (
              <>
                <div className="relative mb-6">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                  <input 
                    type="text" 
                    placeholder="Search users..." 
                    className="w-full pl-11 pr-4 py-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[18px] text-sm outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                  />
                </div>
                {users.filter(u => u.name.toLowerCase().includes(userSearchQuery.toLowerCase())).map(user => (
                  <div 
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={`p-4 rounded-[22px] border flex items-center justify-between cursor-pointer transition-all ${
                      selectedUser?.id === user.id ? "bg-[#F5F7FF] border-[#4361EE] ring-1 ring-[#4361EE] shadow-sm" : "bg-white border-[#E2E8F0] hover:border-[#CBD5E1]"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full ${user.color} flex items-center justify-center text-white text-xs font-bold`}>{user.initial}</div>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">{user.name}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold  mt-1 inline-block ${user.badge}`}>{user.role}</span>
                      </div>
                    </div>
                    {selectedUser?.id === user.id && <ChevronRight size={16} className="text-[#4361EE]" />}
                  </div>
                ))}
              </>
            )}
          </div>

          {/* ADMIN CARD - From Figma */}
          <div className="mt-auto bg-[#FFF1F2] border border-[#FFE4E6] rounded-[20px] p-5">
            <div className="flex items-center gap-2 mb-2">
               <Lock size={14} className="text-[#F43F5E]"/>
               <p className="text-[13px] font-bold text-[#F43F5E]">Administrator</p>
            </div>
            <p className="text-[12px] text-[#FB7185] leading-relaxed">
              Admins always have full platform access. Permissions cannot be restricted.
            </p>
          </div>
        </div>

        {/* RIGHT CONTENT AREA */}
        <div className="flex-1 p-10 overflow-y-auto bg-[#FCFDFF]">
          {activeTab === 'user' && (
              <div className="bg-[#EEF2FF] border border-[#E0E7FF] rounded-[20px] p-5 flex items-center gap-4 mb-10">
                <div className="p-2 bg-[#4361EE] rounded-full text-white">
                  <Info size={16} strokeWidth={3} />
                </div>
                <p className="text-[14px] text-[#4361EE] font-semibold">
                  Per-user permissions override role defaults for a specific user only. Role-level changes won't affect users with custom overrides.
                </p>
              </div>
          )}

          {activeTab === 'role' ? (
            <div>
              {/* Role Header Detail Card */}
              <div className={`border ${currentRole.border} ${currentRole.bg} rounded-[24px] p-6 flex justify-between items-center mb-8 shadow-sm`}>
                <div className="flex gap-5 items-center">
                  <div className={`p-4 rounded-2xl bg-white shadow-sm border border-[#F1F5F9]`}>
                    <currentRole.icon size={28} className={currentRole.color} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#0F172A]">{currentRole.name} Permissions</h2>
                    <p className="text-sm text-[#64748B] mt-0.5">{currentRole.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex gap-2">
                    <div className="bg-white px-3 py-1.5 rounded-xl border border-gray-100 flex items-center gap-1.5">
                      <span className="text-[13px] font-bold">{currentRole.modules}</span>
                      <span className="text-[11px] text-[#94A3B8] font-medium ">total</span>
                    </div>
                    <div className="bg-white px-3 py-1.5 rounded-xl border border-gray-100 flex items-center gap-1.5">
                      <span className="text-[13px] font-bold text-[#10B981]">{currentRole.coreCount}</span>
                      <span className="text-[11px] text-[#94A3B8] font-medium ">core</span>
                    </div>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border text-[13px] font-bold text-[#64748B] hover:bg-gray-50 shadow-sm transition-colors">
                    <RotateCcw size={14}/> Reset
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-[#F1F5F9] rounded-xl border border-[#E2E8F0] text-[13px] font-bold text-[#94A3B8] cursor-not-allowed">
                    <Save size={14}/> Saved
                  </button>
                </div>
              </div>

              {/* Module Search */}
              <div className="relative mb-8">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input 
                  type="text" 
                  placeholder="Search modules..." 
                  className="w-full pl-12 pr-4 py-4 bg-white border border-[#E2E8F0] rounded-[20px] text-sm outline-none shadow-sm focus:border-blue-400"
                />
              </div>

              {/* Modules List */}
              <div className="border border-[#F1F5F9] rounded-[24px] bg-white overflow-hidden shadow-sm">
                <div className="bg-[#F8FAFC] px-8 py-4 border-b border-[#F1F5F9] flex justify-between items-center">
                  <div className="flex items-center gap-3 text-sm font-bold text-[#334155]">
                    <Users size={18} className="text-[#64748B]"/> {selectedRole}
                  </div>
                  <div className="flex items-center gap-4">
                   
                    <span className="text-sm font-bold text-[#64748B]">{currentRole.coreCount}/{currentRole.coreCount}</span>
                    <ChevronDown size={20} className="text-[#94A3B8]"/>
                  </div>
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {currentRole.items.map((item, idx) => (
                    <div key={idx} className="px-8 py-5 flex justify-between items-center hover:bg-[#FBFCFF] transition-colors">
                      <div className="flex items-center gap-4">
                        {/* <div className="w-2 h-2 bg-[#4361EE] rounded-full shadow-[0_0_8px_rgba(67,97,238,0.4)]"></div> */}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-[15px] font-bold text-[#334155]">{item.title}</p>
                            <Lock size={14} className="text-[#CBD5E1]"/>
                          </div>
                          <p className="text-sm text-[#94A3B8] mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                         <CheckCircle2 size={22} className="text-[#10B981]" />
                         {/* Toggle */}
                         <div className="w-12 h-6 bg-[#4361EE] rounded-full relative cursor-pointer shadow-inner transition-colors">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div>
               {selectedUser ? (
                 <>
                   <div className="flex items-center gap-5 mb-10">
                      <div className={`w-16 h-16 rounded-[22px] ${selectedUser.color} flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-indigo-100`}>
                        {selectedUser.initial}
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h2 className="text-2xl font-extrabold text-[#0F172A]">{selectedUser.name}</h2>
                          <span className="bg-[#F1F5F9] text-[#64748B] text-[10px] px-3 py-1 rounded-full font-bold tracking-[0.1em] border border-[#E2E8F0]">Role Defaults</span>
                        </div>
                        <p className="text-sm text-[#94A3B8] font-semibold mt-1 tracking-wide">{selectedUser.email} • {selectedUser.role}</p>
                      </div>
                   </div>

                   <div className="border border-[#F1F5F9] bg-white rounded-[24px] overflow-hidden shadow-sm">
                      <div className="px-8 py-5 border-b border-[#F1F5F9] flex justify-between items-center bg-[#F8FAFC]">
                        <div className="flex items-center gap-3 text-[#334155] text-sm font-bold"><SlidersHorizontal size={18}/> Administrator</div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-bold text-[#94A3B8]">0/8</span>
                            <ChevronDown size={20} className="text-[#94A3B8] cursor-pointer"/>
                        </div>
                      </div>
                      <div className="max-h-[500px] overflow-y-auto divide-y divide-[#F1F5F9]">
                        {adminModules.map(m => (
                          <div key={m.id} className="px-8 py-5 flex justify-between items-center hover:bg-[#FBFCFF]">
                            <div>
                              <p className="text-[15px] font-bold text-[#334155]">{m.title}</p>
                              <p className="text-[13px] text-[#94A3B8] mt-0.5">{m.desc}</p>
                            </div>
                            <div className="flex items-center gap-4">
                               <XCircle size={22} className="text-[#CBD5E1]" />
                               <div className="w-12 h-6 bg-[#E2E8F0] rounded-full relative cursor-pointer">
                                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                               </div>
                            </div>
                          </div>
                        ))}
                      </div>
                   </div>
                 </>
               ) : (
                 <div className="h-[600px] flex flex-col items-center justify-center text-center">
                    <div className="relative mb-8 scale-110">
                      <Users size={80} className="text-[#F1F5F9]" strokeWidth={1} />
                      <Settings size={30} className="text-[#CBD5E1] absolute bottom-1 -right-2 bg-white rounded-full p-1 shadow-sm" />
                    </div>
                    <p className="text-[#94A3B8] text-xl font-medium max-w-[400px]">
                      Select a user to configure their individual permissions
                    </p>
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RolePermissions;