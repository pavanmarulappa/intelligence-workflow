// import {
//   AlertCircle,
//   BriefcaseBusiness,
//   Clock3,
//   Inbox,
//   RotateCcw,
//   Search,
//   UserCheck,
//   UserRoundCheck,
//   ChevronDown,
//   Tag,
//   Timer,
//   Filter,
//   ArrowRight,
//   MessageCircle,
//   Eye,
//   Zap,
//   CircleDot,
// } from "lucide-react";

// import { useState, useEffect } from "react";
// import api from "../../../utils/axiosConfig";
// import { useNavigate } from "react-router-dom";
// import {
//   DragDropContext,
//   Droppable,
//   Draggable,
// } from "@hello-pangea/dnd";
// import TakeTaskPopup from "./TakeTaskPopup";

// export default function AssignedToMe() {
//   const navigate = useNavigate();

//   const [tasks, setTasks] = useState([]);

//   useEffect(() => {
//     fetchMyTasks();
//   }, []);

//   const fetchMyTasks = async () => {
//     try {
//       const res = await api.get("/my-tasks/");

//       console.log("TASK RESPONSE:", res.data);

//       console.log("MY TASKS API:", res.data);

//       const formatted = res.data.map((ticket) => {

//         console.log("BACKEND STATUS:", ticket.status);

//         return {
//           id: ticket.ticket_id,
//           title: ticket.issue_title,
//           priority: ticket.priority,
//           status: ticket.status,
//           description: ticket.description,
//           created_at: ticket.created_at,

//           attachments: ticket.attachments || [],

//           company: "Support Hub",

//           time: "Recently",

//           tags: ["ticket"],

//           comments: 0,

//           users: 1,

//           priorityColor:
//             ticket.priority === "high"
//               ? "bg-orange-50 text-orange-600 border border-orange-200"
//               : ticket.priority === "critical"
//                 ? "bg-red-50 text-red-600 border border-red-200"
//                 : ticket.priority === "medium"
//                   ? "bg-blue-50 text-blue-600 border border-blue-200"
//                   : "bg-green-50 text-green-600 border border-green-200",

//           progress:
//             ticket.status === "Pending"
//               ? 25
//               : ticket.status === "InProgress"
//                 ? 75
//                 : 100,

//           borderColor:
//             ticket.priority === "high"
//               ? "border-orange-500"
//               : ticket.priority === "critical"
//                 ? "border-red-500"
//                 : ticket.priority === "medium"
//                   ? "border-blue-500"
//                   : "border-green-500",

//           progressColor:
//             ticket.status === "Completed"
//               ? "bg-green-500"
//               : ticket.status === "InProgress"
//                 ? "bg-orange-500"
//                 : "bg-blue-500",
//         };

//       });

//       setTasks(formatted);

//     } catch (err) {
//       console.error(err);
//     }
//   };


//   const [activeTab, setActiveTab] = useState("myTasks");
//   const [backendTasks, setBackendTasks] = useState([]);
//   const [showTakeTaskModal, setShowTakeTaskModal] = useState(false);

//   const [selectedTask, setSelectedTask] = useState(null);


//   const onDragEnd = async (result) => {
//     const { destination, source, draggableId } = result;

//     if (!destination) return;

//     if (destination.droppableId === source.droppableId) {
//       return;
//     }

//     let newStatus = "";

//     if (destination.droppableId === "Pending") {
//       newStatus = "Pending";
//     } else if (destination.droppableId === "InProgress") {  // ← Capital P
//       newStatus = "InProgress";
//     } else if (destination.droppableId === "Completed") {
//       newStatus = "Completed";
//     }

//     console.log("DRAG ID:", draggableId);
//     console.log("DESTINATION:", destination.droppableId);
//     console.log("NEW STATUS:", newStatus);

//     if (!newStatus) {
//       console.error("Invalid destination:", destination.droppableId);
//       return;
//     }

//     try {
//       await api.put(`/tickets/${draggableId}`, null, {
//         params: { status: newStatus },
//       });
//       fetchMyTasks();
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const myTasks = tasks;

//   const allTickets = tasks;

//   const displayTasks =
//     activeTab === "myTasks"
//       ? myTasks
//       : allTickets;

//   const openTasks = displayTasks.filter(
//     (task) => task.status === "Pending"
//   );

//   const progressTasks = displayTasks.filter(
//     (task) => task.status === "InProgress"
//   );

//   const resolvedTasks = displayTasks.filter(
//     (task) => task.status === "Completed"
//   );

//   const criticalTasks = displayTasks.filter(
//     (task) => task.priority === "Critical"
//   );

//   const hasTasks = displayTasks.length > 0;

//   /* ================================================= */
//   /* CARD COMPONENT */
//   /* ================================================= */

//   const TicketCard = ({ task }) => (
//     <div
//       className={`w-full min-h-[265px] rounded-2xl border ${task.borderColor} bg-white dark:bg-[#0F172A] p-4 flex flex-col justify-between shadow-sm dark:border-slate-700 transition-all`}
//       style={{
//         width: "304.328125px",
//         minHeight: "265.25px",
//         borderRadius: "16px",
//         padding: "16px",
//       }}
//     >
//       {/* TOP */}
//       <div>
//         <div className="flex items-center justify-between">
//           <span className="text-[11px] text-[#94A3B8] font-semibold">
//             {task.id}
//           </span>

//           <div
//             className={`px-3 py-1 rounded-full text-[11px] font-semibold ${task.priorityColor}`}
//           >
//             ● {task.priority}
//           </div>
//         </div>

//         <h2 className="mt-4 text-[13px] leading-7 font-bold text-gray-900 dark:text-white">
//           {task.title}
//         </h2>

//         <p className="text-[14px] text-gray-500 dark:text-slate-400 mt-1">
//           {task.company}
//         </p>

//         {/* TAGS */}
//         <div className="flex flex-wrap gap-2 mt-4">
//           {task.tags.map((tag, index) => (
//             <div
//               key={index}
//               className="px-2 py-1 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-300 text-[11px] flex items-center gap-1 border border-gray-200 dark:border-slate-700"
//             >
//               <Tag className="w-3 h-3" />
//               {tag}
//             </div>
//           ))}
//         </div>

//         {/* PROGRESS */}
//         <div className="mt-5">
//           <div className="flex items-center justify-between">
//             <p className="text-[12px] text-[#64748B]">
//               Progress
//             </p>

//             <p className="text-[12px] font-semibold text-[#64748B]">
//               {task.progress}%
//             </p>
//           </div>

//           <div className="w-full h-2 bg-gray-200 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
//             <div
//               className={`h-full rounded-full ${task.progressColor}`}
//               style={{
//                 width: `${task.progress}%`,
//               }}
//             />
//           </div>
//         </div>
//       </div>

//       {/* BOTTOM */}
//       <div className="mt-5">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-2 text-[#94A3B8] text-[12px]">
//             <div className="w-6 h-6 rounded-full border border-[#CBD5E1]" />

//             <Timer className="w-3 h-3" />

//             {task.time}
//           </div>

//           <div className="flex items-center gap-3 text-[#94A3B8] text-[12px]">
//             <div className="flex items-center gap-1">
//               <MessageCircle className="w-3.5 h-3.5" />
//               {task.comments}
//             </div>

//             <div className="flex items-center gap-1">
//               <Eye className="w-3.5 h-3.5" />
//               {task.users}
//             </div>
//           </div>
//         </div>

//         <div className="flex items-center gap-2 mt-5">
//           <button
//             onClick={() =>
//               navigate(`/task/${task.id}`, {
//                 state: task,
//               })
//             }

//             className="flex-1 h-[40px] rounded-xl border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 bg-white dark:bg-[#0F172A] font-semibold text-sm hover:bg-blue-50 hover:shadow-[0_0_25px_rgba(59,130,246,0.35)] hover:-translate-y-[2px] transition-all"
//           >
//             <div className="flex items-center justify-center gap-2">
//               View
//               <ArrowRight className="w-4 h-4" />
//             </div>
//           </button>

//           {task.button && (
//             <button
//               onClick={() => {
//                 if (task.buttonType === "take") {
//                   setSelectedTask(task);
//                   setShowTakeTaskModal(true);
//                 }
//               }}
//               className={`flex-1 h-[40px] rounded-xl text-sm font-semibold transition-all ${task.buttonType === "take"
//                 ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
//                 : "border border-[#D8B4FE] text-[#7C3AED] hover:bg-purple-50"
//                 }`}
//             >
//               ✧ {task.button}
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   );

//   /* ================================================= */
//   /* MAIN UI */
//   /* ================================================= */

//   return (

//     <DragDropContext onDragEnd={onDragEnd}>

//       <div
//         className="w-full min-h-screen bg-white dark:bg-[#101828] px-0 py-0 text-black dark:text-white overflow-x-hidden transition-all duration-300"
//       >
//         {/* ================================================= */}
//         {/* HEADER */}
//         {/* ================================================= */}

//         <div className="w-full flex items-start justify-between gap-6 flex-wrap">
//           <div className="flex items-start gap-4">
//             <div
//               className="
//     w-[64px] h-[64px]
//     rounded-[22px]
//     bg-gradient-to-br from-[#3B82F6] to-[#4F46E5]
//     flex items-center justify-center
//     shadow-[0_12px_30px_rgba(59,130,246,0.40)]
//   "
//             >
//               <UserRoundCheck
//                 className="w-[30px] h-[30px] text-white"
//                 strokeWidth={2.2}
//               />
//             </div>

//             <div className="flex flex-col justify-center">
//               <h1 className="text-[26px] leading-none font-bold text-gray-900 dark:text-white">
//                 Assigned to Me
//               </h1>

//               <p className="text-[15px] text-gray-500 dark:text-slate-300 font-medium mt-2 leading-none">
//                 Drag cards between columns to update status. Take unassigned tickets to start working.
//               </p>
//             </div>
//           </div>

//           <button className="h-[42px] px-5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#101828] flex items-center gap-2 text-gray-900 dark:text-white text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
//             <RotateCcw className="w-4 h-4" />
//             Reset
//           </button>
//         </div>

//         {/* ================================================= */}
//         {/* STATS CARDS */}
//         {/* ================================================= */}

//         <div className="w-full mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
//           {/* MY TASKS */}
//           <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all duration-300">
//             <div
//               className="
//     w-[52px] h-[52px]
//     rounded-[12px]
//     flex items-center justify-center
//     bg-[#EFF6FF]
//     shadow-[0_4px_12px_rgba(59,130,246,0.12)]
//   "
//             >
//               <UserCheck className="w-[28px] h-[28px] text-blue-600" />
//             </div>

//             <div>
//               <h2 className="text-[30px] font-bold text-blue-600 leading-none mt-3">
//                 {displayTasks.length}
//               </h2>

//               <p className="text-[17px] text-gray-500 dark:text-slate-300 mt-2 font-medium">
//                 My Tasks
//               </p>
//             </div>
//           </div>

//           {/* ACTIVE */}
//           <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all duration-300">
//             <div
//               className="
//     w-[52px] h-[52px]
//     rounded-[12px]
//     flex items-center justify-center
//     bg-[#EFF6FF]
//     shadow-[0_4px_12px_rgba(59,130,246,0.12)]
//   "
//             >
//               <Clock3 className="w-[28px] h-[28px] text-orange-500" />
//             </div>

//             <div>
//               <h2 className="text-[30px] font-bold text-orange-500 leading-none mt-2">
//                 {progressTasks.length}
//               </h2>

//               <p className="text-[17px] text-gray-500 dark:text-slate-300 mt-2 font-medium">
//                 Active
//               </p>
//             </div>
//           </div>

//           {/* CRITICAL */}
//           <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all duration-300">
//             <div
//               className="
//     w-[52px] h-[52px]
//     rounded-[12px]
//     flex items-center justify-center
//     bg-[#EFF6FF]
//     shadow-[0_4px_12px_rgba(59,130,246,0.12)]
//   "
//             >
//               <AlertCircle className="w-[28px] h-[28px] text-red-500" />
//             </div>

//             <div>
//               <h2 className="text-[30px] mt-2 font-bold text-red-500 leading-none">
//                 {criticalTasks.length}
//               </h2>

//               <p className="text-sm text-gray-500 dark:text-slate-300 mt-2 font-medium">
//                 Critical
//               </p>
//             </div>
//           </div>

//           {/* UNASSIGNED */}
//           <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all duration-300">
//             <div
//               className="
//     w-[52px] h-[52px]
//     rounded-[12px]
//     flex items-center justify-center
//     bg-[#EFF6FF]
//     shadow-[0_4px_12px_rgba(59,130,246,0.12)]
//   "
//             >
//               <Inbox className="w-[28px] h-[28px] text-slate-600" />
//             </div>

//             <div>
//               <h2 className="text-[30px] mt-2 font-bold text-slate-700 leading-none">
//                 1
//               </h2>

//               <p className="text-sm text-gray-500 dark:text-slate-300 mt-2 font-medium">
//                 Unassigned
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* ================================================= */}
//         {/* FILTERS */}
//         {/* ================================================= */}

//         <div className="w-full mt-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
//           <div className="flex flex-wrap items-center gap-3 w-full">
//             <button
//               onClick={() => setActiveTab("myTasks")}
//               className={`h-[54px] px-7 rounded-[18px] text-[16px] font-semibold transition-all duration-300 hover:shadow-[0_10px_30px_rgba(59,130,246,0.45)] hover:-translate-y-[2px] ${activeTab === "myTasks"
//                 ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.45)]"
//                 : "bg-white dark:bg-[#101828] text-gray-500 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-blue-50 hover:border-blue-200"
//                 }`}
//             >
//               My Tasks ({myTasks.length})
//             </button>

//             <button
//               onClick={() => setActiveTab("allTickets")}
//               className={`h-[54px] px-7 rounded-[18px] text-[16px] font-semibold transition-all duration-300 hover:shadow-[0_10px_30px_rgba(59,130,246,0.45)] hover:-translate-y-[2px] ${activeTab === "allTickets"
//                 ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.45)]"
//                 : "bg-white dark:bg-[#101828] text-gray-500 dark:text-slate-300 border border-gray-200 dark:border-slate-700 hover:bg-blue-50 hover:border-blue-200"
//                 }`}
//             >
//               All Tickets ({allTickets.length})
//             </button>
//             <div className="flex-1 min-w-[150px] h-[42px] rounded-xl bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 flex items-center gap-3 px-4 transition-all">
//               <Search className="w-4 h-4 text-[#94A3B8]" />

//               <input
//                 type="text"
//                 placeholder="Search tickets..."
//                 className="bg-transparent outline-none text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-400 w-full"
//               />
//             </div>
//           </div>

//           <button className="h-[48px] px-5 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#101828] flex items-center gap-3 text-gray-500 dark:text-slate-300 text-sm font-semibold transition-all">

//             <Filter className="w-5 h-5" />

//             <span>All Priorities</span>

//             <ChevronDown className="w-4 h-4" />
//           </button>
//         </div>

//         {/* ================================================= */}
//         {/* NOTE */}
//         {/* ================================================= */}

//         <div className="w-full min-h-[34px] mt-6 rounded-[14px] border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-500/10 px-3 flex items-center gap-2 transition-all">
//           <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
//             <Zap className="w-3 h-3 text-blue-600 fill-blue-600" />
//           </div>

//           <p className="text-[13px] font-medium text-blue-600">
//             Drag & drop ticket cards between columns to instantly update their
//             status.
//           </p>
//         </div>

//         {/* ================================================= */}
//         {/* SHOW BOARD ONLY IF TASKS EXIST */}
//         {/* ================================================= */}

//         {hasTasks ? (
//           <div className="w-full mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
//             {/* OPEN */}
//             <div className="rounded-[22px] border border-dashed border-gray-200 dark:border-slate-700 bg-transparent dark:bg-[#020817] p-3 transition-all">
//               <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 pb-3">
//                 <div className="flex items-center gap-2">
//                   <CircleDot className="w-4 h-4 text-blue-500 fill-blue-500" />

//                   <h2 className="text-blue-500 font-bold text-lg">
//                     Open
//                   </h2>
//                 </div>

//                 <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
//                   {openTasks.length}
//                 </div>
//               </div>

//               <Droppable droppableId="Pending">
//                 {(provided) => (
//                   <div
//                     ref={provided.innerRef}
//                     {...provided.droppableProps}
//                     className="mt-4 flex flex-col gap-4"
//                   >

//                     {openTasks.map((task, index) => {
//                       return (
//                         <Draggable
//                           key={task.id}
//                           draggableId={String(task.id)}
//                           index={index}
//                         >

//                           {(provided) => (
//                             <div
//                               ref={provided.innerRef}
//                               {...provided.draggableProps}
//                               {...provided.dragHandleProps}
//                             >

//                               <TicketCard task={task} />
//                             </div>
//                           )}
//                         </Draggable>
//                       );
//                     })}

//                     {provided.placeholder}
//                   </div>
//                 )}
//               </Droppable>

//             </div>

//             {/* IN PROGRESS */}
//             <div className="rounded-[22px] border border-dashed border-gray-200 dark:border-slate-700 bg-transparent dark:bg-[#020817] p-3 transition-all">
//               <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 pb-3">
//                 <div className="flex items-center gap-2">
//                   <CircleDot className="w-4 h-4 text-orange-500 fill-orange-500" />
//                   <h2 className="text-orange-500 font-bold text-lg">In Progress</h2>
//                 </div>
//                 <div className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold">
//                   {progressTasks.length}
//                 </div>
//               </div>

//               {/* ✅ FIXED: droppableId should be "InProgress" */}
//               <Droppable droppableId="InProgress">
//                 {(provided) => (
//                   <div
//                     ref={provided.innerRef}
//                     {...provided.droppableProps}
//                     className="mt-4 flex flex-col gap-4"
//                   >
//                     {progressTasks.map((task, index) => (
//                       <Draggable key={task.id} draggableId={String(task.id)} index={index}>
//                         {(provided) => (
//                           <div
//                             ref={provided.innerRef}
//                             {...provided.draggableProps}
//                             {...provided.dragHandleProps}
//                           >
//                             <TicketCard task={task} />
//                           </div>
//                         )}
//                       </Draggable>
//                     ))}
//                     {provided.placeholder}
//                   </div>
//                 )}
//               </Droppable>
//             </div>

//             {/* RESOLVED */}
//             <div className="rounded-[22px] border border-dashed border-gray-200 dark:border-slate-700 bg-transparent dark:bg-[#020817] p-3 transition-all">
//               <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 pb-3">
//                 <div className="flex items-center gap-2">
//                   <CircleDot className="w-4 h-4 text-green-500 fill-green-500" />

//                   <h2 className="text-green-500 font-bold text-lg">
//                     Resolved
//                   </h2>
//                 </div>

//                 <div className="w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
//                   {resolvedTasks.length}
//                 </div>
//               </div>

//               <Droppable droppableId="Completed">
//                 {(provided) => (
//                   <div
//                     ref={provided.innerRef}
//                     {...provided.droppableProps}
//                     className="mt-4 flex flex-col gap-4"
//                   >

//                     {resolvedTasks.map((task, index) => {
//                       return (
//                         <Draggable
//                           key={task.id}
//                           draggableId={String(task.id)}
//                           index={index}
//                         >

//                           {(provided) => (
//                             <div
//                               ref={provided.innerRef}
//                               {...provided.draggableProps}
//                               {...provided.dragHandleProps}
//                             >

//                               <TicketCard task={task} />
//                             </div>
//                           )}
//                         </Draggable>
//                       );
//                     })}

//                     {provided.placeholder}

//                   </div>
//                 )}
//               </Droppable>
//             </div>

//           </div>

//         ) : (
//           /* ================================================= */
//           /* NO TICKETS UI */
//           /* ================================================= */
//           <div className="w-full min-h-[284px] mt-10 flex flex-col items-center justify-center">
//             <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center">
//               <UserRoundCheck className="w-12 h-12 text-blue-500" />
//             </div>

//             <h2 className="text-[34px] font-bold text-[#0F172A] mt-6">
//               No tickets found
//             </h2>

//             <p className="text-center text-[#64748B] text-[15px] mt-3 leading-7 max-w-[540px]">
//               No tickets are assigned to you yet. Switch to
//               "All Tickets" to browse and take tasks.
//             </p>

//             <button className="mt-8 h-[52px] px-8 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold shadow-lg hover:scale-105 transition-all">
//               Browse All Tickets
//             </button>
//           </div>
//         )}

//         {/* TAKE TASK MODAL */}
//         {showTakeTaskModal && (
//           <TakeTaskPopup
//             onClose={() => setShowTakeTaskModal(false)}
//             onConfirm={() => {
//               setShowTakeTaskModal(false);
//             }}
//           />
//         )}

//       </div>
//     </DragDropContext>
//   );
// }


import {
  AlertCircle,
  Clock3,
  Inbox,
  RotateCcw,
  Search,
  UserCheck,
  UserRoundCheck,
  ChevronDown,
  Tag,
  Timer,
  Filter,
  ArrowRight,
  MessageCircle,
  Eye,
  Zap,
  CircleDot,
} from "lucide-react";

import { useState, useEffect } from "react";
import api from "../../../utils/axiosConfig";
import { useNavigate } from "react-router-dom";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
import TakeTaskPopup from "./TakeTaskPopup";

export default function AssignedToMe() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("myTasks");
  const [showTakeTaskModal, setShowTakeTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      const res = await api.get("/my-tasks/");
      console.log("TASK RESPONSE:", res.data);

      const formatted = res.data.map((ticket) => ({
        id: ticket.ticket_id,
        title: ticket.issue_title,
        priority: ticket.priority,
        status: ticket.status,
        description: ticket.description,
        created_at: ticket.created_at,
        attachments: ticket.attachments || [],
        company: "Support Hub",
        time: "Recently",
        tags: ["ticket"],
        comments: 0,
        users: 1,
        priorityColor:
          ticket.priority === "high"
            ? "bg-orange-50 text-orange-600 border border-orange-200"
            : ticket.priority === "critical"
            ? "bg-red-50 text-red-600 border border-red-200"
            : ticket.priority === "medium"
            ? "bg-blue-50 text-blue-600 border border-blue-200"
            : "bg-green-50 text-green-600 border border-green-200",
        progress:
          ticket.status === "Pending"
            ? 25
            : ticket.status === "InProgress"
            ? 75
            : 100,
        borderColor:
          ticket.priority === "high"
            ? "border-orange-500"
            : ticket.priority === "critical"
            ? "border-red-500"
            : ticket.priority === "medium"
            ? "border-blue-500"
            : "border-green-500",
        progressColor:
          ticket.status === "Completed"
            ? "bg-green-500"
            : ticket.status === "InProgress"
            ? "bg-orange-500"
            : "bg-blue-500",
      }));

      setTasks(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  const onDragEnd = async (result) => {
    setIsDragging(false);

    const { destination, source, draggableId } = result;

    console.log("=== DRAG END DEBUG ===");
    console.log("Destination:", destination);
    console.log("Source:", source);
    console.log("DraggableId:", draggableId);

    if (!destination) {
      console.log("No destination - drag cancelled");
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      console.log("Dropped in same place - no change");
      return;
    }

    let newStatus = "";
    if (destination.droppableId === "Pending") {
      newStatus = "Pending";
    } else if (destination.droppableId === "InProgress") {
      newStatus = "InProgress";
    } else if (destination.droppableId === "Completed") {
      newStatus = "Completed";
    }

    console.log("New Status:", newStatus);

    if (!newStatus) {
      console.error("Invalid destination:", destination.droppableId);
      return;
    }

    // Optimistically update UI
    const updatedTasks = tasks.map(task => {
      if (String(task.id) === draggableId) {
        return { ...task, status: newStatus };
      }
      return task;
    });
    setTasks(updatedTasks);

    try {
      await api.put(`/tickets/${draggableId}`, null, {
        params: { status: newStatus }
      });
      console.log("Status updated successfully");
      await fetchMyTasks();
    } catch (err) {
      console.error("Error updating status:", err);
      await fetchMyTasks();
    }
  };

  const onDragStart = () => {
    setIsDragging(true);
  };

  const myTasks = tasks;
  const allTickets = tasks;
  const displayTasks = activeTab === "myTasks" ? myTasks : allTickets;

  const openTasks = displayTasks.filter((task) => task.status === "Pending");
  const progressTasks = displayTasks.filter((task) => task.status === "InProgress");
  const resolvedTasks = displayTasks.filter((task) => task.status === "Completed");
  const criticalTasks = displayTasks.filter((task) => task.priority === "critical");
  const hasTasks = displayTasks.length > 0;

  // Check if @hello-pangea/dnd is installed
  useEffect(() => {
    const checkDependency = async () => {
      try {
        await import("@hello-pangea/dnd");
        console.log("✅ @hello-pangea/dnd is installed");
      } catch (e) {
        console.error("❌ @hello-pangea/dnd is NOT installed. Run: npm install @hello-pangea/dnd");
      }
    };
    checkDependency();
  }, []);

  const TicketCard = ({ task }) => (
    <div
      className={`w-full min-h-[265px] rounded-2xl border ${task.borderColor} bg-white dark:bg-[#0F172A] p-4 flex flex-col justify-between shadow-sm dark:border-slate-700 transition-all ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{
        width: "304.328125px",
        minHeight: "265.25px",
        borderRadius: "16px",
        padding: "16px",
      }}
    >
      {/* TOP */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-[#94A3B8] font-semibold">{task.id}</span>
          <div className={`px-3 py-1 rounded-full text-[11px] font-semibold ${task.priorityColor}`}>
            ● {task.priority}
          </div>
        </div>
        <h2 className="mt-4 text-[13px] leading-7 font-bold text-gray-900 dark:text-white">
          {task.title}
        </h2>
        <p className="text-[14px] text-gray-500 dark:text-slate-400 mt-1">{task.company}</p>

        {/* TAGS */}
        <div className="flex flex-wrap gap-2 mt-4">
          {task.tags.map((tag, index) => (
            <div key={index} className="px-2 py-1 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-300 text-[11px] flex items-center gap-1 border border-gray-200 dark:border-slate-700">
              <Tag className="w-3 h-3" />
              {tag}
            </div>
          ))}
        </div>

        {/* PROGRESS */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#64748B]">Progress</p>
            <p className="text-[12px] font-semibold text-[#64748B]">{task.progress}%</p>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div className={`h-full rounded-full ${task.progressColor}`} style={{ width: `${task.progress}%` }} />
          </div>
        </div>
      </div>

      {/* BOTTOM */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#94A3B8] text-[12px]">
            <div className="w-6 h-6 rounded-full border border-[#CBD5E1]" />
            <Timer className="w-3 h-3" />
            {task.time}
          </div>
          <div className="flex items-center gap-3 text-[#94A3B8] text-[12px]">
            <div className="flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5" />
              {task.comments}
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {task.users}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-5">
          <button
            onClick={() => navigate(`/task/${task.id}`, { state: task })}
            className="flex-1 h-[40px] rounded-xl border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 bg-white dark:bg-[#0F172A] font-semibold text-sm hover:bg-blue-50 hover:shadow-[0_0_25px_rgba(59,130,246,0.35)] hover:-translate-y-[2px] transition-all"
          >
            <div className="flex items-center justify-center gap-2">
              View <ArrowRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <DragDropContext onDragEnd={onDragEnd} onDragStart={onDragStart}>
      <div className="w-full min-h-screen bg-white dark:bg-[#101828] px-0 py-0 text-black dark:text-white overflow-x-hidden transition-all duration-300">

        {/* HEADER */}
        <div className="w-full flex items-start justify-between gap-6 flex-wrap">
          <div className="flex items-start gap-4">
            <div className="w-[64px] h-[64px] rounded-[22px] bg-gradient-to-br from-[#3B82F6] to-[#4F46E5] flex items-center justify-center shadow-[0_12px_30px_rgba(59,130,246,0.40)]">
              <UserRoundCheck className="w-[30px] h-[30px] text-white" />
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-[26px] leading-none font-bold text-gray-900 dark:text-white">Assigned to Me</h1>
              <p className="text-[15px] text-gray-500 dark:text-slate-300 font-medium mt-2 leading-none">
                Drag cards between columns to update status.
              </p>
            </div>
          </div>
          <button className="h-[42px] px-5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#101828] flex items-center gap-2 text-gray-900 dark:text-white text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>

        {/* STATS CARDS */}
        <div className="w-full mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {/* MY TASKS */}
          <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all">
            <div className="w-[52px] h-[52px] rounded-[12px] flex items-center justify-center bg-[#EFF6FF] shadow-[0_4px_12px_rgba(59,130,246,0.12)]">
              <UserCheck className="w-[28px] h-[28px] text-blue-600" />
            </div>
            <div>
              <h2 className="text-[30px] font-bold text-blue-600 leading-none mt-3">{displayTasks.length}</h2>
              <p className="text-[17px] text-gray-500 dark:text-slate-300 mt-2 font-medium">My Tasks</p>
            </div>
          </div>

          {/* ACTIVE */}
          <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all">
            <div className="w-[52px] h-[52px] rounded-[12px] flex items-center justify-center bg-[#EFF6FF] shadow-[0_4px_12px_rgba(59,130,246,0.12)]">
              <Clock3 className="w-[28px] h-[28px] text-orange-500" />
            </div>
            <div>
              <h2 className="text-[30px] font-bold text-orange-500 leading-none mt-2">{progressTasks.length}</h2>
              <p className="text-[17px] text-gray-500 dark:text-slate-300 mt-2 font-medium">Active</p>
            </div>
          </div>

          {/* CRITICAL */}
          <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all">
            <div className="w-[52px] h-[52px] rounded-[12px] flex items-center justify-center bg-[#EFF6FF] shadow-[0_4px_12px_rgba(59,130,246,0.12)]">
              <AlertCircle className="w-[28px] h-[28px] text-red-500" />
            </div>
            <div>
              <h2 className="text-[30px] mt-2 font-bold text-red-500 leading-none">{criticalTasks.length}</h2>
              <p className="text-sm text-gray-500 dark:text-slate-300 mt-2 font-medium">Critical</p>
            </div>
          </div>

          {/* UNASSIGNED */}
          <div className="w-full h-[138px] rounded-[24px] border bg-white dark:bg-[#101828] border-gray-200 dark:border-slate-700 px-6 py-5 flex flex-col justify-between shadow-sm hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all">
            <div className="w-[52px] h-[52px] rounded-[12px] flex items-center justify-center bg-[#EFF6FF] shadow-[0_4px_12px_rgba(59,130,246,0.12)]">
              <Inbox className="w-[28px] h-[28px] text-slate-600" />
            </div>
            <div>
              <h2 className="text-[30px] mt-2 font-bold text-slate-700 leading-none">0</h2>
              <p className="text-sm text-gray-500 dark:text-slate-300 mt-2 font-medium">Unassigned</p>
            </div>
          </div>
        </div>

        {/* FILTERS */}
        <div className="w-full mt-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full">
            <button
              onClick={() => setActiveTab("myTasks")}
              className={`h-[54px] px-7 rounded-[18px] text-[16px] font-semibold transition-all ${activeTab === "myTasks"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.45)]"
                : "bg-white dark:bg-[#101828] text-gray-500 dark:text-slate-300 border border-gray-200 dark:border-slate-700"
              }`}
            >
              My Tasks ({myTasks.length})
            </button>
            <button
              onClick={() => setActiveTab("allTickets")}
              className={`h-[54px] px-7 rounded-[18px] text-[16px] font-semibold transition-all ${activeTab === "allTickets"
                ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.45)]"
                : "bg-white dark:bg-[#101828] text-gray-500 dark:text-slate-300 border border-gray-200 dark:border-slate-700"
              }`}
            >
              All Tickets ({allTickets.length})
            </button>
            <div className="flex-1 min-w-[150px] h-[42px] rounded-xl bg-white dark:bg-[#101828] border border-gray-200 dark:border-slate-700 flex items-center gap-3 px-4">
              <Search className="w-4 h-4 text-[#94A3B8]" />
              <input type="text" placeholder="Search tickets..." className="bg-transparent outline-none text-sm text-gray-900 dark:text-white w-full" />
            </div>
          </div>
          <button className="h-[48px] px-5 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-[#101828] flex items-center gap-3 text-gray-500 dark:text-slate-300 text-sm font-semibold">
            <Filter className="w-5 h-5" />
            <span>All Priorities</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        {/* NOTE */}
        <div className="w-full min-h-[34px] mt-6 rounded-[14px] border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-500/10 px-3 flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
            <Zap className="w-3 h-3 text-blue-600 fill-blue-600" />
          </div>
          <p className="text-[13px] font-medium text-blue-600">Drag & drop ticket cards between columns to instantly update their status.</p>
        </div>

        {/* BOARD */}
        {hasTasks ? (
          <div className="w-full mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* OPEN Column */}
            <div className="rounded-[22px] border border-dashed border-gray-200 dark:border-slate-700 bg-transparent dark:bg-[#020817] p-3">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 pb-3">
                <div className="flex items-center gap-2">
                  <CircleDot className="w-4 h-4 text-blue-500 fill-blue-500" />
                  <h2 className="text-blue-500 font-bold text-lg">Open</h2>
                </div>
                <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                  {openTasks.length}
                </div>
              </div>
              <Droppable droppableId="Pending">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="mt-4 flex flex-col gap-4 min-h-[200px]">
                    {openTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                        {(provided) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                            <TicketCard task={task} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>

            {/* IN PROGRESS Column */}
            <div className="rounded-[22px] border border-dashed border-gray-200 dark:border-slate-700 bg-transparent dark:bg-[#020817] p-3">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 pb-3">
                <div className="flex items-center gap-2">
                  <CircleDot className="w-4 h-4 text-orange-500 fill-orange-500" />
                  <h2 className="text-orange-500 font-bold text-lg">In Progress</h2>
                </div>
                <div className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold">
                  {progressTasks.length}
                </div>
              </div>
              <Droppable droppableId="InProgress">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="mt-4 flex flex-col gap-4 min-h-[200px]">
                    {progressTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                        {(provided) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                            <TicketCard task={task} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>

            {/* RESOLVED Column */}
            <div className="rounded-[22px] border border-dashed border-gray-200 dark:border-slate-700 bg-transparent dark:bg-[#020817] p-3">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-slate-700 pb-3">
                <div className="flex items-center gap-2">
                  <CircleDot className="w-4 h-4 text-green-500 fill-green-500" />
                  <h2 className="text-green-500 font-bold text-lg">Resolved</h2>
                </div>
                <div className="w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
                  {resolvedTasks.length}
                </div>
              </div>
              <Droppable droppableId="Completed">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="mt-4 flex flex-col gap-4 min-h-[200px]">
                    {resolvedTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                        {(provided) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                            <TicketCard task={task} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          </div>
        ) : (
          <div className="w-full min-h-[284px] mt-10 flex flex-col items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center">
              <UserRoundCheck className="w-12 h-12 text-blue-500" />
            </div>
            <h2 className="text-[34px] font-bold text-[#0F172A] mt-6">No tickets found</h2>
            <p className="text-center text-[#64748B] text-[15px] mt-3 leading-7 max-w-[540px]">
              No tickets are assigned to you yet.
            </p>
          </div>
        )}

        {/* TAKE TASK MODAL */}
        {showTakeTaskModal && (
          <TakeTaskPopup
            onClose={() => setShowTakeTaskModal(false)}
            onConfirm={() => setShowTakeTaskModal(false)}
          />
        )}
      </div>
    </DragDropContext>
  );
}