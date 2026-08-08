// import { motion } from "framer-motion";
// import {
//   User,
//   Activity,
//   Lock,
//   Shield,
//   Clock,
//   CheckCircle,
//   Camera,
//   Upload,
//   X,
// } from "lucide-react";
// import { useState, useEffect, useRef } from "react";
// import api from "../../utils/axiosConfig";
// import toast from "../../components/Toast";

// export default function AdminProfile() {
//   const [loading, setLoading] = useState(true);
//   const [form, setForm] = useState({
//     full_name: "",
//     email: "",
//     currentPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });
//   const [popup, setPopup] = useState(null);
//   const [activeTab, setActiveTab] = useState("profile");
//   const [userData, setUserData] = useState(null);
//   const [stats, setStats] = useState({
//     totalUsers: 0,
//     ticketsResolved: 0,
//     totalTickets: 0,
//   });
//   const [isUpdating, setIsUpdating] = useState(false);
//   const [profileImage, setProfileImage] = useState(null);
//   const [imagePreview, setImagePreview] = useState(null);
//   const [isUploading, setIsUploading] = useState(false);
//   const fileInputRef = useRef(null);
//   const [selectedImage, setSelectedImage] = useState(null);

//   // Get API base URL from environment
//   const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

//   // Fetch admin profile on mount
//   useEffect(() => {
//     fetchAdminProfile();
//     fetchAdminStats();
//   }, []);

//   // Update fetchAdminProfile function
//   const fetchAdminProfile = async () => {
//     try {
//       setLoading(true);
//       const response = await api.get("/admin/auth/me");
//       const data = response.data;
//       setUserData(data);
//       setForm({
//         ...form,
//         full_name: data.full_name || "",
//         email: data.email || "",
//       });

//       // ✅ Use profile_picture_url from backend if available
//       if (data.profile_picture_url) {
//         console.log("✅ Profile picture URL from backend:", data.profile_picture_url);
//         setProfileImage(data.profile_picture_url);
//         setImagePreview(data.profile_picture_url);
//       } else if (data.profile_picture) {
//         // Fallback: construct URL manually
//         const imageUrl = `${API_BASE_URL}/profilepic_uploads/${data.profile_picture}`;
//         console.log("✅ Constructed image URL:", imageUrl);
//         setProfileImage(imageUrl);
//         setImagePreview(imageUrl);
//       } else {
//         setProfileImage(null);
//         setImagePreview(null);
//       }
//     } catch (error) {
//       console.error("Error fetching admin profile:", error);
//       toast.error("Error", "Failed to load profile data");
//     } finally {
//       setLoading(false);
//     }
//   };


//   // Fetch admin stats
//   const fetchAdminStats = async () => {
//     try {
//       const response = await api.get("/admin/dashboard/stats");
//       const data = response.data;
//       setStats({
//         totalUsers: data.total_users || 0,
//         totalTickets: data.total_tickets || 0,
//         ticketsResolved: data.completed_tickets || 0,
//       });
//     } catch (error) {
//       console.error("Error fetching stats:", error);
//     }
//   };

//   // Handle image selection
//   const handleImageSelect = (e) => {
//     const file = e.target.files[0];

//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       toast.error("Error", "Please select an image file");
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Error", "Image size should be less than 5MB");
//       return;
//     }

//     // Store image for later upload
//     setSelectedImage(file);

//     // Preview only
//     const reader = new FileReader();

//     reader.onloadend = () => {
//       setImagePreview(reader.result);
//     };

//     reader.readAsDataURL(file);
//   };

//   // Upload profile image - FIXED
//   const uploadProfileImage = async (file) => {
//     setIsUploading(true);
//     try {
//       const formData = new FormData();
//       formData.append('profile_picture', file);

//       const response = await api.post('/admin/auth/upload-profile-image', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       });

//       console.log("✅ Upload response:", response.data);

//       if (response.data.profile_picture) {
//         // ✅ Use the filename from response
//         const filename = response.data.profile_picture;
//         const imageUrl = `${API_BASE_URL}/profilepic_uploads/${filename}`;

//         console.log("✅ New image URL:", imageUrl);

//         // ✅ Update both states
//         setProfileImage(imageUrl);
//         setImagePreview(imageUrl);

//         // ✅ Update userData with new profile picture
//         setUserData(prev => ({
//           ...prev,
//           profile_picture: filename
//         }));

//         toast.success("Success", "Profile picture updated successfully");

//         // ✅ Optionally refresh profile to ensure consistency
//         setTimeout(() => {
//           fetchAdminProfile();
//         }, 500);
//       }
//     } catch (error) {
//       console.error("❌ Error uploading image:", error);
//       toast.error("Error", "Failed to upload profile picture");
//       // Revert preview to previous image or default
//       if (profileImage) {
//         setImagePreview(profileImage);
//       } else {
//         setImagePreview("/src/assets/dashboard/comment2.jpg");
//       }
//     } finally {
//       setIsUploading(false);
//       // ✅ Reset file input
//       if (fileInputRef.current) {
//         fileInputRef.current.value = '';
//       }
//     }
//   };

//   // Remove profile image
//   const removeProfileImage = async () => {
//     try {
//       await api.delete('/admin/auth/remove-profile-image');
//       setProfileImage(null);
//       setImagePreview(null);
//       setUserData(prev => ({
//         ...prev,
//         profile_picture: null
//       }));
//       toast.success("Success", "Profile picture removed");
//       fetchAdminProfile();
//     } catch (error) {
//       console.error("Error removing image:", error);
//       toast.error("Error", "Failed to remove profile picture");
//     }
//   };

//   // Trigger file input
//   const triggerFileInput = () => {
//     fileInputRef.current?.click();
//   };

//   const validateEmail = (email) => {
//     const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return regex.test(email);
//   };

//   const validatePassword = (password) => {
//     return /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/.test(password);
//   };

//   // Update profile
//   const handleUpdateProfile = async () => {
//     if (!form.full_name || !form.email) {
//       toast.error("Error", "All fields are required");
//       return;
//     }

//     setIsUpdating(true);

//     try {
//       // Update profile
//       await api.put("/admin/auth/profile", {
//         full_name: form.full_name,
//         email: form.email,
//       });
//       window.dispatchEvent(new Event("profileUpdated"));

//       // Upload image only after Save Changes
//       if (selectedImage) {
//         await uploadProfileImage(selectedImage);
//         setSelectedImage(null);
//       }

//       toast.success("Success", "Profile updated successfully");

//       fetchAdminProfile();

//     } catch (error) {
//       console.error(error);
//       toast.error("Error", "Failed to update profile");
//     } finally {
//       setIsUpdating(false);
//     }
//   };

//   // Change password
//   const handleChangePassword = async () => {
//     if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
//       setPopup("Please fill all fields");
//       return;
//     }

//     if (!validatePassword(form.newPassword)) {
//       setPopup("Password must be 8+ chars, include number & special character");
//       return;
//     }

//     if (form.newPassword !== form.confirmPassword) {
//       setPopup("Passwords do not match ❌");
//       return;
//     }

//     setIsUpdating(true);
//     try {
//       const response = await api.post("/auth/change-password", {
//         old_password: form.currentPassword,
//         new_password: form.newPassword,
//         confirm_password: form.confirmPassword,
//       });

//       toast.success("Success", "Password updated successfully 🔐");
//       setPopup("Password updated successfully 🔐");
//       setForm({ ...form, currentPassword: "", newPassword: "", confirmPassword: "" });
//     } catch (error) {
//       console.error("Error changing password:", error);
//       const detail = error.response?.data?.detail || "Failed to update password";
//       toast.error("Error", detail);
//       setPopup(detail);
//     } finally {
//       setIsUpdating(false);
//     }
//   };

//   // Format date
//   const formatDate = (dateString) => {
//     if (!dateString) return "Never";
//     const date = new Date(dateString);
//     return date.toLocaleString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//     });
//   };

//   const tabClass = (tab) =>
//     `flex items-center gap-2 px-5 h-[42px] rounded-xl transition-all duration-300
//     ${activeTab === tab
//       ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_25px_rgba(59,130,246,0.6)]"
//       : "bg-white dark:bg-[#1F2937] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-blue-500 hover:to-indigo-600 hover:text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:scale-[1.03]"
//     }`;

//   if (loading) {
//     return (
//       <div className="w-full flex justify-center items-center h-96">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
//           <p className="text-gray-500 dark:text-gray-400">Loading profile...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="w-full space-y-6">

//       {/* ================= HEADER ================= */}
//       <motion.div
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="space-y-2"
//       >
//         <div className="flex items-center gap-3">
//           <User size={28} className="text-blue-500" />
//           <h2 className="font-bold text-[36px] leading-[40px] tracking-[0px] text-gray-900 dark:text-white">
//             Admin Profile
//           </h2>
//         </div>
//         <p className="text-gray-500 dark:text-gray-400 text-sm">
//           Manage your administrator account, security settings and activity
//         </p>
//       </motion.div>

//       {/* ================= PROFILE CARD ================= */}
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="bg-white dark:bg-[#111827] rounded-2xl p-6 flex flex-col lg:flex-row justify-between gap-6
//           border border-gray-200 dark:border-white/10
//           shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
//       >
//         {/* LEFT - Profile Image */}
//         <div className="flex gap-4 items-center">
//           <div className="relative group">
//             <img
//               src={imagePreview || "/src/assets/dashboard/comment2.jpg"}
//               className="w-[96px] h-[96px] rounded-xl object-cover border-2 border-gray-200 dark:border-gray-700"
//               alt="Profile"
//               onError={(e) => {
//                 // ✅ Fallback if image fails to load
//                 console.error("❌ Image failed to load:", e.target.src);
//                 e.target.src = "/src/assets/dashboard/comment2.jpg";
//               }}
//             />

//             {/* Online Status */}
//             <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>

//             {/* Upload Overlay */}
//             <div
//               onClick={triggerFileInput}
//               className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
//             >
//               <Camera size={28} className="text-white" />
//             </div>

//             {/* Hidden File Input */}
//             <input
//               ref={fileInputRef}
//               type="file"
//               accept="image/*"
//               onChange={handleImageSelect}
//               className="hidden"
//             />

//             {/* Uploading Spinner */}
//             {isUploading && (
//               <div className="absolute inset-0 bg-black/70 rounded-xl flex items-center justify-center">
//                 <div className="animate-spin rounded-full h-8 w-8 border-2 border-white"></div>
//               </div>
//             )}
//           </div>

//           <div>
//             <h2 className="text-2xl font-semibold dark:text-white">
//               {userData?.full_name || "Admin"}
//             </h2>
//             <p className="text-blue-500 text-sm">
//               {userData?.email || "admin@system.com"}
//             </p>
//             <div className="flex gap-2 mt-3 flex-wrap">
//               <span className="px-3 py-1 text-sm rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white capitalize">
//                 {userData?.role || "Admin"}
//               </span>
//               <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-600 flex items-center gap-1">
//                 <span className="w-2 h-2 bg-green-500 rounded-full"></span>
//                 Online
//               </span>
//               {userData?.department && (
//                 <span className="px-3 py-1 text-sm rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
//                   {userData.department}
//                 </span>
//               )}
//             </div>

//             {/* Upload Button */}
//             <button
//               onClick={triggerFileInput}
//               disabled={isUploading}
//               className="mt-2 text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 disabled:opacity-50"
//             >
//               <Upload size={14} />
//               {isUploading ? "Uploading..." : "Change Profile Picture"}
//             </button>

//             {imagePreview && imagePreview !== "/src/assets/dashboard/comment2.jpg" && (
//               <button
//                 onClick={removeProfileImage}
//                 className="mt-1 text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
//               >
//                 <X size={14} />
//                 Remove Picture
//               </button>
//             )}
//           </div>
//         </div>

//         {/* RIGHT STATS */}
//         <div className="flex gap-4 flex-wrap">
//           {[
//             { value: stats.totalUsers, label: "Total Users" },
//             { value: stats.ticketsResolved, label: "Tickets Resolved" },
//             { value: stats.totalTickets, label: "Total Tickets" },
//           ].map((item, i) => (
//             <div
//               key={i}
//               className="bg-gray-50 dark:bg-[#1F2937] 
//                 border border-gray-200 dark:border-white/10 
//                 rounded-2xl px-6 py-4 text-center min-w-[120px]"
//             >
//               <p className="text-xl font-semibold dark:text-white">
//                 {item.value}
//               </p>
//               <p className="text-xs text-gray-500 mt-1">
//                 {item.label}
//               </p>
//             </div>
//           ))}
//         </div>
//       </motion.div>

//       {/* ================= TABS ================= */}
//       <div className="flex gap-3 flex-wrap">
//         <button onClick={() => setActiveTab("profile")} className={tabClass("profile")}>
//           <User size={16} />
//           Profile Overview
//         </button>
//         <button onClick={() => setActiveTab("security")} className={tabClass("security")}>
//           <Lock size={16} />
//           Security
//         </button>
//         <button onClick={() => setActiveTab("activity")} className={tabClass("activity")}>
//           <Activity size={16} />
//           Recent Activity
//         </button>
//       </div>

//       {/* ================= PROFILE TAB ================= */}
//       {activeTab === "profile" && (
//         <div className="grid w-full grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* LEFT - PERSONAL INFO */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl p-6
//               border border-gray-200 dark:border-white/10
//               shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
//           >
//             <div className="flex items-center gap-2">
//               <User size={18} className="text-purple-500" />
//               <h3 className="font-semibold text-lg dark:text-white">
//                 Personal Information
//               </h3>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
//               <div>
//                 <label className="text-sm text-gray-500">Full Name</label>
//                 <input
//                   value={form.full_name}
//                   onChange={(e) => setForm({ ...form, full_name: e.target.value })}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
//                     focus:ring-2 focus:ring-blue-500/30 outline-none"
//                 />
//               </div>

//               <div>
//                 <label className="text-sm text-gray-500">Email Address</label>
//                 <input
//                   value={form.email}
//                   onChange={(e) => setForm({ ...form, email: e.target.value })}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
//                     focus:ring-2 focus:ring-blue-500/30 outline-none"
//                 />
//               </div>

//               <div>
//                 <label className="text-sm text-gray-500">Role</label>
//                 <input
//                   value={userData?.role || "Admin"}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-100 dark:bg-[#1F2937] text-gray-600 dark:text-gray-400 cursor-not-allowed"
//                   disabled
//                 />
//               </div>

//               <div>
//                 <label className="text-sm text-gray-500">Department</label>
//                 <input
//                   value={userData?.department || "Not specified"}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-100 dark:bg-[#1F2937] text-gray-600 dark:text-gray-400 cursor-not-allowed"
//                   disabled
//                 />
//               </div>

//               <div className="md:col-span-2">
//                 <label className="text-sm text-gray-500">Last Login</label>
//                 <input
//                   value={formatDate(userData?.last_login_at)}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-100 dark:bg-[#1F2937] text-gray-600 dark:text-gray-400 cursor-not-allowed"
//                   disabled
//                 />
//               </div>
//             </div>

//             <div className="flex justify-end mt-6">
//               <button
//                 onClick={handleUpdateProfile}
//                 disabled={isUpdating}
//                 className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md hover:scale-[1.02] transition disabled:opacity-50"
//               >
//                 {isUpdating ? "Saving..." : "Save Changes"}
//               </button>
//             </div>
//           </motion.div>

//           {/* RIGHT - SECURITY STATUS */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white dark:bg-[#111827] 
//               border border-gray-200 dark:border-white/10 
//               rounded-2xl p-6 space-y-4 
//               h-fit self-start"
//           >
//             <div className="flex items-center gap-2 text-purple-500">
//               <Shield size={18} />
//               <h3 className="font-semibold dark:text-white">
//                 Security Status
//               </h3>
//             </div>

//             <div className="space-y-3 text-sm">
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Two-Factor Auth</span>
//                 <span className="text-green-500 font-medium">Enabled</span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">Last Login</span>
//                 <span className="text-green-500">
//                   {formatDate(userData?.last_login_at)}
//                 </span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">Session Timeout</span>
//                 <span className="text-green-500">60 minutes</span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">IP Whitelist</span>
//                 <span className="text-orange-500">Not configured</span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">Account Status</span>
//                 <span className="text-green-500 font-medium flex items-center gap-1">
//                   <CheckCircle size={14} /> Active
//                 </span>
//               </div>
//             </div>
//           </motion.div>
//         </div>
//       )}

//       {/* ================= SECURITY TAB ================= */}
//       {activeTab === "security" && (
//         <div className="grid w-full grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* LEFT SECTION */}
//           <div className="lg:col-span-2 flex flex-col gap-6">
//             {/* CHANGE PASSWORD */}
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-6 shadow-sm
//                 border-gray-200 dark:border-white/10"
//             >
//               <div className="flex items-center gap-3">
//                 <Lock size={20} className="text-purple-500" />
//                 <h3 className="font-semibold text-[18px] text-gray-900 dark:text-white">
//                   Change Password
//                 </h3>
//               </div>

//               {/* Current Password */}
//               <div>
//                 <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">Current Password</label>
//                 <input
//                   type="password"
//                   placeholder="Enter current password"
//                   value={form.currentPassword}
//                   onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
//                     placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/30 outline-none"
//                 />
//               </div>

//               {/* New Password */}
//               <div>
//                 <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">New Password</label>
//                 <input
//                   type="password"
//                   placeholder="Enter new password"
//                   value={form.newPassword}
//                   onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
//                     placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/30 outline-none"
//                 />
//               </div>

//               {/* Confirm Password */}
//               <div>
//                 <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">Confirm New Password</label>
//                 <input
//                   type="password"
//                   placeholder="Confirm new password"
//                   value={form.confirmPassword}
//                   onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
//                   className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
//                     bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
//                     placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/30 outline-none"
//                 />
//               </div>

//               {/* BUTTON */}
//               <div className="flex justify-end">
//                 <button
//                   onClick={handleChangePassword}
//                   disabled={isUpdating}
//                   className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md hover:scale-[1.02] transition disabled:opacity-50"
//                 >
//                   {isUpdating ? "Updating..." : "Update Password"}
//                 </button>
//               </div>
//             </motion.div>

//             {/* 2FA SECTION */}
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-4 shadow-sm
//                 border-gray-200 dark:border-white/10"
//             >
//               <div className="flex items-center gap-2 text-purple-500">
//                 <Shield size={20} />
//                 <h3 className="font-semibold text-lg dark:text-white">
//                   Two-Factor Authentication
//                 </h3>
//               </div>

//               <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 border border-green-200 rounded-xl p-4">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-green-100 text-green-600">
//                     <CheckCircle size={20} />
//                   </div>
//                   <div>
//                     <p className="font-medium text-green-700 dark:text-green-400">
//                       2FA is Enabled
//                     </p>
//                     <p className="text-sm text-gray-500">
//                       Your account is protected with two-factor authentication
//                     </p>
//                   </div>
//                 </div>
//                 <button className="px-4 py-2 rounded-lg border border-red-300 text-red-500 hover:bg-red-50 transition">
//                   Disable
//                 </button>
//               </div>
//             </motion.div>
//           </div>

//           {/* RIGHT - ACTIVE SESSIONS */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-4 shadow-sm 
//               border-gray-200 dark:border-white/10 h-fit self-start"
//           >
//             <h3 className="font-semibold text-lg dark:text-white">
//               Active Sessions
//             </h3>

//             {[
//               {
//                 device: "Chrome — macOS",
//                 ip: "192.168.1.1",
//                 status: "Current",
//                 time: "Current session",
//                 color: "green",
//               },
//               {
//                 device: "Safari — iPhone",
//                 ip: "192.168.1.2",
//                 status: "Revoke",
//                 time: "2 hours ago",
//                 color: "red",
//               },
//               {
//                 device: "Firefox — Windows",
//                 ip: "10.0.0.5",
//                 status: "Revoke",
//                 time: "1 day ago",
//                 color: "red",
//               },
//             ].map((item, i) => (
//               <div
//                 key={i}
//                 className="flex items-start justify-between p-4 rounded-xl 
//                   bg-gray-50 dark:bg-[#1F2937] 
//                   border border-gray-200 dark:border-white/10"
//               >
//                 <div>
//                   <p className="font-semibold text-gray-900 dark:text-white">
//                     {item.device}
//                   </p>
//                   <p className="text-sm text-gray-500">{item.ip}</p>
//                   <p className="text-xs text-gray-400">{item.time}</p>
//                 </div>
//                 <span
//                   className={`text-sm font-medium whitespace-nowrap ${item.color === "green"
//                     ? "text-green-600"
//                     : "text-red-500 cursor-pointer hover:underline"
//                     }`}
//                 >
//                   {item.status}
//                 </span>
//               </div>
//             ))}
//           </motion.div>
//         </div>
//       )}

//       {/* ================= ACTIVITY TAB ================= */}
//       {activeTab === "activity" && (
//         <div className="w-full">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-6 shadow-sm
//               border-gray-200 dark:border-white/10"
//           >
//             <div className="flex items-center gap-3 text-purple-500">
//               <Activity size={22} />
//               <h3 className="font-semibold text-lg dark:text-white">
//                 Recent Admin Activity
//               </h3>
//             </div>

//             <div className="space-y-4">
//               {[
//                 {
//                   title: "Updated workflow",
//                   desc: "Auto-Assign Critical Tickets",
//                   time: "10 min ago",
//                   color: "from-purple-500 to-pink-500",
//                 },
//                 {
//                   title: "Added user",
//                   desc: "Jessica Davis (Developer)",
//                   time: "1 hour ago",
//                   color: "from-blue-500 to-cyan-500",
//                 },
//                 {
//                   title: "Resolved ticket",
//                   desc: "API timeout in production",
//                   time: "3 hours ago",
//                   color: "from-orange-500 to-yellow-500",
//                 },
//                 {
//                   title: "Connected integration",
//                   desc: "GitHub Enterprise",
//                   time: "1 day ago",
//                   color: "from-green-500 to-emerald-500",
//                 },
//                 {
//                   title: "Changed settings",
//                   desc: "Enabled 2FA enforcement",
//                   time: "2 days ago",
//                   color: "from-gray-500 to-gray-700",
//                 },
//               ].map((item, i) => (
//                 <div
//                   key={i}
//                   className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-[#1F2937] hover:shadow-md transition w-full"
//                 >
//                   <div
//                     className={`min-w-[44px] h-[44px] flex items-center justify-center rounded-xl text-white bg-gradient-to-r ${item.color}`}
//                   >
//                     <Activity size={18} />
//                   </div>

//                   <div className="flex-1">
//                     <p className="font-semibold text-base dark:text-white">
//                       {item.title}
//                     </p>
//                     <p className="text-sm text-gray-500 mt-1">
//                       {item.desc}
//                     </p>
//                     <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
//                       <Clock size={12} /> {item.time}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </motion.div>
//         </div>
//       )}

//       {/* ================= POPUP MODAL ================= */}
//       {popup && (
//         <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//           <div className="bg-white dark:bg-[#111827] p-6 rounded-xl shadow-xl w-[320px] text-center">
//             <p className="text-lg font-semibold dark:text-white">{popup}</p>
//             <button
//               onClick={() => setPopup(null)}
//               className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
//             >
//               OK
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { motion } from "framer-motion";
import {
  User,
  Activity,
  Lock,
  Shield,
  Clock,
  CheckCircle,
  Camera,
  Upload,
  X,
  ChevronRight,
  RefreshCw,
  LogOut,
  Eye,
  EyeOff,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import api from "../../utils/axiosConfig";
import toast from "../../components/toast";

export default function AdminProfile() {
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [popup, setPopup] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    ticketsResolved: 0,
    totalTickets: 0,
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(null);

  // ✅ New state for 2FA
  const [twoFactorStatus, setTwoFactorStatus] = useState({
    enabled: false,
    setup_completed: false,
  });
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState("");
  const [twoFactorQRCode, setTwoFactorQRCode] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorBackupCodes, setTwoFactorBackupCodes] = useState([]);
  const [is2FASetup, setIs2FASetup] = useState(false);

  // ✅ New state for sessions
  const [sessions, setSessions] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(0);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Get API base URL from environment
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  // Fetch admin profile on mount
  useEffect(() => {
    fetchAdminProfile();
    fetchAdminStats();
    fetchTwoFactorStatus();
    fetchSessions();
    fetchLoginHistory();
  }, []);

  // Fetch admin profile
  const fetchAdminProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/auth/me");
      const data = response.data;
      setUserData(data);
      setForm({
        ...form,
        full_name: data.full_name || "",
        email: data.email || "",
      });

      if (data.profile_picture_url) {
        console.log("✅ Profile picture URL from backend:", data.profile_picture_url);
        setProfileImage(data.profile_picture_url);
        setImagePreview(data.profile_picture_url);
      } else if (data.profile_picture) {
        const imageUrl = `${API_BASE_URL}/profilepic_uploads/${data.profile_picture}`;
        console.log("✅ Constructed image URL:", imageUrl);
        setProfileImage(imageUrl);
        setImagePreview(imageUrl);
      } else {
        setProfileImage(null);
        setImagePreview(null);
      }
    } catch (error) {
      console.error("Error fetching admin profile:", error);
      toast.error("Error", "Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch admin stats
  const fetchAdminStats = async () => {
    try {
      const response = await api.get("/admin/dashboard/stats");
      const data = response.data;
      setStats({
        totalUsers: data.total_users || 0,
        totalTickets: data.total_tickets || 0,
        ticketsResolved: data.completed_tickets || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // ✅ Fetch 2FA Status
  const fetchTwoFactorStatus = async () => {
    try {
      const response = await api.get("/admin/auth/2fa/status");
      setTwoFactorStatus(response.data);
    } catch (error) {
      console.error("Error fetching 2FA status:", error);
    }
  };

  // ✅ Setup 2FA
  const setupTwoFactor = async () => {
    setIs2FASetup(true);
    try {
      const response = await api.post("/admin/auth/2fa/setup");
      setTwoFactorSecret(response.data.secret);
      setTwoFactorQRCode(response.data.qr_code);
      setTwoFactorBackupCodes(response.data.backup_codes || []);
      setShow2FASetup(true);
      toast.success("Success", "Scan the QR code with Google Authenticator");
    } catch (error) {
      console.error("Error setting up 2FA:", error);
      toast.error("Error", "Failed to setup 2FA");
    } finally {
      setIs2FASetup(false);
    }
  };

  // ✅ Enable 2FA
  const enableTwoFactor = async () => {
    if (!twoFactorCode) {
      toast.error("Error", "Please enter the 6-digit code");
      return;
    }

    try {
      await api.post("/admin/auth/2fa/enable", { code: twoFactorCode });
      toast.success("Success", "2FA enabled successfully");
      setShow2FASetup(false);
      setTwoFactorCode("");
      fetchTwoFactorStatus();
    } catch (error) {
      console.error("Error enabling 2FA:", error);
      toast.error("Error", error.response?.data?.detail || "Failed to enable 2FA");
    }
  };

  // ✅ Disable 2FA
  const disableTwoFactor = async () => {
    if (!window.confirm("Are you sure you want to disable 2FA?")) return;

    try {
      await api.post("/admin/auth/2fa/disable");
      toast.success("Success", "2FA disabled successfully");
      fetchTwoFactorStatus();
    } catch (error) {
      console.error("Error disabling 2FA:", error);
      toast.error("Error", "Failed to disable 2FA");
    }
  };

  // ✅ Fetch Sessions
  const fetchSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const response = await api.get("/admin/auth/sessions");
      setSessions(response.data || []);
    } catch (error) {
      console.error("Error fetching sessions:", error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  // ✅ Fetch Login History
  const fetchLoginHistory = async (page = 0) => {
    setIsLoadingHistory(true);
    try {
      const response = await api.get(`/admin/auth/login-history?limit=10&offset=${page * 10}`);
      setLoginHistory(response.data.history || []);
      setHistoryTotal(response.data.total || 0);
      setHistoryPage(page);
    } catch (error) {
      console.error("Error fetching login history:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // ✅ Revoke Session
  const revokeSession = async (sessionId) => {
    if (!window.confirm("Are you sure you want to revoke this session?")) return;

    try {
      await api.delete(`/admin/auth/sessions/${sessionId}`);
      toast.success("Success", "Session revoked successfully");
      fetchSessions();
    } catch (error) {
      console.error("Error revoking session:", error);
      toast.error("Error", "Failed to revoke session");
    }
  };

  // ✅ Revoke All Sessions
  const revokeAllSessions = async () => {
    if (!window.confirm("Are you sure you want to revoke all other sessions?")) return;

    try {
      await api.post("/admin/auth/sessions/revoke-all");
      toast.success("Success", "All other sessions revoked");
      fetchSessions();
    } catch (error) {
      console.error("Error revoking all sessions:", error);
      toast.error("Error", "Failed to revoke sessions");
    }
  };

  // Handle image selection
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Error", "Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Error", "Image size should be less than 5MB");
      return;
    }

    setSelectedImage(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Upload profile image
  const uploadProfileImage = async (file) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('profile_picture', file);

      const response = await api.post('/admin/auth/upload-profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log("✅ Upload response:", response.data);

      if (response.data.profile_picture) {
        const filename = response.data.profile_picture;
        const imageUrl = `${API_BASE_URL}/profilepic_uploads/${filename}`;

        console.log("✅ New image URL:", imageUrl);

        setProfileImage(imageUrl);
        setImagePreview(imageUrl);

        setUserData(prev => ({
          ...prev,
          profile_picture: filename
        }));

        toast.success("Success", "Profile picture updated successfully");

        setTimeout(() => {
          fetchAdminProfile();
        }, 500);
      }
    } catch (error) {
      console.error("❌ Error uploading image:", error);
      toast.error("Error", "Failed to upload profile picture");
      if (profileImage) {
        setImagePreview(profileImage);
      } else {
        setImagePreview("/src/assets/dashboard/comment2.jpg");
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Remove profile image
  const removeProfileImage = async () => {
    try {
      await api.delete('/admin/auth/remove-profile-image');
      setProfileImage(null);
      setImagePreview(null);
      setUserData(prev => ({
        ...prev,
        profile_picture: null
      }));
      toast.success("Success", "Profile picture removed");
      fetchAdminProfile();
    } catch (error) {
      console.error("Error removing image:", error);
      toast.error("Error", "Failed to remove profile picture");
    }
  };

  // Trigger file input
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePassword = (password) => {
    return /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/.test(password);
  };

  // Update profile
  const handleUpdateProfile = async () => {
    if (!form.full_name || !form.email) {
      toast.error("Error", "All fields are required");
      return;
    }

    setIsUpdating(true);

    try {
      await api.put("/admin/auth/profile", {
        full_name: form.full_name,
        email: form.email,
      });

      if (selectedImage) {
        await uploadProfileImage(selectedImage);
        setSelectedImage(null);
      }

      toast.success("Success", "Profile updated successfully");
      fetchAdminProfile();

    } catch (error) {
      console.error(error);
      toast.error("Error", "Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  // ✅ Change Password - Updated to use admin endpoint
  const handleChangePassword = async () => {
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      toast.error("Error", "Please fill all fields");
      return;
    }

    if (!validatePassword(form.newPassword)) {
      toast.error("Error", "Password must be 8+ chars, include number & special character");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      toast.error("Error", "Passwords do not match");
      return;
    }

    setIsUpdating(true);
    try {
      // ✅ Use admin change password endpoint
      const response = await api.post("/admin/auth/change-password", {
        current_password: form.currentPassword,
        new_password: form.newPassword,
        confirm_password: form.confirmPassword,
      });

      toast.success("Success", "Password updated successfully 🔐");
      setForm({ ...form, currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      console.error("Error changing password:", error);
      const detail = error.response?.data?.detail || "Failed to update password";
      toast.error("Error", detail);
    } finally {
      setIsUpdating(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const tabClass = (tab) =>
    `flex items-center gap-2 px-5 h-[42px] rounded-xl transition-all duration-300
    ${activeTab === tab
      ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-[0_0_25px_rgba(59,130,246,0.6)]"
      : "bg-white dark:bg-[#1F2937] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-blue-500 hover:to-indigo-600 hover:text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:scale-[1.03]"
    }`;

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">

      {/* ================= HEADER ================= */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <div className="flex items-center gap-3">
          <User size={28} className="text-blue-500" />
          <h2 className="font-bold text-[36px] leading-[40px] tracking-[0px] text-gray-900 dark:text-white">
            Admin Profile
          </h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Manage your administrator account, security settings and activity
        </p>
      </motion.div>

      {/* ================= PROFILE CARD ================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#111827] rounded-2xl p-6 flex flex-col lg:flex-row justify-between gap-6
          border border-gray-200 dark:border-white/10
          shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
      >
        {/* LEFT - Profile Image */}
        <div className="flex gap-4 items-center">
          <div className="relative group">
            <img
              src={imagePreview || "/src/assets/dashboard/comment2.jpg"}
              className="w-[96px] h-[96px] rounded-xl object-cover border-2 border-gray-200 dark:border-gray-700"
              alt="Profile"
              onError={(e) => {
                console.error("❌ Image failed to load:", e.target.src);
                e.target.src = "/src/assets/dashboard/comment2.jpg";
              }}
            />

            <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></span>

            <div
              onClick={triggerFileInput}
              className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            >
              <Camera size={28} className="text-white" />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />

            {isUploading && (
              <div className="absolute inset-0 bg-black/70 rounded-xl flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-white"></div>
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-semibold dark:text-white">
              {userData?.full_name || "Admin"}
            </h2>
            <p className="text-blue-500 text-sm">
              {userData?.email || "admin@system.com"}
            </p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <span className="px-3 py-1 text-sm rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white capitalize">
                {userData?.role || "Admin"}
              </span>
              <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-600 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Online
              </span>
              {userData?.department && (
                <span className="px-3 py-1 text-sm rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                  {userData.department}
                </span>
              )}
            </div>

            <button
              onClick={triggerFileInput}
              disabled={isUploading}
              className="mt-2 text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 disabled:opacity-50"
            >
              <Upload size={14} />
              {isUploading ? "Uploading..." : "Change Profile Picture"}
            </button>

            {imagePreview && imagePreview !== "/src/assets/dashboard/comment2.jpg" && (
              <button
                onClick={removeProfileImage}
                className="mt-1 text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
              >
                <X size={14} />
                Remove Picture
              </button>
            )}
          </div>
        </div>

        {/* RIGHT STATS */}
        <div className="flex gap-4 flex-wrap">
          {[
            { value: stats.totalUsers, label: "Total Users" },
            { value: stats.ticketsResolved, label: "Tickets Resolved" },
            { value: stats.totalTickets, label: "Total Tickets" },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-gray-50 dark:bg-[#1F2937] 
                border border-gray-200 dark:border-white/10 
                rounded-2xl px-6 py-4 text-center min-w-[120px]"
            >
              <p className="text-xl font-semibold dark:text-white">
                {item.value}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ================= TABS ================= */}
      <div className="flex gap-3 flex-wrap">
        <button onClick={() => setActiveTab("profile")} className={tabClass("profile")}>
          <User size={16} />
          Profile Overview
        </button>
        <button onClick={() => setActiveTab("security")} className={tabClass("security")}>
          <Lock size={16} />
          Security
        </button>
        <button onClick={() => setActiveTab("activity")} className={tabClass("activity")}>
          <Activity size={16} />
          Recent Activity
        </button>
      </div>

      {/* ================= PROFILE TAB ================= */}
      {activeTab === "profile" && (
        <div className="grid w-full grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT - PERSONAL INFO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-white dark:bg-[#111827] rounded-2xl p-6
              border border-gray-200 dark:border-white/10
              shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          >
            <div className="flex items-center gap-2">
              <User size={18} className="text-purple-500" />
              <h3 className="font-semibold text-lg dark:text-white">
                Personal Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <label className="text-sm text-gray-500">Full Name</label>
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
                    focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500">Email Address</label>
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
                    focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500">Role</label>
                <input
                  value={userData?.role || "Admin"}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-100 dark:bg-[#1F2937] text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  disabled
                />
              </div>

              <div>
                <label className="text-sm text-gray-500">Department</label>
                <input
                  value={userData?.department || "Not specified"}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-100 dark:bg-[#1F2937] text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  disabled
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-sm text-gray-500">Last Login</label>
                <input
                  value={formatDate(userData?.last_login_at)}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-100 dark:bg-[#1F2937] text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={handleUpdateProfile}
                disabled={isUpdating}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md hover:scale-[1.02] transition disabled:opacity-50"
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </motion.div>

          {/* RIGHT - SECURITY STATUS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#111827] 
              border border-gray-200 dark:border-white/10 
              rounded-2xl p-6 space-y-4 
              h-fit self-start"
          >
            <div className="flex items-center gap-2 text-purple-500">
              <Shield size={18} />
              <h3 className="font-semibold dark:text-white">
                Security Status
              </h3>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Two-Factor Auth</span>
                <span className={`font-medium ${twoFactorStatus.enabled ? "text-green-500" : "text-red-500"}`}>
                  {twoFactorStatus.enabled ? "Enabled" : "Disabled"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Last Login</span>
                <span className="text-green-500">
                  {formatDate(userData?.last_login_at)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Session Timeout</span>
                <span className="text-green-500">60 minutes</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">IP Whitelist</span>
                <span className="text-orange-500">Not configured</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Account Status</span>
                <span className="text-green-500 font-medium flex items-center gap-1">
                  <CheckCircle size={14} /> Active
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* ================= SECURITY TAB ================= */}
      {activeTab === "security" && (
        <div className="grid w-full grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT SECTION */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* CHANGE PASSWORD */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-6 shadow-sm
                border-gray-200 dark:border-white/10"
            >
              <div className="flex items-center gap-3">
                <Lock size={20} className="text-purple-500" />
                <h3 className="font-semibold text-[18px] text-gray-900 dark:text-white">
                  Change Password
                </h3>
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={form.currentPassword}
                  onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
                    placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
                    placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-white/10 
                    bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white 
                    placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleChangePassword}
                  disabled={isUpdating}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md hover:scale-[1.02] transition disabled:opacity-50"
                >
                  {isUpdating ? "Updating..." : "Update Password"}
                </button>
              </div>
            </motion.div>

            {/* 2FA SECTION */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-4 shadow-sm
                border-gray-200 dark:border-white/10"
            >
              <div className="flex items-center gap-2 text-purple-500">
                <Shield size={20} />
                <h3 className="font-semibold text-lg dark:text-white">
                  Two-Factor Authentication
                </h3>
              </div>

              <div className={`flex justify-between items-center rounded-xl p-4 ${twoFactorStatus.enabled
                  ? "bg-green-50 dark:bg-green-900/20 border border-green-200"
                  : "bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700"
                }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${twoFactorStatus.enabled
                      ? "bg-green-100 text-green-600"
                      : "bg-gray-200 text-gray-500"
                    }`}>
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <p className={`font-medium ${twoFactorStatus.enabled ? "text-green-700 dark:text-green-400" : "text-gray-600 dark:text-gray-400"}`}>
                      {twoFactorStatus.enabled ? "2FA is Enabled" : "2FA is Disabled"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {twoFactorStatus.enabled
                        ? "Your account is protected with two-factor authentication"
                        : "Enable 2FA for extra security"}
                    </p>
                  </div>
                </div>

                {twoFactorStatus.enabled ? (
                  <button
                    onClick={disableTwoFactor}
                    className="px-4 py-2 rounded-lg border border-red-300 text-red-500 hover:bg-red-50 transition"
                  >
                    Disable
                  </button>
                ) : (
                  <button
                    onClick={setupTwoFactor}
                    disabled={is2FASetup}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:opacity-90 transition disabled:opacity-50"
                  >
                    {is2FASetup ? "Setting up..." : "Setup 2FA"}
                  </button>
                )}
              </div>

              {/* 2FA Setup Modal */}
              {/* 2FA Setup Modal - Fixed Size */}
              {show2FASetup && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white dark:bg-[#111827] rounded-2xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                    <h3 className="text-xl font-bold dark:text-white mb-4 text-center">
                      Setup Two-Factor Authentication
                    </h3>

                    <div className="space-y-4">
                      {/* Step 1 */}
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                          Step 1: Scan QR Code
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                          Open Google Authenticator and scan this QR code
                        </p>
                        {twoFactorQRCode && (
                          <div className="flex justify-center">
                            <img src={twoFactorQRCode} alt="QR Code" className="w-40 h-40" />
                          </div>
                        )}
                      </div>

                      {/* Step 2 */}
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                          Step 2: Enter Verification Code
                        </p>
                        <input
                          type="text"
                          placeholder="Enter 6-digit code"
                          value={twoFactorCode}
                          onChange={(e) => setTwoFactorCode(e.target.value)}
                          maxLength={6}
                          className="w-full mt-1 p-3 rounded-xl border border-gray-200 dark:border-gray-700 
              bg-gray-50 dark:bg-[#1F2937] text-gray-800 dark:text-white text-center text-xl
              focus:ring-2 focus:ring-blue-500/30 outline-none"
                        />
                      </div>

                      {/* Backup Codes */}
                      {twoFactorBackupCodes.length > 0 && (
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                            Step 3: Save Backup Codes
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                            Store these codes in a safe place
                          </p>
                          <div className="bg-gray-100 dark:bg-[#1F2937] p-3 rounded-lg grid grid-cols-2 gap-1">
                            {twoFactorBackupCodes.map((code, idx) => (
                              <code key={idx} className="text-xs font-mono text-gray-700 dark:text-gray-300">
                                {code}
                              </code>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Buttons */}
                      <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => setShow2FASetup(false)}
                          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 
              text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1F2937] transition"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={enableTwoFactor}
                          disabled={!twoFactorCode}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 
              text-white hover:opacity-90 transition disabled:opacity-50"
                        >
                          Enable 2FA
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* RIGHT - ACTIVE SESSIONS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-4 shadow-sm 
              border-gray-200 dark:border-white/10 h-fit self-start"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg dark:text-white">
                Active Sessions
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={fetchSessions}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1F2937] transition"
                  title="Refresh sessions"
                >
                  <RefreshCw size={16} className="text-gray-500" />
                </button>
                <button
                  onClick={revokeAllSessions}
                  className="text-xs text-red-500 hover:underline"
                >
                  Revoke All
                </button>
              </div>
            </div>

            {isLoadingSessions ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
              </div>
            ) : sessions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No active sessions</p>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={`flex items-start justify-between p-3 rounded-xl 
                      ${session.current
                        ? "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                        : "bg-gray-50 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700"
                      }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                        {session.browser || "Unknown Browser"}
                      </p>
                      <p className="text-xs text-gray-500">{session.device || "Unknown Device"} • {session.os || "Unknown OS"}</p>
                      <p className="text-xs text-gray-400">IP: {session.ip || "Unknown"}</p>
                      <p className="text-xs text-gray-400">{formatTimeAgo(session.login_time)}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      {session.current && (
                        <span className="text-xs text-green-500 font-medium whitespace-nowrap">Current</span>
                      )}
                      {!session.current && (
                        <button
                          onClick={() => revokeSession(session.id)}
                          className="text-red-500 hover:text-red-700 text-xs whitespace-nowrap"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* ================= ACTIVITY TAB ================= */}
      {activeTab === "activity" && (
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity - Static for now */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-6 shadow-sm
              border-gray-200 dark:border-white/10"
          >
            <div className="flex items-center gap-3 text-purple-500">
              <Activity size={22} />
              <h3 className="font-semibold text-lg dark:text-white">
                Recent Admin Activity
              </h3>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: "Updated workflow",
                  desc: "Auto-Assign Critical Tickets",
                  time: "10 min ago",
                  color: "from-purple-500 to-pink-500",
                },
                {
                  title: "Added user",
                  desc: "Jessica Davis (Developer)",
                  time: "1 hour ago",
                  color: "from-blue-500 to-cyan-500",
                },
                {
                  title: "Resolved ticket",
                  desc: "API timeout in production",
                  time: "3 hours ago",
                  color: "from-orange-500 to-yellow-500",
                },
                {
                  title: "Connected integration",
                  desc: "GitHub Enterprise",
                  time: "1 day ago",
                  color: "from-green-500 to-emerald-500",
                },
                {
                  title: "Changed settings",
                  desc: "Enabled 2FA enforcement",
                  time: "2 days ago",
                  color: "from-gray-500 to-gray-700",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-[#1F2937] hover:shadow-md transition w-full"
                >
                  <div
                    className={`min-w-[44px] h-[44px] flex items-center justify-center rounded-xl text-white bg-gradient-to-r ${item.color}`}
                  >
                    <Activity size={18} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold text-base dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {item.desc}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                      <Clock size={12} /> {item.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Login History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-[#111827] border rounded-2xl p-6 space-y-4 shadow-sm
              border-gray-200 dark:border-white/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-purple-500">
                <Clock size={22} />
                <h3 className="font-semibold text-lg dark:text-white">
                  Login History
                </h3>
              </div>
              <button
                onClick={() => fetchLoginHistory(historyPage)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1F2937] transition"
              >
                <RefreshCw size={16} className="text-gray-500" />
              </button>
            </div>

            {isLoadingHistory ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : loginHistory.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">No login history</p>
            ) : (
              <>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {loginHistory.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between p-3 rounded-xl bg-gray-50 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {entry.browser || "Unknown Browser"} • {entry.device_type || "Unknown Device"}
                        </p>
                        <p className="text-xs text-gray-500">{entry.operating_system || "Unknown OS"}</p>
                        <p className="text-xs text-gray-400">IP: {entry.ip_address || "Unknown"}</p>
                      </div>
                      <div className="text-right ml-2">
                        <p className="text-xs text-gray-400">{formatDate(entry.login_time)}</p>
                        <span className={`text-xs font-medium ${entry.login_status === "success" ? "text-green-500" : "text-red-500"}`}>
                          {entry.login_status || "Success"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {historyTotal > 10 && (
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => fetchLoginHistory(Math.max(0, historyPage - 1))}
                      disabled={historyPage === 0}
                      className="px-3 py-1 text-sm rounded-lg bg-gray-100 dark:bg-[#1F2937] disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-gray-500">
                      Page {historyPage + 1} of {Math.ceil(historyTotal / 10)}
                    </span>
                    <button
                      onClick={() => fetchLoginHistory(historyPage + 1)}
                      disabled={(historyPage + 1) * 10 >= historyTotal}
                      className="px-3 py-1 text-sm rounded-lg bg-gray-100 dark:bg-[#1F2937] disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}

      {/* ================= POPUP MODAL ================= */}
      {popup && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#111827] p-6 rounded-xl shadow-xl w-[320px] text-center">
            <p className="text-lg font-semibold dark:text-white">{popup}</p>
            <button
              onClick={() => setPopup(null)}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
