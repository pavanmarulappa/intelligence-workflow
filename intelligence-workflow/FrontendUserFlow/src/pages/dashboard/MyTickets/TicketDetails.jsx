// import React, { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import {
//   ArrowLeft, Clock, MessageCircle, Paperclip,
//   Send, User, Mail, Calendar, Tag, AlertCircle,
//   CheckCircle, Clock as ClockIcon, Flag, Download,
//   Loader2
// } from "lucide-react";
// import toast from "react-hot-toast";
// import api from "../../../utils/axiosConfig";

// export default function TicketDetails() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [ticket, setTicket] = useState(null);
//   const [comments, setComments] = useState([]);
//   const [newComment, setNewComment] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [activeTab, setActiveTab] = useState("comments");
//   const [commentCount, setCommentCount] = useState(0);

//   useEffect(() => {
//     fetchTicketDetails();
//     fetchComments();
//     fetchCommentCount();
//   }, [id]);

//   const fetchTicketDetails = async () => {
//     try {
//       const response = await api.get(`/tickets/${id}`);
//       setTicket(response.data);
//     } catch (error) {
//       console.error("Error fetching ticket:", error);
//       toast.error("Failed to load ticket details");
//       navigate("/my-tickets");
//     }
//   };

//   const fetchComments = async () => {
//     try {
//       const response = await api.get(`/tickets/${id}/comments`);
//       setComments(response.data);
//     } catch (error) {
//       console.error("Error fetching comments:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchCommentCount = async () => {
//     try {
//       const response = await api.get(`/tickets/${id}/comments/count`);
//       setCommentCount(response.data.comments_count);
//     } catch (error) {
//       console.error("Error fetching comment count:", error);
//     }
//   };

//   const handleAddComment = async () => {
//     if (!newComment.trim()) {
//       toast.error("Please enter a comment");
//       return;
//     }

//     setSubmitting(true);
//     try {
//       await api.post(`/tickets/${id}/comments`, { comment: newComment });
//       toast.success("Comment added successfully");
//       setNewComment("");
//       fetchComments();
//       fetchCommentCount();
//     } catch (error) {
//       console.error("Error adding comment:", error);
//       toast.error(error.response?.data?.detail || "Failed to add comment");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return "Unknown";
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       month: 'long',
//       day: 'numeric',
//       year: 'numeric',
//       hour: 'numeric',
//       minute: '2-digit',
//       hour12: true
//     });
//   };

//   const getTimeAgo = (dateString) => {
//     if (!dateString) return "Just now";
//     const date = new Date(dateString);
//     const now = new Date();
//     const diffMs = now - date;
//     const diffMins = Math.floor(diffMs / 60000);
//     const diffHours = Math.floor(diffMs / 3600000);
//     const diffDays = Math.floor(diffMs / 86400000);

//     if (diffMins < 1) return "Just now";
//     if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
//     if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
//     return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
//   };

//   const getPriorityColor = (priority) => {
//     const colors = {
//       HIGH: "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300",
//       CRITICAL: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/20 dark:text-orange-300",
//       MEDIUM: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-300",
//       LOW: "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-300"
//     };
//     return colors[priority?.toUpperCase()] || "bg-gray-100 text-gray-700 border-gray-200";
//   };

//   const getStatusColor = (status) => {
//     const colors = {
//       "Open": "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-300",
//       "Pending": "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-300",
//       "InProgress": "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-300",
//       "Completed": "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-300",
//       "Resolved": "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-300"
//     };
//     return colors[status] || "bg-gray-100 text-gray-700 border-gray-200";
//   };

//   if (loading) {
//     return (
//       <div className="w-full min-h-screen bg-[#f5f7fb] dark:bg-[#101828] flex items-center justify-center">
//         <div className="text-center">
//           <Loader2 size={48} className="animate-spin text-blue-500 mx-auto mb-4" />
//           <p className="text-gray-500 dark:text-gray-400">Loading ticket details...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!ticket) {
//     return (
//       <div className="w-full min-h-screen bg-[#f5f7fb] dark:bg-[#101828] flex items-center justify-center">
//         <div className="text-center">
//           <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
//           <p className="text-gray-500 dark:text-gray-400">Ticket not found</p>
//           <button
//             onClick={() => navigate("/my-tickets")}
//             className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
//           >
//             Back to Tickets
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="w-full min-h-screen bg-[#f5f7fb] dark:bg-[#101828] p-6 font-inter">
//       {/* Back Button */}
//       <button
//         onClick={() => navigate(-1)}
//         className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition"
//       >
//         <ArrowLeft size={20} />
//         <span>Back to Tickets</span>
//       </button>

//       <div className="max-w-6xl mx-auto">
//         {/* Ticket Header */}
//         <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 mb-6">
//           <div className="flex justify-between items-start flex-wrap gap-4 mb-4">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
//                 {ticket.issue_title || "Untitled Ticket"}
//               </h1>
//               <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
//                 Ticket #{ticket.id} • Created {formatDate(ticket.created_at)}
//               </p>
//             </div>
//             <div className="flex gap-2 flex-wrap">
//               <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
//                 <Flag size={12} className="inline mr-1" />
//                 {ticket.priority?.toUpperCase() || "MEDIUM"}
//               </span>
//               <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(ticket.status)}`}>
//                 {ticket.status === "InProgress" ? "In Progress" : ticket.status || "Open"}
//               </span>
//             </div>
//           </div>

//           {/* Ticket Info Grid */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
//             <div className="flex items-center gap-3">
//               <Tag size={18} className="text-gray-400" />
//               <div>
//                 <p className="text-xs text-gray-400">Product</p>
//                 <p className="text-sm font-medium text-gray-900 dark:text-white">{ticket.product || "General"}</p>
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               <User size={18} className="text-gray-400" />
//               <div>
//                 <p className="text-xs text-gray-400">Created By</p>
//                 <p className="text-sm font-medium text-gray-900 dark:text-white">
//                   {ticket.created_by?.full_name || "Unknown User"}
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               <Calendar size={18} className="text-gray-400" />
//               <div>
//                 <p className="text-xs text-gray-400">Last Updated</p>
//                 <p className="text-sm font-medium text-gray-900 dark:text-white">
//                   {formatDate(ticket.updated_at || ticket.created_at)}
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               <MessageCircle size={18} className="text-gray-400" />
//               <div>
//                 <p className="text-xs text-gray-400">Comments</p>
//                 <p className="text-sm font-medium text-gray-900 dark:text-white">{commentCount}</p>
//               </div>
//             </div>
//           </div>

//           {/* Description */}
//           {ticket.description && (
//             <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
//               <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</h3>
//               <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
//                 {ticket.description}
//               </p>
//             </div>
//           )}

//           {/* Attachment */}
//           {ticket.screenshot && (
//             <div className="mt-4 flex items-center gap-3">
//               <a
//                 href={`http://localhost:8000${ticket.screenshot}`}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
//               >
//                 <Paperclip size={14} />
//                 View Attachment
//               </a>

//               <a
//                 href={`http://localhost:8000${ticket.screenshot}`}
//                 download
//                 className="inline-flex items-center gap-2 text-sm text-green-600 dark:text-green-400 hover:underline"
//               >
//                 <Download size={14} />
//                 Download
//               </a>
//             </div>
//           )}
//         </div>

//         {/* Comments Section */}
//         <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
//           {/* Tabs */}
//           <div className="border-b border-gray-200 dark:border-gray-700 px-6">
//             <div className="flex gap-6">
//               <button
//                 onClick={() => setActiveTab("comments")}
//                 className={`py-4 text-sm font-medium transition relative ${
//                   activeTab === "comments"
//                     ? "text-blue-600 dark:text-blue-400"
//                     : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
//                 }`}
//               >
//                 Comments ({commentCount})
//                 {activeTab === "comments" && (
//                   <motion.div
//                     layoutId="activeTab"
//                     className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
//                   />
//                 )}
//               </button>
//               <button
//                 onClick={() => setActiveTab("activity")}
//                 className={`py-4 text-sm font-medium transition relative ${
//                   activeTab === "activity"
//                     ? "text-blue-600 dark:text-blue-400"
//                     : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
//                 }`}
//               >
//                 Activity
//                 {activeTab === "activity" && (
//                   <motion.div
//                     layoutId="activeTab"
//                     className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
//                   />
//                 )}
//               </button>
//             </div>
//           </div>

//           {/* Comments List */}
//           {activeTab === "comments" && (
//             <div className="p-6">
//               {/* Add Comment */}
//               <div className="mb-6">
//                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                   Add a comment
//                 </label>
//                 <div className="flex gap-3">
//                   <textarea
//                     value={newComment}
//                     onChange={(e) => setNewComment(e.target.value)}
//                     placeholder="Write your comment here..."
//                     rows="3"
//                     className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-[#1F2937] text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />
//                 </div>
//                 <div className="flex justify-end mt-3">
//                   <button
//                     onClick={handleAddComment}
//                     disabled={submitting}
//                     className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition disabled:opacity-50"
//                   >
//                     {submitting ? (
//                       <Loader2 size={16} className="animate-spin" />
//                     ) : (
//                       <Send size={16} />
//                     )}
//                     Post Comment
//                   </button>
//                 </div>
//               </div>

//               {/* Comments List */}
//               <div className="space-y-6">
//                 {comments.length === 0 ? (
//                   <div className="text-center py-8">
//                     <MessageCircle size={48} className="text-gray-300 dark:text-gray-600 mx-auto mb-3" />
//                     <p className="text-gray-500 dark:text-gray-400">No comments yet. Be the first to comment!</p>
//                   </div>
//                 ) : (
//                   comments.map((comment, index) => (
//                     <motion.div
//                       key={comment.id || index}
//                       initial={{ opacity: 0, y: 20 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       transition={{ delay: index * 0.05 }}
//                       className="flex gap-4 p-4 bg-gray-50 dark:bg-[#1F2937] rounded-xl"
//                     >
//                       <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
//                         {comment.user_name?.charAt(0) || "U"}
//                       </div>
//                       <div className="flex-1">
//                         <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
//                           <div>
//                             <span className="font-semibold text-gray-900 dark:text-white">
//                               {comment.user_name || "Unknown User"}
//                             </span>
//                             <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
//                               {comment.user_email}
//                             </span>
//                           </div>
//                           <div className="flex items-center gap-2 text-xs text-gray-400">
//                             <ClockIcon size={12} />
//                             <span>{getTimeAgo(comment.created_at)}</span>
//                           </div>
//                         </div>
//                         <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
//                           {comment.comment}
//                         </p>
//                       </div>
//                     </motion.div>
//                   ))
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Activity Tab */}
//           {activeTab === "activity" && (
//             <div className="p-6">
//               <div className="space-y-4">
//                 <div className="flex gap-4 p-4 bg-gray-50 dark:bg-[#1F2937] rounded-xl">
//                   <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center">
//                     <CheckCircle size={20} className="text-green-600 dark:text-green-400" />
//                   </div>
//                   <div>
//                     <p className="text-sm text-gray-700 dark:text-gray-300">
//                       Ticket created by <span className="font-semibold">{ticket.created_by?.full_name || "User"}</span>
//                     </p>
//                     <p className="text-xs text-gray-400 mt-1">{getTimeAgo(ticket.created_at)}</p>
//                   </div>
//                 </div>
//                 {comments.map((comment, index) => (
//                   <div key={comment.id || index} className="flex gap-4 p-4 bg-gray-50 dark:bg-[#1F2937] rounded-xl">
//                     <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center">
//                       <MessageCircle size={20} className="text-blue-600 dark:text-blue-400" />
//                     </div>
//                     <div>
//                       <p className="text-sm text-gray-700 dark:text-gray-300">
//                         <span className="font-semibold">{comment.user_name || "User"}</span> added a comment
//                       </p>
//                       <p className="text-xs text-gray-400 mt-1">{getTimeAgo(comment.created_at)}</p>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }


import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Paperclip,
  MessageCircle,
  FileText,
  ChevronDown,
  AlertCircle,
  Send,
  ArrowLeft
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../../utils/axiosConfig";

import pdfIcon from "../../../assets/dashboard/pdf.png";
import profile from "../../../assets/dashboard/profile.jpg";
import profilethree from "../../../assets/dashboard/profilethree.jpg";

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const [attachmentCount, setAttachmentCount] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);

  // ✅ Helper function to get user initials
  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // ✅ Helper function to get user avatar with error handling
  const getUserAvatar = (user, fallbackImage = profile) => {
    if (!user) return fallbackImage;

    // If user has an image URL, use it
    if (user.image) {
      return user.image;
    }

    // Return fallback
    return fallbackImage;
  };

  // ✅ Helper function to render user avatar
  const renderUserAvatar = (user, size = "w-10 h-10", gradient = "from-blue-500 to-indigo-500") => {
    if (!user) {
      return (
        <div className={`${size} rounded-full bg-gradient-to-r ${gradient} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
          U
        </div>
      );
    }

    // If image exists, show it with error handling
    if (user.image) {
      return (
        <img
          src={user.image}
          className={`${size} rounded-full object-cover flex-shrink-0`}
          alt={user.full_name || "User"}
          onError={(e) => {
            // If image fails to load, replace with initials
            e.target.style.display = 'none';
            const parent = e.target.parentElement;
            const initials = getUserInitials(user.full_name);
            const fallbackDiv = document.createElement('div');
            fallbackDiv.className = `${size} rounded-full bg-gradient-to-r ${gradient} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`;
            fallbackDiv.textContent = initials;
            parent.appendChild(fallbackDiv);
          }}
        />
      );
    }

    // No image - show initials
    return (
      <div className={`${size} rounded-full bg-gradient-to-r ${gradient} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
        {getUserInitials(user.full_name)}
      </div>
    );
  };

  useEffect(() => {
    if (id && id !== "undefined") {
      fetchTicketDetails();
      fetchComments();
      fetchCommentCount();
    } else {
      toast.error("Invalid ticket ID");
      navigate("/my-tickets");
    }
  }, [id]);

  const fetchTicketDetails = async () => {
    try {
      const response = await api.get(`/tickets/${id}`);
      console.log("Ticket details:", response.data);
      console.log("Created by:", response.data.created_by);
      console.log("Assigned engineer:", response.data.assigned_engineer);
      setTicket(response.data);
      setAttachmentCount(response.data.screenshot ? 1 : 0);
    } catch (error) {
      console.error("Error fetching ticket:", error);
      toast.error("Failed to load ticket details");
      navigate("/my-tickets");
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/tickets/${id}/comments`);

      console.log("=== COMMENTS DATA ===");
      console.log(JSON.stringify(response.data, null, 2));

      setComments(response.data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };
  const fetchCommentCount = async () => {
    try {
      const response = await api.get(`/tickets/${id}/comments/count`);
      setCommentCount(response.data.comments_count);
    } catch (error) {
      console.error("Error fetching comment count:", error);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/tickets/${id}/comments`, { comment: newComment });
      toast.success("Comment added successfully");
      setNewComment("");
      fetchComments();
      fetchCommentCount();
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error(error.response?.data?.detail || "Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPriorityStyles = (priority) => {
    const styles = {
      HIGH: { bg: "bg-yellow-100", text: "text-amber-700", dot: "bg-yellow-500", label: "HIGH" },
      CRITICAL: { bg: "bg-red-100", text: "text-red-700", dot: "bg-red-500", label: "CRITICAL" },
      MEDIUM: { bg: "bg-blue-100", text: "text-blue-700", dot: "bg-blue-500", label: "MEDIUM" },
      LOW: { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500", label: "LOW" }
    };
    return styles[priority?.toUpperCase()] || styles.MEDIUM;
  };

  const getStatusStyles = (status) => {
    const styles = {
      "Open": { bg: "bg-blue-100", text: "text-blue-600", dot: "bg-blue-500", label: "Open" },
      "Pending": { bg: "bg-blue-100", text: "text-blue-600", dot: "bg-blue-500", label: "Open" },
      "InProgress": { bg: "bg-yellow-100", text: "text-amber-700", dot: "bg-yellow-500", label: "In Progress" },
      "Completed": { bg: "bg-green-100", text: "text-green-600", dot: "bg-green-500", label: "Resolved" },
      "Resolved": { bg: "bg-green-100", text: "text-green-600", dot: "bg-green-500", label: "Resolved" }
    };
    return styles[status] || { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-500", label: status };
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-[#f5f7fb] dark:bg-[#101828] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading ticket details...</p>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="w-full min-h-screen bg-[#f5f7fb] dark:bg-[#101828] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <p className="text-gray-500 dark:text-gray-400">Ticket not found</p>
          <button
            onClick={() => navigate("/my-tickets")}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Back to Tickets
          </button>
        </div>
      </div>
    );
  }

  const priorityStyle = getPriorityStyles(ticket.priority);
  const statusStyle = getStatusStyles(ticket.status);

  return (
    <div className="w-full min-h-screen bg-[#f5f7fb] dark:bg-[#101828] px-2 xl:px-6 2xl:px-12 py-3 font-inter dark:[&_svg]:text-[#99A1AF]">
      {/* HEADER */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
        >
          <ArrowLeft size={16} />
          <span className="font-medium">My Tickets</span>
        </button>
        <span>/</span>
        <span className="text-gray-900 dark:text-white font-medium">
          {ticket.issue_title || "Ticket Details"}
        </span>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 w-full max-w-[1800px] 2xl:max-w-[2200px] mx-auto">
        {/* ================= LEFT ================= */}
        <div className="w-full xl:w-[68%] flex flex-col gap-6">
          {/* TOP CARD */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-6 shadow-sm"
          >
            <div className="flex justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`flex items-center gap-1 text-[11px] px-3 py-1 rounded-full ${priorityStyle.bg} ${priorityStyle.text} border`}>
                    <span className={`w-2 h-2 ${priorityStyle.dot} rounded-full`}></span>
                    {priorityStyle.label}
                  </span>
                  <span className={`flex items-center gap-1 text-[11px] px-3 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                    <span className={`w-2 h-2 ${statusStyle.dot} rounded-full`}></span>
                    {statusStyle.label}
                  </span>
                </div>
                <h2 className="text-[22px] font-semibold text-gray-900 dark:text-white">
                  {ticket.issue_title || "Untitled Ticket"}
                </h2>
                <p className="text-sm text-gray-400 dark:text-gray-400 mt-1">
                  {ticket.department} • {ticket.project}
                </p>
              </div>
              <span className="text-sm text-gray-400 dark:text-gray-400">#{ticket.id}</span>
            </div>
          </motion.div>

          {/* DESCRIPTION */}
          <motion.div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={16} />
              <h3 className="font-semibold text-gray-900 dark:text-white">Description</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-[#99A1AF] leading-relaxed">
              {ticket.description || "No description provided"}
            </p>
          </motion.div>

          {/* ATTACHMENTS */}
          {ticket.screenshot && (
            <motion.div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                  <Paperclip size={16} /> Attachments
                </h3>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 dark:text-gray-900 font-medium">
                  {attachmentCount}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 border border-gray-200 dark:border-gray-700 rounded-xl p-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-red-50">
                    <img src={pdfIcon} className="w-5 h-5" alt="pdf" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {ticket.screenshot?.split('/').pop() || "attachment"}
                    </p>
                    <div className="flex gap-3 mt-1">
                      <a
                        href={`/${ticket.screenshot}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        View
                      </a>
                      <button
                        onClick={async () => {
                          try {
                            const response = await api.get(`/tickets/${id}/download`, {
                              responseType: 'blob'
                            });
                            let filename = ticket.screenshot?.split('/').pop() || 'download';
                            const blob = new Blob([response.data]);
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = filename;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                            toast.success('Download started');
                          } catch (error) {
                            console.error('Download failed:', error);
                            toast.error('Failed to download file');
                          }
                        }}
                        className="text-xs text-green-600 dark:text-green-400 hover:underline"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* COMMENTS */}
          <motion.div className="bg-white dark:bg-[#101828] border border-gray-200 dark:border-gray-700 rounded-[16px] p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                <MessageCircle size={16} /> Comments
              </h3>
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{commentCount}</span>
            </div>

            {comments.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No comments yet. Be the first to comment!
              </div>
            ) : (
              comments.map((comment, idx) => (
                <div key={comment.id || idx} className="flex gap-3 mb-4">
                  {/* ✅ Comment avatar with fallback */}
                  <div className="flex-shrink-0">
                    {comment.user_image ? (
                      <img
                        src={`/${comment.user_image}`}
                        className="w-[45px] h-[45px] rounded-[14px] object-cover"
                        alt={comment.user_name || "User"}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          const parent = e.target.parentElement;
                          const initials = getUserInitials(comment.user_name);
                          const fallbackDiv = document.createElement('div');
                          fallbackDiv.className = 'w-[45px] h-[45px] rounded-[14px] bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-sm';
                          fallbackDiv.textContent = initials;
                          parent.appendChild(fallbackDiv);
                        }}
                      />
                    ) : (
                      <div className="w-[45px] h-[45px] rounded-[14px] bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-sm">
                        {getUserInitials(comment.user_name)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="text-sm font-semibold text-gray-900 dark:text-[#F3F4F6]">
                        {comment.user_name || "Unknown User"}
                      </p>
                      <span className="text-xs text-gray-400 dark:text-gray-400">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="bg-gray-100 dark:bg-[#1F2937] text-gray-800 dark:text-[#99A1AF] p-4 rounded-xl text-sm mt-2">
                      {comment.comment}
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* ADD COMMENT INPUT */}
            <div className="flex items-start gap-4 mt-4">
              <img
                src={
                  ticket?.created_by?.profile_picture
                    ? `/${ticket.created_by.profile_picture}`
                    : profile
                }
                className="w-12 h-12 rounded-full object-cover mt-1"
                alt="User"
                onError={(e) => {
                  e.target.src = profile;
                }}
              />
              <div className="flex-1 flex flex-col gap-3">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment... (Shift+Enter for new line)"
                  className="w-full bg-[#F3F4F6] dark:bg-[#1F2937] text-gray-700 dark:text-white placeholder:text-gray-400 rounded-[20px] px-6 py-5 text-sm resize-none h-[110px] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleAddComment}
                    disabled={submitting}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-3 rounded-full shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50"
                  >
                    <Send size={18} strokeWidth={2.5} />
                    <span className="text-sm font-medium">Post Comment</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="w-full xl:w-[32%] flex flex-col gap-4">
          {/* STATUS & ACTIONS */}
          <motion.div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3 text-gray-900 dark:text-[#99A1AF]">STATUS & ACTIONS</h3>

            <div className="flex justify-between text-xs mb-2 text-gray-900 dark:text-[#F3F4F6]">
              <span>Progress</span>
              <span className="font-semibold">
                {ticket.status === "Completed" ? "100%" : ticket.status === "InProgress" ? "75%" : "25%"}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{ width: ticket.status === "Completed" ? "100%" : ticket.status === "InProgress" ? "75%" : "25%" }}
              ></div>
            </div>

            <div className="flex items-center justify-between px-4 py-3 rounded-[18px] bg-gray-100 dark:bg-[#EFF6FF] border border-gray-200 dark:border-[#BEDBFF]">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-800 font-medium">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span className="text-sm">{statusStyle.label}</span>
              </div>
              <ChevronDown size={18} className="text-blue-600 dark:text-blue-800" />
            </div>
          </motion.div>

          {/* TICKET DETAILS */}
          <motion.div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-5 shadow-sm text-sm">
            <h3 className="font-semibold mb-4 text-gray-900 dark:text-[#99A1AF]">TICKET DETAILS</h3>
            <div className="flex justify-between mb-3">
              <span className="text-gray-700 dark:text-[#99A1AF]">Created</span>
              <span className="text-gray-900 dark:text-white">{formatDate(ticket.created_at)}</span>
            </div>
            <div className="flex justify-between mb-3 items-center">
              <span className="text-gray-700 dark:text-[#99A1AF]">Priority</span>
              <span className={`flex items-center gap-2 ${priorityStyle.bg} ${priorityStyle.text} border px-3 py-1 rounded-full text-xs font-medium`}>
                <span className={`w-2 h-2 ${priorityStyle.dot} rounded-full`}></span>
                {priorityStyle.label}
              </span>
            </div>
            <div className="flex justify-between mb-3">
              <span className="text-gray-700 dark:text-[#99A1AF]">
                Department
              </span>

              <span className="text-gray-900 dark:text-white">
                {ticket.department}
              </span>
            </div>

            <div className="flex justify-between mb-3">
              <span className="text-gray-700 dark:text-[#99A1AF]">
                Project
              </span>

              <span className="text-gray-900 dark:text-white">
                {ticket.project}
              </span>
            </div>
            <div className="flex justify-between mb-3 items-center">
              <span className="text-gray-700 dark:text-[#99A1AF]">Comments</span>
              <span className="flex items-center gap-2 text-gray-700 dark:text-[#99A1AF]">
                <MessageCircle size={16} />
                {commentCount}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-[#99A1AF]">Attachments</span>
              <span className="flex items-center gap-2 text-gray-700 dark:text-[#99A1AF]">
                <Paperclip size={16} />
                {attachmentCount}
              </span>
            </div>
          </motion.div>

          {/* ✅ ASSIGNED TO - Fixed with better fallback */}
          <motion.div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-[#99A1AF]">ASSIGNED TO</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  {ticket.assigned_engineer?.profile_picture ? (
                    <img
                      src={`/${ticket.assigned_engineer.profile_picture}`}
                      className="w-10 h-10 rounded-full object-cover"
                      alt={ticket.assigned_engineer.full_name || "Engineer"}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const parent = e.target.parentElement;
                        const initials = getUserInitials(ticket.assigned_engineer?.full_name);
                        const fallbackDiv = document.createElement('div');
                        fallbackDiv.className = 'w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm';
                        fallbackDiv.textContent = initials || 'U';
                        parent.appendChild(fallbackDiv);
                      }}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                      {ticket.assigned_engineer ? getUserInitials(ticket.assigned_engineer.full_name) : 'U'}
                    </div>
                  )}
                  {ticket.assigned_engineer && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                  )}
                </div>
                <div>
                  {ticket.assigned_engineer ? (
                    <>
                      <p className="text-sm font-semibold text-gray-700 dark:text-white">
                        {ticket.assigned_engineer.full_name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {ticket.assigned_engineer.role}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        {ticket.assigned_engineer.email}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-gray-700 dark:text-white">Unassigned</p>
                      <p className="text-xs text-gray-400">Not assigned yet</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* ✅ REPORTED BY - Fixed with better fallback */}
          <motion.div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-[16px] p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-[#99A1AF]">REPORTED BY</h3>
            <div className="flex items-center gap-3">
              {ticket.created_by?.profile_picture ? (
                <img
                  src={`/${ticket.created_by.profile_picture}`}
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  alt={ticket.created_by.full_name || "User"}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const parent = e.target.parentElement;
                    const initials = getUserInitials(ticket.created_by?.full_name);
                    const fallbackDiv = document.createElement('div');
                    fallbackDiv.className = 'w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0';
                    fallbackDiv.textContent = initials || 'U';
                    parent.appendChild(fallbackDiv);
                  }}
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  {getUserInitials(ticket.created_by?.full_name)}
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-gray-700 dark:text-white">
                  {ticket.created_by?.full_name || "Unknown User"}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-400">
                  {ticket.created_by?.role || "User"}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-400">
                  {formatDate(ticket.created_at)}
                </p>
              </div>
            </div>
          </motion.div>

          {/* TICKET STATS */}
          <motion.div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-[16px] p-6">
            <h3 className="text-sm mb-4">TICKET STATS</h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-xl font-semibold">{commentCount}</p>
                <p className="text-xs">Comments</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-xl font-semibold">{attachmentCount}</p>
                <p className="text-xs">Attachments</p>
              </div>
            </div>
            <div className="mt-6 text-center bg-white/10 p-4 rounded-xl">
              <p className="text-xl font-semibold">
                {ticket.status === "Completed" ? "100%" : ticket.status === "InProgress" ? "75%" : "25%"}
              </p>
              <p className="text-xs">Completion</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
