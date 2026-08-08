import React, { useState, useRef } from "react";
import toast from "../../components/toast";
import {
  Search,
  MoreVertical,
  Ticket,
  AlertCircle,
  CheckCircle2,
  Clock,
  RotateCcw,
  MessageSquare,
  Paperclip,
  X,
  ChevronDown,
  UploadCloud,
  Send,
  UserCheck,
  RefreshCcw,
  ArrowRight,
  User,
  Check,
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  Info
} from "lucide-react";
 
const initialTickets = {
  active: [
    {
      id: 1,
      title: "Sync issues with large files",
      tag: "CloudSync Pro",
      desc: "Files over 2GB are failing to sync properly. When attempting to",
      priority: "High",
      progress: 25,
      comments: 3,
      attachments: 2,
      daysAgo: "66d ago",
      fullDesc: "Files over 2GB are failing to sync properly. When attempting to upload files larger than 2GB to the cloud storage, the sync process starts but consistently fails at around 95% completion. This is affecting our team's ability to back up large project files and video assets. Steps to reproduce: 1. Select any file larger than 2GB in the CloudSync Pro client 2. Initiate the sync process 3. Observe the progress — it reaches ~95% and then shows an error Expected behavior: Files should sync completely regardless of size. Actual behavior: Sync fails at 95% with error code CS-ERROR-5023. This is impacting our daily workflow significantly as we deal with large media files regularly.",
      tags: ['#bug', '#sync', '#file-size'],
      status: "Active",
      createdDate: "Feb 1, 2026",
      department: "Finance",
      attachmentsData: [
        { name: "error-log-cs5023.pdf", size: "234 KB", color: "bg-red-50", iconColor: "text-red-500", iconType: "file" },
        { name: "screenshot-sync-error.png", size: "1.2 MB", color: "bg-blue-50", iconColor: "text-blue-500", iconType: "image" }
      ],
      commentsData: [
        { user: "Sarah Johnson", time: "2d ago", img: "https://i.pravatar.cc/150?u=sarah", text: "I've been able to reproduce this issue on my end. Files over 2GB seem to fail at exactly 95% completion. I suspect it might be related to the chunked upload timeout setting. I'm investigating a fix now." },
        { user: "John Doe", time: "1d ago", img: "https://i.pravatar.cc/150?u=john", text: "Thanks Sarah for looking into this so quickly. Is there any workaround we can use in the meantime? We have some urgent deliverables that require uploading large video files.", isYou: true },
        { user: "Sarah Johnson", time: "1d ago", img: "https://i.pravatar.cc/150?u=sarah", text: "Yes, as a temporary workaround you can split files into chunks under 1GB using any file splitting utility. I'll have a proper fix ready by end of week." }
      ],
      assignee: { name: "Sarah Johnson", role: "Senior Developer", department: "Engineering", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150", online: true },
      reportedBy: { name: "John Doe", role: "User", date: "Feb 1, 2026", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" }
    },
    { id: 2, title: "Feature request: Dark mode", tag: "TeamChat Enterprise", desc: "Our team has been requesting a dark mode option for TeamChat—", priority: "Low", progress: 25, comments: 2, attachments: 1, daysAgo: "66d ago" },
    { id: 3, title: "Permission errors when sharing", tag: "CloudSync Pro", desc: "Team members are getting \"Access Denied\" errors when—", priority: "Medium", progress: 10, comments: 4, attachments: 0, daysAgo: "10d ago" },
    { id: 4, title: "Export to PDF is generating", tag: "DataViz Analytics", desc: "When exporting dashboards to PDF, the downloaded file—", priority: "Medium", progress: 5, comments: 1, attachments: 1, daysAgo: "63d ago" },
  ],
  inProgress: [
    { id: 5, title: "SMS verification not working", tag: "SecureAuth", desc: "Users across the organization are not receiving SMS verification—", priority: "High", progress: 56, comments: 4, attachments: 0, daysAgo: "70d ago" },
    { id: 6, title: "Cannot assign tasks to team", tag: "ProjectHub", desc: "The task assignment dropdown in ProjectHub is showing empty—", priority: "High", progress: 50, comments: 3, attachments: 0, daysAgo: "70d ago" },
    { id: 7, title: "SSO integration broken after", tag: "SecureAuth", desc: "Our SAML SSO integration stopped working after we—", priority: "High", progress: 50, comments: 2, attachments: 1, daysAgo: "70d ago" },
  ],
  completed: [
    { id: 8, title: "Dashboard not loading domain", tag: "DataViz Analytics", desc: "The main analytics dashboard shows an infinite loading spinner", priority: "Critical", progress: 100, comments: 4, attachments: 1, daysAgo: "70d ago" },
  ],
};
 
const statusIcons = {
  active: <AlertCircle size={16} className="text-[#10B981]" />,
  inProgress: <Clock size={16} className="text-[#A855F7]" />,
  completed: <CheckCircle2 size={16} className="text-[#0EA5E9]" />
};
 
// --- Components ---
 
const Card = ({
  ticket,
  status,
  openMenu,
  setOpenMenu,
  setShowAssignModal,
  setShowStatusModal,
  setSelectedTicket,
  setViewMode
}) => {
  const getProgressColor = (status) => {
    switch (status) {
      case "active": return "bg-[#10B981]";
      case "inProgress": return "bg-[#F43F5E]";
      case "completed": return "bg-[#0EA5E9]";
      default: return "bg-slate-400";
    }
  };
 
  const getAvatarStyle = (tag) => {
    if (tag.includes("Cloud")) return "bg-[#E0F2FE] text-[#0EA5E9] border-[#BAE6FD]";
    if (tag.includes("Secure")) return "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]";
    if (tag.includes("Data")) return "bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]";
    return "bg-[#F3E8FF] text-[#A855F7] border-[#E9D5FF]";
  };
 
  return (
    <div className="w-[255px] h-[229px] bg-white border border-[#D9DEE8] shadow-[0_6px_18px_rgba(15,23,42,0.16)] rounded-[20px] px-[18px] pt-[18px] pb-[14px] hover:shadow-[0_8px_20px_rgba(15,23,42,0.12)] transition-all duration-300 flex flex-col mx-auto relative">
      <div className="flex justify-between items-start mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[14px] font-bold border shrink-0 ${getAvatarStyle(ticket.tag)}`}>
          {ticket.tag[0]}
        </div>
        <div className="flex-1 px-3 overflow-hidden">
          <h4 className="text-[18px] leading-[24px] font-[700] text-[#111827] truncate">{ticket.title}</h4>
          <p className="text-[12px] font-[600] text-slate-400 font-semibold truncate">{ticket.tag}</p>
        </div>
        <button
          onClick={() => setOpenMenu(openMenu === ticket.id ? null : ticket.id)}
          className="text-sky-400 hover:text-sky-500 transition-colors"
        >
          <MoreVertical size={18} />
        </button>
      </div>
 
      <div className="ml-12">
        <p className="text-[13px] leading-[20px] text-[#6B7280] line-clamp-2 mb-3">
          {ticket.desc}
        </p>
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${
          ticket.priority === "High" || ticket.priority === "Critical"
            ? "bg-orange-50 text-orange-500"
            : ticket.priority === "Medium" ? "bg-blue-50 text-blue-500" : "bg-green-50 text-green-500"
        }`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {ticket.priority}
        </div>
 
        {openMenu === ticket.id && (
          <div className="absolute top-[38px] right-[-24px] w-[145px] bg-white rounded-[24px] border border-[#E5E7EB] shadow-[0_18px_40px_rgba(15,23,42,0.18)] overflow-hidden z-50">
            <button
              onClick={() => {
                setSelectedTicket(ticket);
                setShowAssignModal(true);
                setOpenMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 h-[44px] text-left hover:bg-[#F8FAFC] transition-all"
            >
              <UserCheck size={24} strokeWidth={2.2} className="text-black shrink-0" />
              <span className="text-[10px] font-[300] text-black">Assign Ticket</span>
            </button>
 
            <button
              onClick={() => {
                setSelectedTicket(ticket);
                setShowStatusModal(true);
                setOpenMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 h-[44px] text-left hover:bg-[#F8FAFC] transition-all"
            >
              <RefreshCcw size={24} strokeWidth={2.2} className="text-black shrink-0" />
              <span className="text-[10px] font-[300] text-black">Change Status</span>
            </button>
 
            <div className="border-t border-[#E5E7EB]" />
 
            <button
              onClick={() => {
                setSelectedTicket(ticket);
                setViewMode("detail");
                setOpenMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 h-[44px] text-left hover:bg-[#F8FAFC] transition-all"
            >
              <ArrowRight size={24} strokeWidth={2.2} className="text-black shrink-0" />
              <span className="text-[10px] font-[300] text-black">View Details</span>
            </button>
          </div>
        )}
 
        <div className="mt-auto">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[12px] font-[600] font-bold text-slate-400 capitalize tracking-wider">Progress</span>
            <span className="text-[12px] font-[600] font-bold text-slate-700">{ticket.progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-3">
            <div className={`h-full rounded-full transition-all duration-500 ${getProgressColor(status)}`} style={{ width: `${ticket.progress}%` }} />
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-slate-50">
            <div className="flex items-center gap-3 text-slate-400">
              <span className="flex items-center gap-1 text-[10px] font-bold"><MessageSquare size={12} /> {ticket.comments}</span>
              <span className="flex items-center gap-1 text-[10px] font-bold"><Paperclip size={12} /> {ticket.attachments || 0}</span>
            </div>
            <span className="text-[10px] text-slate-400 font-bold">{ticket.daysAgo}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
 
const FileCard = ({ name, size, color, iconColor, icon }) => (
  <div className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl hover:border-blue-200 hover:bg-blue-50/20 cursor-pointer transition-all group bg-white">
    <div className={`w-10 h-10 ${color} ${iconColor} rounded-xl flex items-center justify-center`}>
      {icon}
    </div>
    <div className="flex-1 overflow-hidden">
      <p className="text-xs font-bold text-slate-700 truncate">{name}</p>
      <p className="text-[10px] text-slate-400 font-bold">{size}</p>
    </div>
  </div>
);
 
const Comment = ({ user, time, text, isYou, img }) => (
  <div className="flex gap-4">
    <img src={img} className="w-10 h-10 rounded-full border-2 border-white shadow-sm shrink-0" alt="user" />
    <div className="flex-1">
      <div className="flex items-center gap-2 mb-2">
        <span className="font-bold text-slate-800 text-sm">{user}</span>
        {isYou && <span className="bg-blue-600 text-white text-[8px] px-2 py-0.5 rounded-md uppercase font-black tracking-widest">You</span>}
        <span className="text-slate-300 text-[10px] font-bold ml-auto">{time}</span>
      </div>
      <div className="bg-slate-50 p-5 rounded-2xl rounded-tl-none border border-slate-100">
        <p className="text-xs text-slate-600 leading-relaxed font-medium">{text}</p>
      </div>
    </div>
  </div>
);
 
const SidebarCard = ({ title, children }) => (
  <div className="bg-white p-7 rounded-[28px] border border-slate-100 shadow-sm">
    <h4 className="text-[10px] font-black text-slate-400 mb-5 tracking-[0.2em] uppercase">{title}</h4>
    {children}
  </div>
);
 
const DetailRow = ({ label, value }) => (
  <div className="flex justify-between items-center py-0.5">
    <span className="text-slate-400 text-xs font-bold">{label}</span>
    <span className="font-bold text-slate-700 text-xs">{value}</span>
  </div>
);
 
const TicketDetailView = ({ ticket, onBack }) => {
  if (!ticket) return null;
 
  const priorityColor = ticket.priority === "High" || ticket.priority === "Critical"
    ? "bg-amber-50 text-amber-600 border-amber-100"
    : ticket.priority === "Medium"
    ? "bg-blue-50 text-blue-600 border-blue-100"
    : "bg-green-50 text-green-600 border-green-100";

  return (
    <div className="min-h-screen bg-slate-50/30 p-0 font-sans text-slate-900">
      {/* Top Breadcrumb area */}
      <div className="max-w-7xl mx-auto mb-8 flex items-center justify-between text-slate-600">
        <div className="flex items-center gap-2 text-sm">
          <ArrowLeft size={26} onClick={onBack} className="cursor-pointer" />
          <span className="text-[20px] font-medium">Tickets Management</span>
          <span className="text-slate-300">/</span>
          <span className="text-[20px] font-semibold text-slate-900">
            Sync issues with large files
          </span>
        </div>
        <button onClick={onBack} className="text-slate-400 hover:text-slate-600">
          <X size={25} />
        </button>
      </div>

      <div className="grid grid-cols-12 gap-8 max-w-7xl mx-auto">
        
        {/* LEFT COLUMN */}
        <div className="col-span-8 space-y-8">
          
          {/* Main Ticket Header */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex gap-3 mb-6">
              <span className="px-4 py-1 bg-amber-50 text-amber-600 text-[10px] font-black rounded-full border border-amber-100 uppercase tracking-wider font-inter">
                ● HIGH
              </span>
              <span className="px-4 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full border border-blue-100 flex items-center gap-1 uppercase tracking-wider font-inter">
                <Info size={12} /> Open
              </span>
              <span className="ml-auto text-slate-300 font-mono text-sm">#00001</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2 font-Inter">Sync issues with large files</h1>
            <p className="text-slate-400 text-base mb-6 font-medium font-Inter">CloudSync Pro</p>
            <div className="flex gap-2">
              {['#bug', '#sync', '#file-size'].map(tag => (
                <span key={tag} className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-semibold rounded-lg border border-slate-100">{tag}</span>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="flex items-center gap-2 font-black mb-4 text-slate-800 text-14px tracking-widest font-Inter">
              <FileText size={18} className="text-black-500 text-14px" /> Description
            </h3>
            <div className="p-6 rounded-2xl bg-slate-50/50 border border-slate-100">
              <p className="text-slate-600 leading-relaxed text-14px font-Inter">
                Files over 2GB are failing to sync properly. When attempting to upload files larger than 2GB to the cloud storage, the sync process starts but consistently fails at around 95% completion. This is affecting our team's ability to back up large project files and video assets. Steps to reproduce: 1. Select any file larger than 2GB in the CloudSync Pro client 2. Initiate the sync process 3. Observe the progress — it reaches ~95% and then shows an error Expected behavior: Files should sync completely regardless of size. Actual behavior: Sync fails at 95% with error code CS-ERROR-5023. This is impacting our daily workflow significantly as we deal with large media files regularly.
              </p>
            </div>
          </div>

          {/* Attachments */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="flex items-center gap-2 font-black mb-6 text-slate-800 tracking-widest text-sm">
              <Paperclip size={18} className="text-slate-400 font-Inter" /> Attachments <span className="bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full text-[10px] ml-1">2</span>
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <FileCard name="error-log-cs5023.pdf" size="234 KB" color="bg-red-50" iconColor="text-red-500" icon={<FileText size={20}/>} />
              <FileCard name="screenshot-sync-error.png" size="1.2 MB" color="bg-blue-50" iconColor="text-blue-500" icon={<ImageIcon size={20}/>} />
            </div>
          </div>

          {/* Comments Feed */}
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="flex items-center gap-2 font-black mb-8 text-slate-800 tracking-widest text-sm">
              <MessageSquare size={18} className="text-slate-400" /> Comments <span className="text-slate-300 ml-1 font-bold">3</span>
            </h3>
            <div className="space-y-10">
              <Comment user="Sarah Johnson" time="2d ago" img="https://i.pravatar.cc/150?u=sarah" text="I've been able to reproduce this issue on my end. Files over 2GB seem to fail at exactly 95% completion. I suspect it might be related to the chunked upload timeout setting. I'm investigating a fix now." />
              <Comment user="John Doe" isYou time="1d ago" img="https://i.pravatar.cc/150?u=john" text="Thanks Sarah for looking into this so quickly. Is there any workaround we can use in the meantime? We have some urgent deliverables that require uploading large video files." />
              <Comment user="Sarah Johnson" time="1d ago" img="https://i.pravatar.cc/150?u=sarah" text="Yes, as a temporary workaround you can split files into chunks under 1GB using any file splitting utility. I'll have a proper fix ready by end of week." />
            </div>
            
            {/* Input Area */}
            <div className="mt-12 flex gap-4 items-start pt-8 border-t border-slate-50">
              <img src="https://i.pravatar.cc/150?u=me" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="me" />
              <div className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 focus-within:border-blue-200 transition-colors">
                <textarea className="w-full bg-transparent border-none focus:ring-0 text-sm text-slate-600 resize-none placeholder:text-slate-400" placeholder="Add a comment... (Shift+Enter for new line)" rows="3"></textarea>
                <div className="flex justify-end mt-2">
                  <button className="bg-blue-600 text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-700 transition shadow-lg shadow-blue-200 font-Inter">
                    <Send size={14} /> Post Comment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="col-span-4 space-y-8">
          
          {/* Status Card */}
          <SidebarCard title="STATUS & ACTIONS">
            <div className="flex justify-between text-xs mb-3 font-black text-slate-500 tracking-tighter">
              <span>Progress</span>
              <span className="text-slate-900">25%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full mb-8 overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full transition-all" style={{width: '25%'}}></div>
            </div>
            <button className="w-full flex items-center justify-between px-5 py-4 border border-blue-100 text-blue-600 rounded-2xl bg-blue-50/50 font-black text-sm transition hover:bg-blue-50">
              <span className="flex items-center gap-3"><Info size={20}/> Active</span>
              <ChevronDown size={20} />
            </button>
          </SidebarCard>

          {/* Details Card */}
          <SidebarCard title="TICKET DETAILS">
            <div className="space-y-2">
              <DetailRow label="Created" value="Feb 1, 2026" />
              <DetailRow label="Priority" value={<span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-lg border border-amber-100 font-black text-[10px] uppercase">● High</span>} />
              <DetailRow label="Department" value="Finance" />
              <DetailRow label="Comments" value={<span className="flex items-center gap-1.5"><MessageSquare size={14} className="text-slate-400" /> 3</span>} />
              <DetailRow label="Attachments" value={<span className="flex items-center gap-1.5"><Paperclip size={14} className="text-slate-400" /> 2</span>} />
            </div>
          </SidebarCard>

          {/* Assigned To */}
          <SidebarCard title="ASSIGNED TO">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md" alt="Sarah Johnson" />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Sarah Johnson</h4>
                <p className="text-[11px] text-slate-400 font-medium">Senior Finance</p>
                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">Finance</p>
              </div>
            </div>
          </SidebarCard>

          {/* Reported By */}
          <SidebarCard title="REPORTED BY">
            <div className="flex items-center gap-4">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" alt="John Doe" />
              <div>
                <h4 className="font-bold text-slate-800 text-sm">John Doe</h4>
                <p className="text-[11px] text-slate-400 font-medium">User</p>
                <p className="text-[10px] text-slate-300 font-bold">Feb 1, 2026</p>
              </div>
            </div>
          </SidebarCard>

          {/* BLUE TICKET STATS CARD */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[32px] text-white shadow-2xl shadow-blue-200">
            <h4 className="text-[17px] font-black uppercase tracking-[0.2em] opacity-60 mb-6">Ticket Stats</h4>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center border border-white/5">
                <div className="text-2xl font-black">3</div>
                <div className="text-[15px] font-bold opacity-60">Comments</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center border border-white/5">
                <div className="text-2xl font-black">2</div>
                <div className="text-[15px] font-bold opacity-60">Files</div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center border border-white/5">
              <div className="text-3xl font-black mb-1">25%</div>
              <div className="text-[15px] font-bold opacity-60">Completion</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function TicketManagement() {
  const [tickets] = useState(initialTickets);
  const [showModal, setShowModal] = useState(false);
  const total = Object.values(tickets).flat().length;
 
  const [openMenu, setOpenMenu] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [viewMode, setViewMode] = useState("list");
  
  const toastShownRef = useRef(false);
  const assignToastShownRef = useRef(false);
  const statusToastShownRef = useRef(false);
  const submitToastShownRef = useRef(false);
  const resetToastShownRef = useRef(false);
 
  // If in detail view, render the detail view
  if (viewMode === "detail" && selectedTicket) {
    return (
      <TicketDetailView
        ticket={selectedTicket}
        onBack={() => {
          setViewMode("list");
          setSelectedTicket(null);
        }}
      />
    );
  }

  const handleAssignTicket = () => {
    if (assignToastShownRef.current) return;
    assignToastShownRef.current = true;
    toast.success("Ticket Assigned", `Ticket has been assigned successfully`);
    setShowAssignModal(false);
    setTimeout(() => {
      assignToastShownRef.current = false;
    }, 2000);
  };

  const handleStatusUpdate = () => {
    if (statusToastShownRef.current) return;
    statusToastShownRef.current = true;
    toast.success("Status Updated", `Ticket status has been updated`);
    setShowStatusModal(false);
    setTimeout(() => {
      statusToastShownRef.current = false;
    }, 2000);
  };

  const handleSubmitTicket = () => {
    if (submitToastShownRef.current) return;
    submitToastShownRef.current = true;
    toast.success("Ticket Created", "New ticket has been submitted successfully");
    setShowModal(false);
    setTimeout(() => {
      submitToastShownRef.current = false;
    }, 2000);
  };

  const handleResetFilters = () => {
    if (resetToastShownRef.current) return;
    resetToastShownRef.current = true;
    toast.info("Filters Reset", "All filters have been cleared");
    setTimeout(() => {
      resetToastShownRef.current = false;
    }, 2000);
  };

  const handleSearch = () => {
    toast.info("Search", "Searching for tickets...");
  };
 
  return (
    <div className="bg-[#F6F4FA] min-h-screen px-[0px] pt-[0px] pb-[0px] font-['Inter'] overflow-hidden">
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-[#A855F7] p-2 rounded-xl text-white">
              <Ticket size={24} />
            </div>
            <h1 className="text-[36px] leading-[40px] font-[700] text-[#111827] tracking-[-1.5px]">Ticket Management</h1>
          </div>
          <p className="text-[18px] leading-[28px] font-[400] text-[#6B7280] mt-1">Drag & drop tickets between columns to instantly update their status</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="h-[52px] px-6 rounded-[16px] bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white text-[15px] font-[600] shadow-[0_8px_24px_rgba(79,70,229,0.35)] hover:scale-[1.02] transition-all flex items-center gap-2">
          <span className="text-lg">+</span> New Ticket
        </button>
      </div>
 
      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white rounded-[28px] border border-[#ECEAF3] shadow-[0_10px_30px_rgba(15,23,42,0.08)] px-7 py-6 flex items-center justify-between">
          <div>
            <p className="text-[15px] leading-[22px] font-[600] text-[#9333EA]">Total Tickets</p>
            <h2 className="text-3xl font-bold mt-1">{total}</h2>
            <p className="text-[14px] leading-[20px] font-[500] text-[#22C55E] mt-[10px]">↗ All time</p>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow">
            <Ticket size={20} />
          </div>
        </div>
        <div className="w-[223px] h-[154px] bg-white border border-[#ECEAF3] rounded-[16px] px-[25px] pt-[25px] pb-[18px] shadow-[0_4px_18px_rgba(15,23,42,0.06)] flex items-start justify-between">
          <div>
            <p className="text-sm text-purple-600 font-medium">Active</p>
            <h2 className="text-[48px] leading-[52px] font-[700] text-[#111827] mt-[6px]">{tickets.active.length}</h2>
            <p className="text-green-500 text-sm mt-1">↗ Needs attention</p>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-r from-orange-400 to-orange-600 text-white shadow">
            <AlertCircle size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-purple-500 font-medium">In Progress</p>
            <h2 className="text-3xl font-bold mt-1">{tickets.inProgress.length}</h2>
            <p className="text-green-500 text-sm mt-1">↗ Being worked</p>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow">
            <Clock size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-purple-500 font-medium">Completed</p>
            <h2 className="text-3xl font-bold mt-1">{tickets.completed.length}</h2>
            <p className="text-green-500 text-sm mt-1">↗ Resolved</p>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow">
            <CheckCircle2 size={20} />
          </div>
        </div>
      </div>
 
      {/* SEARCH & FILTERS */}
      <div className="bg-white rounded-[32px] border border-[#ECEAF3] shadow-[0_10px_30px_rgba(15,23,42,0.06)] px-7 py-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-6 items-end lg:items-center">
          <div className="flex-1">
            <div className="relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                onChange={handleSearch}
                className="w-full h-[52px] pl-12 pr-4 bg-white border border-[#D1D5DB] rounded-[16px] text-[15px] text-[#111827] placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#6366F1]/20 outline-none transition-all"
                placeholder="Search by title, product, or ticket ID…"
              />
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <select className="h-[52px] px-5 bg-white border border-[#D1D5DB] rounded-[16px] text-[14px] font-[500] text-[#374151] min-w-[180px] text-slate-700 font-medium shadow-sm hover:shadow-md transition-all min-w-[160px] outline-none">
              <option>All Priorities</option>
            </select>
            <select className="px-6 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-medium shadow-sm hover:shadow-md transition-all min-w-[160px] outline-none">
              <option>All Assignees</option>
            </select>
          </div>
        </div>
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-slate-100">
          <p className="text-sm text-slate-500">
            Showing <span className="font-bold text-sky-500">{total}</span> of <span className="font-bold text-sky-500">{total}</span> tickets
          </p>
          <button onClick={handleResetFilters} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-bold hover:underline transition-colors">
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </div>    
 
      {/* KANBAN BOARD */}
      <div className="w-full min-h-[1050px] bg-white rounded-[36px] border border-[#E5E7EB] shadow-[0_20px_45px_rgba(15,23,42,0.12)] p-[22px] px-[22px] py-[24px] flex gap-[22px] overflow-x-hidden overflow-y-hidden">
        <div className="w-full min-h-[980px] bg-[#D1D5DB] rounded-[32px] px-[28px] py-[26px] flex gap-[28px] overflow-hidden">
          {Object.entries(tickets).map(([status, items], idx) => (
            <div key={status} className="w-[287px] min-h-[930px] rounded-[24px] px-[10px] pt-[10px] pb-[10px] shrink-0 flex flex-col">
              <div className="flex justify-between items-center mb-6 px-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${idx === 0 ? "bg-green-400" : idx === 1 ? "bg-purple-400" : "bg-sky-400"}`} />
                  {statusIcons[status]}
                  <h3 className="text-[14px] leading-[20px] font-[600] text-[#6B7280] capitalize">
                    {status.replace(/([A-Z])/g, " $1")}
                  </h3>
                </div>
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-black shadow-sm ${
                  status === "active" ? "bg-green-500 text-white" :
                  status === "inProgress" ? "bg-purple-500 text-white" : "bg-sky-500 text-white"
                }`}>
                  {items.length}
                </span>
              </div>
              <div className="space-y-4">
                {items.map((ticket) => (
                  <Card
                    key={ticket.id}
                    ticket={ticket}
                    status={status}
                    openMenu={openMenu}
                    setOpenMenu={setOpenMenu}
                    setShowAssignModal={setShowAssignModal}
                    setShowStatusModal={setShowStatusModal}
                    setSelectedTicket={setSelectedTicket}
                    setViewMode={setViewMode}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
 
      {/* ASSIGN TICKET MODAL */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-3">
          <div className="w-[512px] h-[620px] overflow-hidden bg-white rounded-[32px] border border-[#E9D5FF] shadow-[0_25px_80px_rgba(0,0,0,0.28)] px-[18px] pt-[14px] pb-[16px] relative">
            <button onClick={() => setShowAssignModal(false)} className="absolute right-8 top-3 text-[#52525B]">
              <X size={30} strokeWidth={2.2} />
            </button>
 
            <div className="flex items-center gap-4 mb-0">
              <UserCheck size={22} strokeWidth={2.2} />
              <h2 className="text-[26px] leading-none font-[500] text-black">Assign Ticket</h2>
            </div>
 
            <p className="text-[16px] text-black mb-1">"{selectedTicket?.title}"</p>
 
            <div className="space-y-2">
              {[
                { name: "Unassigned", role: "Remove current assignment", selected: false },
                { name: "Sarah Johnson", role: "Senior Developer · Engineering" },
                { name: "Michael Chen", role: "Product Manager · Product" },
                { name: "Emily Rodriguez", role: "Support Specialist · Support" },
                { name: "James Wilson", role: "DevOps Engineer · Infrastructure" },
                { name: "Alex Turner", role: "UI/UX Designer · Design", selected: true },
                { name: "John Doe", role: "Administrator · Management" }
              ].map((user, i) => (
                <div key={i} className={`h-[62px] rounded-[18px] border-2 flex items-center justify-between px-3 transition-all ${user.selected ? "border-[#6366F1] bg-[#EEF2FF]" : "border-[#E9D5FF] bg-white"}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-[42px] h-[42px] rounded-full bg-[#334155] flex items-center justify-center text-white">
                      <User size={18} />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-[700] text-black">{user.name}</h3>
                      <p className="text-[12px] text-[#2563EB]">{user.role}</p>
                    </div>
                  </div>
                  {user.selected && (
                    <div className="w-[28px] h-[28px] rounded-full border-[3px] border-[#C084FC] flex items-center justify-center">
                      <Check size={16} className="text-[#C084FC]" />
                    </div>
                  )}
                </div>
              ))}
            </div>
 
            <div className="flex justify-end gap-3 mt-2">
              <button onClick={() => setShowAssignModal(false)} className="w-[140px] h-[54px] rounded-[20px] border-2 border-[#E9D5FF] text-[#D8B4FE] text-[18px] font-[500]">Cancel</button>
              <button onClick={handleAssignTicket} className="h-[54px] px-10 rounded-[20px] bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white text-[18px] font-[500] flex items-center gap-4 shadow-[0_12px_30px_rgba(79,70,229,0.35)]">
                <UserCheck size={28} /> Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}
 
      {/* CHANGE STATUS MODAL */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="w-[512px] h-[414px] bg-white rounded-[10px] border border-[#E9D5FF] shadow-[0_20px_60px_rgba(0,0,0,0.22)] px-[18px] pt-[18px] pb-[18px] relative overflow-hidden">
            <button onClick={() => setShowStatusModal(false)} className="absolute right-5 top-2 text-[#52525B]">
              <X size={24} strokeWidth={2.2} />
            </button>
 
            <div className="flex items-center gap-3 mb-1">
              <RefreshCcw size={24} className="text-black" strokeWidth={2.2} />
              <h2 className="text-[20px] font-[700] text-black">Change Status</h2>
            </div>
 
            <p className="text-[14px] text-black mb-3">Updating: "{selectedTicket?.title}"</p>
 
            <div className="space-y-2">
              {[
                { name: "Active", completion: "25% completion", icon: AlertCircle, color: "text-[#10B981]", active: true },
                { name: "In Progress", completion: "50% completion", icon: Clock, color: "text-[#A855F7]" },
                { name: "Resolved", completion: "100% completion", icon: CheckCircle2, color: "text-[#0EA5E9]" }
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className={`h-[82px] rounded-[18px] border-[2px] px-5 flex items-center justify-between transition-all ${item.active ? "border-[#6366F1]" : "border-[#D4D4D8]"}`}>
                    <div className="flex items-center gap-4">
                      <Icon size={34} className={item.color} strokeWidth={2.2} />
                      <div>
                        <h3 className="text-[18px] leading-none font-[700] text-black mb-1">{item.name}</h3>
                        <p className="text-[14px] text-[#2563EB]">{item.completion}</p>
                      </div>
                    </div>
                    {item.active && (
                      <div className="w-[30px] h-[30px] rounded-full border-[3px] border-[#C084FC] flex items-center justify-center">
                        <Check size={16} className="text-[#C084FC]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
 
            <div className="flex justify-end gap-3 mt-3">
              <button onClick={() => setShowStatusModal(false)} className="w-[120px] h-[44px] rounded-[14px] border border-[#E9D5FF] text-[#D8B4FE] text-[16px] font-[500]">Cancel</button>
              <button onClick={handleStatusUpdate} className="h-[44px] px-3 rounded-[14px] bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white text-[16px] font-[500] flex items-center gap-2 shadow-[0_10px_25px_rgba(79,70,229,0.30)]">
                <RefreshCcw size={18} /> Update Status
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* NEW TICKET MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-[890px] h-full rounded-[18px] shadow-[0_20px_60px_rgba(15,23,42,0.18)] relative overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="px-[26px] pt-[22px] pb-[14px]">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-[20px] leading-[28px] font-[700] text-[#111827]">New Ticket</h2>
                  <p className="text-[11px] leading-[16px] font-[400] text-[#6B7280] mt-[2px]">Submit a support request and assign it to a team member</p>
                </div>
                <button onClick={() => setShowModal(false)} className="bg-indigo-500 text-white p-1.5 rounded-full hover:bg-indigo-600 transition-colors">
                  <X size={20} />
                </button>
              </div>
            </div>
 
            {/* Modal Form */}
            <div className="px-[26px] pb-[22px] flex-1">
              <div className="grid grid-cols-2 gap-[18px]">
                <div className="space-y-2">
                  <label className="text-[13px] font-black text-slate-700 ml-1">Select Category *</label>
                  <div className="relative">
                    <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-slate-500 appearance-none focus:ring-2 focus:ring-indigo-100 outline-none font-medium">
                      <option>Select Category</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-black text-slate-700 ml-1">Priority Level *</label>
                  <div className="relative">
                    <select className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-slate-500 appearance-none focus:ring-2 focus:ring-indigo-100 outline-none font-medium">
                      <option>Choose the Priority</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  </div>
                </div>
              </div>
 
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[13px] font-black text-slate-700 ml-1">Issue Title *</label>
                  <input className="w-full bg-slate-50 border border-slate-100 rounded-[12px] px-5 h-[44px] placeholder-slate-300 focus:ring-2 focus:ring-indigo-100 outline-none font-medium" placeholder="Brief description of your issue" />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-black text-slate-700 ml-1">Tag</label>
                  <input className="w-full bg-slate-50 border border-slate-100 rounded-[12px] px-5 h-[44px] placeholder-slate-300 focus:ring-2 focus:ring-indigo-100 outline-none font-medium" placeholder="Tag your issue with # Symbol" />
                </div>
              </div>
 
              <div className="space-y-2">
                <label className="text-[13px] font-black text-slate-700 ml-1">Description *</label>
                <textarea className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 h-[54px] placeholder-slate-300 focus:ring-2 focus:ring-indigo-100 outline-none font-medium resize-none" placeholder="Please provide detailed information about your issue, including steps to reproduce if applicable" />
              </div>
 
              <div className="space-y-2">
                <label className="text-[13px] font-black text-slate-700 ml-1">Upload the issue screenshot (Optional):</label>
                <div className="h-[150px] border-2 border-dashed border-slate-200 rounded-[16px] p-8 bg-slate-50/50 flex flex-col items-center justify-center gap-3 group hover:border-indigo-300 transition-all cursor-pointer">
                  <div className="bg-indigo-50 text-indigo-500 p-3 rounded-full">
                    <UploadCloud size={28} />
                  </div>
                  <div className="text-center">
                    <p className="text-slate-800 font-bold">Choose a file or drag & drop it here</p>
                    <p className="text-[12px] text-slate-400 font-medium">JPEG, PNG, PDG, and MP4 formats, up to 50MB</p>
                  </div>
                  <button className="mt-2 bg-indigo-100/50 text-indigo-600 w-[120px] h-[28px] rounded-full text-xs font-black">Browse File</button>
                </div>
              </div>
 
              <div className="flex justify-between items-center pt-2">
                <button onClick={() => setShowModal(false)} className="flex items-center gap-2 text-slate-400 hover:text-slate-600 font-bold w-[110px] h-[46px] rounded-2xl border border-slate-200">
                  <X size={18} /> Cancel
                </button>
                <button onClick={handleSubmitTicket} className="bg-gradient-to-r from-indigo-500 to-blue-600 text-white w-[170px] h-[46px] rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 flex items-center gap-2 hover:opacity-90 transition-all">
                  <Send size={18} /> Submit Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}