// // import { useState, useRef } from "react";
// // import api from "../../../utils/axiosConfig";
// // import toast from "react-hot-toast";
// // import { UploadCloud, X, Send, Check, Save, FileText, ChevronDown, Clock, Trash2 } from "lucide-react";
// // import { useEffect } from "react";

// // import cloudIcon from "../../../assets/dashboard/cloud.png";

// // import ProductPopup from "./ProductPopup";
// // import PriorityPopup from "./PriorityPopup";
// // import SuccessPopup from "./SuccessPopup";
// // import CancelPopup from "./CancelPopup";

// // export default function CreateTicket() {
// //   const fileInputRef = useRef(null);

// //   const [form, setForm] = useState({
// //     product: "DataViz Analytics - Analytics",
// //     priority: "low",
// //     title: "",
// //     tag: "",
// //     description: "",
// //     screenshot: null,
// //     file: null,
// //   });

// //   const [errors, setErrors] = useState({});
// //   const [showSuccess, setShowSuccess] = useState(false);

// //   const priorities = [
// //     { key: "low", title: "Low Priority", desc: "Minor issue" },
// //     { key: "medium", title: "Medium Priority", desc: "Work affected" },
// //     { key: "high", title: "High Priority", desc: "Critical impact" },
// //     { key: "critical", title: "Critical Priority", desc: "Service down" },
// //   ];

// //   const handleBrowseClick = () => {
// //     fileInputRef.current.click();
// //   };

// //   const handleFileChange = (e) => {

// //     console.log("SELECTED FILE:", e.target.files[0]);

// //     setForm({ ...form, file: e.target.files[0] });
// //   };

// //   // VALIDATION
// //   const validate = () => {
// //     let newErrors = {};

// //     if (!form.product) newErrors.product = "Please select a product";
// //     if (!form.title) newErrors.title = "Please enter issue title";
// //     if (!form.description) newErrors.description = "Please enter description";

// //     setErrors(newErrors);
// //     return Object.keys(newErrors).length === 0;
// //   };

// //   // SUBMIT
// //   const handleSubmit = async () => {

// //   console.log("Submit button clicked");

// //   if (!validate()) return;

// //   try {

// //     const formData = new FormData();

// //     formData.append("product", form.product);

// //     formData.append("priority", form.priority);

// //     formData.append("issue_title", form.title);

// //     formData.append("description", form.description);

// //     if (form.file) {
// //       formData.append("screenshot", form.file);
// //     }

// //     const response = await api.post("/tickets/", formData, {
// //       withCredentials: true,
// //       headers: {
// //         "Content-Type": "multipart/form-data",
// //       },
// //     });

// //     console.log(response.data);

// //     toast.success("Ticket created successfully");

// //     setShowSuccess(true);

// //     setForm({
// //       product: "",
// //       priority: "low",
// //       title: "",
// //       tag: "",
// //       description: "",
// //       file: null,
// //     });

// //   } catch (error) {

// //     console.error(error);

// //     toast.error(
// //       error.response?.data?.detail || "Failed to create ticket"
// //     );
// //   }
// // };

// //   const [showDrafts, setShowDrafts] = useState(false);
// //   const [showCancelModal, setShowCancelModal] = useState(false);
// //   const [drafts, setDrafts] = useState([]);

// //   const [showProductDropdown, setShowProductDropdown] = useState(false);
// //   const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);

// //   const fetchDrafts = async () => {

// //   try {

// //   const response = await api.get("/tickets/drafts");

// //     setDrafts(response.data);

// //     console.log("DRAFTS:", response.data);

// //   } catch (error) {

// //     console.log("FETCH DRAFT ERROR:", error);

// //   }
// // };

// // useEffect(() => {

// //   fetchDrafts();

// // }, []);

// //   const handleSaveDraft = async () => {

// //   console.log("SAVE DRAFT CLICKED");

// //   try {

// //     const response = await api.post(
// //       "/tickets/drafts",
// //       {
// //         product: form.product,
// //         priority: form.priority,
// //         issue_title: form.title,
// //         description: form.description,
// //         screenshot: null,
// //       },
// //       {
// //         withCredentials: true,
// //       }
// //     );

// //     console.log("DRAFT SAVED:", response.data);

// //     toast.success("Draft saved successfully");

// //   } catch (error) {

// //     console.log("FULL ERROR:", error);

// //     toast.error("Failed to save draft");
// //   }
// // };

// // const handleContinueDraft = (d) => {

// //   setForm({
// //     product: d.product || "",
// //     priority: d.priority || "",
// //     title: d.issue_title || "",
// //     tag: "",
// //     description: d.description || "",
// //     file: null,
// //   });

// //   setShowDrafts(false);

// //   toast.success("Draft loaded successfully");
// // };

// //   const products = [
// //     "CloudSync Pro - Cloud Services",
// //     "SecureAuth - Security",
// //     "DataViz Analytics - Analytics",
// //     "TeamChat Enterprise - Communication",
// //     "ProjectHub - Productivity",
// //   ];

// //   return (
// //     <div className="w-full font-[Inter] bg-white dark:bg-[#101828] min-h-screen">

// //       {/* HEADER */}
// //       <div className="mb-6 flex justify-between items-center">
// //         <div>
// //           <h1 className="text-[30px] font-bold text-gray-900 dark:text-white">
// //             Create Support Ticket
// //           </h1>
// //           <p className="text-[16px] text-gray-500 dark:text-gray-400">
// //             Submit a support request and assign it to a team member
// //           </p>
// //         </div>

// //         {/* Draft Badge */}
// //         <div
// //           onClick={() => setShowDrafts(!showDrafts)}
// //           className="
// // flex items-center gap-2 
// // px-5 py-2.5 rounded-full 
// // border border-gray-200 dark:border-gray-600
// // bg-white dark:bg-[#101828]
// // shadow-sm hover:shadow-md transition
// // cursor-pointer
// // "
// //         >
// //           <div className="flex items-center gap-2 text-gray-700 dark:text-gray-400">

// //             {/* ICON */}
// //             <FileText size={16} className="text-gray-500 dark:text-gray-400" />

// //             {/* TEXT */}
// //             <span className="font-medium">Drafts</span>

// //             {/* COUNT BADGE */}
// //             <span className="ml-1 px-2 py-0.5 text-xs rounded-full 
// //     bg-orange-100 text-orange-600 
// //     dark:bg-orange-200/20 dark:text-orange-400">
// //               {drafts.length}
// //             </span>

// //             {/* ARROW */}
// //             <ChevronDown
// //               size={16}
// //               className={`ml-1 text-gray-400 transition-transform ${showDrafts ? "rotate-180" : ""}`}
// //             />
// //           </div>
// //         </div>
// //       </div>

// //       {showDrafts && (
// //         <div className="mb-6 bg-yellow-50 dark:bg-[#101828] border border-yellow-200 dark:border-yellow-700 p-5 rounded-[20px]">

// //           <div className="flex items-center gap-2 text-sm text-orange-600 mb-3">

// //             {/* ICON */}
// //             <div
// //               className="
// //       w-6 h-6
// //       rounded-md
// //       bg-orange-100
// //       flex items-center justify-center
// //     "
// //             >
// //               <Save size={14} className="text-orange-500" />
// //             </div>

// //             {/* TEXT */}
// //             <span>
// //               Saved Drafts — Click a draft to continue editing
// //             </span>

// //           </div>

// //           {drafts.length === 0 ? (
// //             <p className="text-gray-400 dark:text-gray-500 text-sm">No drafts available</p>
// //           ) : (
// //             drafts.map((d, i) => (
// //               <div
// //                 key={i}
// //                 className="
// //     flex items-center justify-between
// //     p-4 mb-3 rounded-[20px]
// //     border border-yellow-400 dark:border-yellow-500
// //     bg-white dark:bg-[#0B1220]
// //     shadow-sm
// //   "
// //               >
// //                 {/* LEFT SECTION */}
// //                 <div className="flex items-center gap-4">

// //                   {/* ICON */}
// //                   <div className="w-12 h-12 flex items-center justify-center rounded-xl 
// //       bg-orange-100 text-orange-500 
// //       dark:bg-orange-500/20 dark:text-orange-300">
// //                     <FileText size={20} />
// //                   </div>

// //                   {/* TEXT */}
// //                   <div>
// //                     <p className="font-semibold text-gray-900 dark:text-white">
// //                       {d.title || "Untitled Draft"}
// //                     </p>

// //                     <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">

// //                       {/* PRODUCT */}
// //                       <span>{d.product}</span>

// //                       <span>•</span>

// //                       {/* TIME */}
// //                       <span className="flex items-center gap-1">
// //                         <Clock size={14} />
// //                         Just now
// //                       </span>

// //                       {/* PRIORITY BADGE */}
// //                       <span className="ml-2 px-2 py-0.5 text-xs rounded-md 
// //             bg-green-100 text-green-600 
// //             dark:bg-green-500/20 dark:text-green-300">
// //                         Low
// //                       </span>
// //                     </div>
// //                   </div>
// //                 </div>

// //                 {/* RIGHT SECTION */}
// //                 <div className="flex items-center gap-3">

// //                   {/* CONTINUE BUTTON */}
// //                   <button
// //                     onClick={() => handleContinueDraft(d)}
// //                     className="
// //         px-5 py-2 rounded-xl text-white font-medium
// //         bg-blue-500
// //         shadow-[0_10px_24px_rgba(37,99,235,0.30)]
// //     hover:shadow-[0_14px_30px_rgba(37,99,235,0.38)]

// //     transition-all duration-300
// //       "
// //                   >
// //                     Continue
// //                   </button>

// //                   {/* DELETE */}
// //                   <button
// //                     onClick={async () => {

// //                       try {

// //                         await api.delete(`/tickets/drafts/${d.id}`);

// //                         setDrafts(drafts.filter((draft) => draft.id !== d.id));

// //                         toast.success("Draft deleted successfully");

// //                       } catch (error) {

// //                         console.log(error);

// //                         toast.error("Failed to delete draft");

// //                       }

// //                     }}
// //                     className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1F2937]"
// //                   >
// //                     <Trash2 size={18} className="text-gray-400" />
// //                   </button>
// //                 </div>
// //               </div>
// //             ))
// //           )}
// //         </div>
// //       )}

// //       {/* FORM */}
// //       <div className="bg-white dark:bg-[#101828] border dark:border-gray-700 rounded-[24px] p-6 lg:p-8">

// //         {/* PRODUCT */}


// //         <div className="mb-6 relative">
// //           <label className="text-[14px] font-medium text-gray-700 dark:text-white gap-3">
// //             Select Product <span className="text-red-500">*</span>
// //           </label>

// //           <div
// //             onClick={() => setShowProductDropdown(true)}
// //             className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
// //                         border border-gray-200 dark:border-gray-600 
// //                         bg-white dark:bg-[#0A111F] 
// //                         text-gray-900 dark:text-gray-300
// //                         flex items-center justify-between cursor-pointer"
// //           >
// //             <span className={form.product ? "" : "text-gray-400"}>
// //               {form.product || "Choose the product"}
// //             </span>
// //             ▼
// //           </div>
// //         </div>


// //         {showProductDropdown && (
// //           <ProductPopup
// //             products={products}
// //             form={form}
// //             setForm={setForm}
// //             setShowProductDropdown={setShowProductDropdown}
// //           />
// //         )}
// //         {/* PRIORITY */}
// //         <div className="mb-6">
// //           <label className="text-[14px] font-medium text-gray-700 dark:text-gray-300 gap-3">
// //             Priority Level <span className="text-red-500">*</span>
// //           </label>

// //           <div
// //             onClick={() => setShowPriorityDropdown(true)}
// //             className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
// // border border-gray-200 dark:border-gray-600 
// // bg-white dark:bg-[#0A111F] 
// // text-gray-900 dark:text-gray-300
// // flex items-center justify-between cursor-pointer"
// //           >
// //             <span>
// //               {priorities.find(p => p.key === form.priority)?.title || "Choose the Priority"}
// //             </span>
// //             ▼
// //           </div>
// //         </div>

// //         {showPriorityDropdown && (
// //           <PriorityPopup
// //             priorities={priorities}
// //             form={form}
// //             setForm={setForm}
// //             setShowPriorityDropdown={setShowPriorityDropdown}
// //           />
// //         )}
// //         {/* TITLE + TAG */}
// //         <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">

// //           {/* ISSUE TITLE */}
// //           <div>
// //             <label className="text-[14px] font-medium text-gray-700 dark:text-white gap-3">
// //               Issue Title <span className="text-red-500">*</span>
// //             </label>

// //             <input
// //               type="text"
// //               placeholder="Brief description of your issue"
// //               value={form.title}
// //               onChange={(e) =>
// //                 setForm({ ...form, title: e.target.value })
// //               }
// //               className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
// //       border border-gray-200 dark:border-gray-600 
// //       bg-white dark:bg-[#0A111F] 
// //       text-gray-900 dark:text-white"
// //             />
// //           </div>

// //           {/* TAG */}
// //           <div>
// //             <label className="text-[14px] font-medium text-gray-700 dark:text-white">
// //               Tag
// //             </label>

// //             <input
// //               type="text"
// //               placeholder="Tag your issue with # Symbol"
// //               value={form.tag}
// //               onChange={(e) =>
// //                 setForm({ ...form, tag: e.target.value })
// //               }
// //               className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
// //       border border-gray-200 dark:border-gray-600 
// //       bg-white dark:bg-[#0A111F] 
// //       text-gray-900 dark:text-white"
// //             />
// //           </div>

// //         </div>
// //         {/* DESCRIPTION */}
// //         <div className="mb-6">
// //           <label className="text-[14px] font-medium text-gray-700 dark:text-white gap-3">
// //             Description <span className="text-red-500">*</span>
// //           </label>

// //           <textarea
// //             rows={1}
// //             placeholder="Please provide detailed information about your issue, including steps to reproduce if applicable"
// //             value={form.description}
// //             onChange={(e) => {
// //               setForm({ ...form, description: e.target.value });

// //               e.target.style.height = "auto";
// //               e.target.style.height = `${e.target.scrollHeight}px`;
// //             }}
// //             className="
// //     w-full mt-2
// //     min-h-[62px]  
// //     rounded-[14px]
// //     px-4 py-4
// //     text-sm
// //     resize-none
// //     overflow-hidden
// //     border border-gray-200 dark:border-gray-600
// //     bg-white dark:bg-[#0A111F]
// //     text-gray-900 dark:text-white
// //     leading-[24px]
// //   "
// //           />
// //         </div>


// //         {/* FILE UPLOAD */}
// //         <div className="mb-8">

// //           <label className="text-[14px] font-medium text-gray-700 dark:text-white">
// //             Upload the issue screenshot (Optional):
// //           </label>

// //           <div
// //             className="
// //     mt-4
// //     border-2 border-dashed
// //     border-gray-300 dark:border-gray-600
// //     rounded-[20px]
// //     bg-white dark:bg-[#0A111F]
// //     py-12 px-6
// //     text-center
// //   "
// //           >

// //             {/* ICON */}
// //             <div className="flex justify-center mb-8">
// //               <img
// //                 src={cloudIcon}
// //                 alt="upload"
// //                 className="w-[92px] h-[92px] object-contain"
// //               />
// //             </div>


// //             {/* TITLE */}
// //             <p className="text-[20px] font-medium text-gray-800 dark:text-white">
// //               Choose a file or drag & drop it here
// //             </p>

// //             {/* SUBTEXT */}
// //             <p className="mt-2 text-[14px] text-gray-400">
// //               JPEG, PNG, PDF, and MP4 formats, up to 50MB
// //             </p>

// //             {/* BUTTON */}
// //             <button
// //               onClick={handleBrowseClick}
// //               className="
// //       mt-6
// //       px-8 py-2.5
// //       rounded-full
// //       bg-[#B7D3FF]
// //       text-[#2563EB]
// //       font-medium
// //       hover:bg-[#9FC3FF]
// //       transition
// //     "
// //             >
// //               Browse File
// //             </button>

// //             <input
// //               type="file"
// //               ref={fileInputRef}
// //               className="hidden"
// //               onChange={handleFileChange}
// //             />

// //             {form.file && (
// //               <p className="mt-4 text-sm text-green-600">
// //                 {form.file.name}
// //               </p>
// //             )}
// //           </div>
// //         </div>

// //         {/* BUTTONS */}
// //         <div className="flex justify-between flex-wrap gap-4">

// //           <div className="flex gap-4">
// //             <button
// //               onClick={() => setShowCancelModal(true)}
// //               className="px-6 py-3 border dark:border-gray-600 rounded-[14px] flex gap-2 items-center text-gray-900 dark:text-[#364153] dark:bg-[#FFFFFF]"
// //             >
// //               <X size={16} />
// //               Cancel
// //             </button>

// //             <button
// //               type="button"
// //               onClick={handleSaveDraft}
// //               style={{ zIndex: 9999, position: "relative" }}
// //               className="px-6 py-3 border dark:border-gray-600 rounded-[14px] flex gap-2 items-center text-orange-500 dark:text-orange-400 dark:bg-[#FFFBEB]"
// //             >
// //               <Save size={16} />
// //               Save as Draft
// //             </button>
// //           </div>

// //           <button
// //             onClick={handleSubmit}
// //             className="
// //     px-6 py-3
// //     bg-[#2563EB]
// //     text-white
// //     rounded-[14px]

// //     flex items-center gap-3

// //     shadow-[0_10px_24px_rgba(37,99,235,0.30)]
// //     hover:shadow-[0_14px_30px_rgba(37,99,235,0.38)]

// //     transition-all duration-300
// //   "
// //           >

// //             {/* ICON BOX */}
// //             <div
// //               className="
// //       w-7 h-7
// //       rounded-[10px]
// //       bg-white/15
// //       flex items-center justify-center
// //     "
// //             >
// //               <Send size={15} />
// //             </div>

// //             <span className="font-medium">
// //               Submit Ticket
// //             </span>

// //           </button>

// //         </div>
// //       </div>

// //       {/* TIPS SECTION */}
// //       <div className="mt-6 bg-blue-50 dark:bg-[#0A111F] p-6 rounded-[20px]">
// //         <h3 className="font-semibold mb-3 text-black-100 dark:text-blue-300 ">Tips for a great ticket</h3>
// //         <ul className="text-sm text-blue-700 dark:text-blue-700 space-y-3">
// //           {[
// //             "Be specific about the issue and when it started",
// //             "Include steps to reproduce the problem",
// //             "Mention any error messages or codes",
// //             "Note affected users or environments",
// //           ].map((text, i) => (
// //             <li key={i} className="flex items-start gap-3">

// //               {/* NUMBER BADGE */}
// //               <span className="min-w-[22px] h-[22px] flex items-center justify-center rounded-full text-xs font-semibold 
// //       bg-blue-100 text-blue-600 dark:bg-[#DBEAFE] dark:text-blue-600">
// //                 {i + 1}
// //               </span>

// //               {/* TEXT */}
// //               <span>{text}</span>
// //             </li>
// //           ))}
// //         </ul>
// //       </div>

// //       {/* SUCCESS MODAL */}
// //       {showSuccess && (
// //         <SuccessPopup
// //           setShowSuccess={setShowSuccess}
// //         />
// //       )}
// //       {showCancelModal && (
// //         <CancelPopup
// //           setShowCancelModal={setShowCancelModal}
// //           setForm={setForm}
// //         />
// //       )}
// //     </div>
// //   );
// // }

// import { useState, useRef } from "react";
// import api from "../../../utils/axiosConfig";
// import toast from "react-hot-toast";
// import { UploadCloud, X, Send, Check, Save, FileText, ChevronDown, Clock, Trash2 } from "lucide-react";
// import { useEffect } from "react";

// import cloudIcon from "../../../assets/dashboard/cloud.png";

// import ProductPopup from "./ProductPopup";
// import PriorityPopup from "./PriorityPopup";
// import SuccessPopup from "./SuccessPopup";
// import CancelPopup from "./CancelPopup";

// export default function CreateTicket() {
//   const fileInputRef = useRef(null);

//   const [form, setForm] = useState({
//     product: "DataViz Analytics - Analytics",
//     priority: "low",
//     title: "",
//     tag: "",
//     description: "",
//     screenshot: null,
//     file: null,
//   });

//   const [errors, setErrors] = useState({});
//   const [showSuccess, setShowSuccess] = useState(false);

//   const priorities = [
//     { key: "low", title: "Low Priority", desc: "Minor issue" },
//     { key: "medium", title: "Medium Priority", desc: "Work affected" },
//     { key: "high", title: "High Priority", desc: "Critical impact" },
//     { key: "critical", title: "Critical Priority", desc: "Service down" },
//   ];

//   const handleBrowseClick = () => {
//     fileInputRef.current.click();
//   };

//   const handleFileChange = (e) => {

//     console.log("SELECTED FILE:", e.target.files[0]);

//     setForm({ ...form, file: e.target.files[0] });
//   };

//   // VALIDATION
//   const validate = () => {
//     let newErrors = {};

//     if (!form.product) newErrors.product = "Please select a product";
//     if (!form.title) newErrors.title = "Please enter issue title";
//     if (!form.description) newErrors.description = "Please enter description";

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // SUBMIT
//   const handleSubmit = async () => {

//     console.log("Submit button clicked");

//     if (!validate()) return;

//     try {

//       const formData = new FormData();

//       formData.append("product", form.product);

//       formData.append("priority", form.priority);

//       formData.append("issue_title", form.title);

//       formData.append("description", form.description);

//       if (form.file) {
//         formData.append("screenshot", form.file);
//       }

//       const response = await api.post("/tickets/", formData, {
//         withCredentials: true,
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       console.log(response.data);

//       toast.success("Ticket created successfully");

//       setShowSuccess(true);

//       setForm({
//         product: "",
//         priority: "low",
//         title: "",
//         tag: "",
//         description: "",
//         file: null,
//       });

//     } catch (error) {

//       console.error(error);

//       toast.error(
//         error.response?.data?.detail || "Failed to create ticket"
//       );
//     }
//   };

//   const [showDrafts, setShowDrafts] = useState(false);
//   const [showCancelModal, setShowCancelModal] = useState(false);
//   const [drafts, setDrafts] = useState([]);

//   const [showProductDropdown, setShowProductDropdown] = useState(false);
//   const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);

//   const fetchDrafts = async () => {

//     try {

//       const response = await api.get("/tickets/drafts");

//       setDrafts(response.data);

//       console.log("DRAFTS:", response.data);

//     } catch (error) {

//       console.log("FETCH DRAFT ERROR:", error);

//     }
//   };

//   useEffect(() => {

//     fetchDrafts();

//   }, []);

//   const handleSaveDraft = async () => {

//     console.log("SAVE DRAFT CLICKED");

//     try {

//       const response = await api.post(
//         "/tickets/drafts",
//         {
//           product: form.product,
//           priority: form.priority,
//           issue_title: form.title,
//           description: form.description,
//           screenshot: null,
//         },
//         {
//           withCredentials: true,
//         }
//       );

//       console.log("DRAFT SAVED:", response.data);

//       toast.success("Draft saved successfully");

//     } catch (error) {

//       console.log("FULL ERROR:", error);

//       toast.error("Failed to save draft");
//     }
//   };

//   const handleContinueDraft = (d) => {

//     setForm({
//       product: d.product || "",
//       priority: d.priority || "",
//       title: d.issue_title || "",
//       tag: "",
//       description: d.description || "",
//       file: null,
//     });

//     setShowDrafts(false);

//     toast.success("Draft loaded successfully");
//   };

//   const products = [
//     "CloudSync Pro - Cloud Services",
//     "SecureAuth - Security",
//     "DataViz Analytics - Analytics",
//     "TeamChat Enterprise - Communication",
//     "ProjectHub - Productivity",
//   ];

//   return (
//     <div className="w-full font-[Inter] bg-white dark:bg-[#101828] min-h-screen">

//       {/* HEADER */}
//       <div className="mb-6 flex justify-between items-center">
//         <div>
//           <h1 className="text-[30px] font-bold text-gray-900 dark:text-white">
//             Create Support Ticket
//           </h1>
//           <p className="text-[16px] text-gray-500 dark:text-gray-400">
//             Submit a support request and assign it to a team member
//           </p>
//         </div>

//         {/* Draft Badge */}
//         <div
//           onClick={() => setShowDrafts(!showDrafts)}
//           className="
// flex items-center gap-2 
// px-5 py-2.5 rounded-full 
// border border-gray-200 dark:border-gray-600
// bg-white dark:bg-[#101828]
// shadow-sm hover:shadow-md transition
// cursor-pointer
// "
//         >
//           <div className="flex items-center gap-2 text-gray-700 dark:text-gray-400">

//             {/* ICON */}
//             <FileText size={16} className="text-gray-500 dark:text-gray-400" />

//             {/* TEXT */}
//             <span className="font-medium">Drafts</span>

//             {/* COUNT BADGE */}
//             <span className="ml-1 px-2 py-0.5 text-xs rounded-full 
//     bg-orange-100 text-orange-600 
//     dark:bg-orange-200/20 dark:text-orange-400">
//               {drafts.length}
//             </span>

//             {/* ARROW */}
//             <ChevronDown
//               size={16}
//               className={`ml-1 text-gray-400 transition-transform ${showDrafts ? "rotate-180" : ""}`}
//             />
//           </div>
//         </div>
//       </div>

//       {showDrafts && (
//         <div className="mb-6 bg-yellow-50 dark:bg-[#101828] border border-yellow-200 dark:border-yellow-700 p-5 rounded-[20px]">

//           <div className="flex items-center gap-2 text-sm text-orange-600 mb-3">

//             {/* ICON */}
//             <div
//               className="
//       w-6 h-6
//       rounded-md
//       bg-orange-100
//       flex items-center justify-center
//     "
//             >
//               <Save size={14} className="text-orange-500" />
//             </div>

//             {/* TEXT */}
//             <span>
//               Saved Drafts — Click a draft to continue editing
//             </span>

//           </div>

//           {drafts.length === 0 ? (
//             <p className="text-gray-400 dark:text-gray-500 text-sm">No drafts available</p>
//           ) : (
//             drafts.map((d, i) => (
//               <div
//                 key={i}
//                 className="
//     flex items-center justify-between
//     p-4 mb-3 rounded-[20px]
//     border border-yellow-400 dark:border-yellow-500
//     bg-white dark:bg-[#0B1220]
//     shadow-sm
//   "
//               >
//                 {/* LEFT SECTION */}
//                 <div className="flex items-center gap-4">

//                   {/* ICON */}
//                   <div className="w-12 h-12 flex items-center justify-center rounded-xl 
//       bg-orange-100 text-orange-500 
//       dark:bg-orange-500/20 dark:text-orange-300">
//                     <FileText size={20} />
//                   </div>

//                   {/* TEXT */}
//                   <div>
//                     <p className="font-semibold text-gray-900 dark:text-white">
//                       {d.title || "Untitled Draft"}
//                     </p>

//                     <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">

//                       {/* PRODUCT */}
//                       <span>{d.product}</span>

//                       <span>•</span>

//                       {/* TIME */}
//                       <span className="flex items-center gap-1">
//                         <Clock size={14} />
//                         Just now
//                       </span>

//                       {/* PRIORITY BADGE */}
//                       <span className="ml-2 px-2 py-0.5 text-xs rounded-md 
//             bg-green-100 text-green-600 
//             dark:bg-green-500/20 dark:text-green-300">
//                         Low
//                       </span>
//                     </div>
//                   </div>
//                 </div>

//                 {/* RIGHT SECTION */}
//                 <div className="flex items-center gap-3">

//                   {/* CONTINUE BUTTON */}
//                   <button
//                     onClick={() => handleContinueDraft(d)}
//                     className="
//         px-5 py-2 rounded-xl text-white font-medium
//         bg-blue-500
//         shadow-[0_10px_24px_rgba(37,99,235,0.30)]
//     hover:shadow-[0_14px_30px_rgba(37,99,235,0.38)]

//     transition-all duration-300
//       "
//                   >
//                     Continue
//                   </button>

//                   {/* DELETE */}
//                   <button
//                     onClick={async () => {

//                       try {

//                         await api.delete(`/tickets/drafts/${d.id}`);

//                         setDrafts(drafts.filter((draft) => draft.id !== d.id));

//                         toast.success("Draft deleted successfully");

//                       } catch (error) {

//                         console.log(error);

//                         toast.error("Failed to delete draft");

//                       }

//                     }}
//                     className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1F2937]"
//                   >
//                     <Trash2 size={18} className="text-gray-400" />
//                   </button>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       )}

//       {/* FORM */}
//       <div className="bg-white dark:bg-[#101828] border dark:border-gray-700 rounded-[24px] p-6 lg:p-8">

//         {/* PRODUCT */}


//         <div className="mb-6 relative">
//           <label className="text-[14px] font-medium text-gray-700 dark:text-white gap-3">
//             Select Product <span className="text-red-500">*</span>
//           </label>

//           <div
//             onClick={() => setShowProductDropdown(true)}
//             className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
//                         border border-gray-200 dark:border-gray-600 
//                         bg-white dark:bg-[#0A111F] 
//                         text-gray-900 dark:text-gray-300
//                         flex items-center justify-between cursor-pointer"
//           >
//             <span className={form.product ? "" : "text-gray-400"}>
//               {form.product || "Choose the product"}
//             </span>
//             ▼
//           </div>
//         </div>


//         {showProductDropdown && (
//           <ProductPopup
//             products={products}
//             form={form}
//             setForm={setForm}
//             setShowProductDropdown={setShowProductDropdown}
//           />
//         )}
//         {/* PRIORITY */}
//         <div className="mb-6">
//           <label className="text-[14px] font-medium text-gray-700 dark:text-gray-300 gap-3">
//             Priority Level <span className="text-red-500">*</span>
//           </label>

//           <div
//             onClick={() => setShowPriorityDropdown(true)}
//             className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
// border border-gray-200 dark:border-gray-600 
// bg-white dark:bg-[#0A111F] 
// text-gray-900 dark:text-gray-300
// flex items-center justify-between cursor-pointer"
//           >
//             <span>
//               {priorities.find(p => p.key === form.priority)?.title || "Choose the Priority"}
//             </span>
//             ▼
//           </div>
//         </div>

//         {showPriorityDropdown && (
//           <PriorityPopup
//             priorities={priorities}
//             form={form}
//             setForm={setForm}
//             setShowPriorityDropdown={setShowPriorityDropdown}
//           />
//         )}
//         {/* TITLE + TAG */}
//         <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">

//           {/* ISSUE TITLE */}
//           <div>
//             <label className="text-[14px] font-medium text-gray-700 dark:text-white gap-3">
//               Issue Title <span className="text-red-500">*</span>
//             </label>

//             <input
//               type="text"
//               placeholder="Brief description of your issue"
//               value={form.title}
//               onChange={(e) =>
//                 setForm({ ...form, title: e.target.value })
//               }
//               className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
//       border border-gray-200 dark:border-gray-600 
//       bg-white dark:bg-[#0A111F] 
//       text-gray-900 dark:text-white"
//             />
//           </div>

//           {/* TAG */}
//           <div>
//             <label className="text-[14px] font-medium text-gray-700 dark:text-white">
//               Tag
//             </label>

//             <input
//               type="text"
//               placeholder="Tag your issue with # Symbol"
//               value={form.tag}
//               onChange={(e) =>
//                 setForm({ ...form, tag: e.target.value })
//               }
//               className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm 
//       border border-gray-200 dark:border-gray-600 
//       bg-white dark:bg-[#0A111F] 
//       text-gray-900 dark:text-white"
//             />
//           </div>

//         </div>
//         {/* DESCRIPTION */}
//         <div className="mb-6">
//           <label className="text-[14px] font-medium text-gray-700 dark:text-white gap-3">
//             Description <span className="text-red-500">*</span>
//           </label>

//           <textarea
//             rows={1}
//             placeholder="Please provide detailed information about your issue, including steps to reproduce if applicable"
//             value={form.description}
//             onChange={(e) => {
//               setForm({ ...form, description: e.target.value });

//               e.target.style.height = "auto";
//               e.target.style.height = `${e.target.scrollHeight}px`;
//             }}
//             className="
//     w-full mt-2
//     min-h-[62px]  
//     rounded-[14px]
//     px-4 py-4
//     text-sm
//     resize-none
//     overflow-hidden
//     border border-gray-200 dark:border-gray-600
//     bg-white dark:bg-[#0A111F]
//     text-gray-900 dark:text-white
//     leading-[24px]
//   "
//           />
//         </div>


//         {/* FILE UPLOAD */}
//         <div className="mb-8">

//           <label className="text-[14px] font-medium text-gray-700 dark:text-white">
//             Upload the issue screenshot (Optional):
//           </label>

//           <div
//             className="
//     mt-4
//     border-2 border-dashed
//     border-gray-300 dark:border-gray-600
//     rounded-[20px]
//     bg-white dark:bg-[#0A111F]
//     py-12 px-6
//     text-center
//   "
//           >

//             {/* ICON */}
//             <div className="flex justify-center mb-8">
//               <img
//                 src={cloudIcon}
//                 alt="upload"
//                 className="w-[92px] h-[92px] object-contain"
//               />
//             </div>


//             {/* TITLE */}
//             <p className="text-[20px] font-medium text-gray-800 dark:text-white">
//               Choose a file or drag & drop it here
//             </p>

//             {/* SUBTEXT */}
//             <p className="mt-2 text-[14px] text-gray-400">
//               JPEG, PNG, PDF, and MP4 formats, up to 50MB
//             </p>

//             {/* BUTTON */}
//             <button
//               onClick={handleBrowseClick}
//               className="
//       mt-6
//       px-8 py-2.5
//       rounded-full
//       bg-[#B7D3FF]
//       text-[#2563EB]
//       font-medium
//       hover:bg-[#9FC3FF]
//       transition
//     "
//             >
//               Browse File
//             </button>

//             <input
//               type="file"
//               ref={fileInputRef}
//               className="hidden"
//               onChange={handleFileChange}
//             />

//             {form.file && (
//               <p className="mt-4 text-sm text-green-600">
//                 {form.file.name}
//               </p>
//             )}
//           </div>
//         </div>

//         {/* BUTTONS - FIXED FOR OVERFLOW */}
//         <div className="flex flex-col sm:flex-row justify-between gap-4 mt-6">
//           <div className="flex flex-wrap gap-3 order-2 sm:order-1">
//             <button
//               onClick={() => setShowCancelModal(true)}
//               className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 border dark:border-gray-600 rounded-[14px] flex gap-2 items-center justify-center text-gray-900 dark:text-gray-300 bg-white dark:bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 transition"
//             >
//               <X size={16} />
//               <span>Cancel</span>
//             </button>

//             <button
//               type="button"
//               onClick={handleSaveDraft}
//               className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 border dark:border-gray-600 rounded-[14px] flex gap-2 items-center justify-center text-orange-500 dark:text-orange-400 bg-orange-50 dark:bg-[#FFFBEB] hover:bg-orange-100 dark:hover:bg-orange-50/20 transition"
//             >
//               <Save size={16} />
//               <span className="whitespace-nowrap">Save as Draft</span>
//             </button>
//           </div>

//           <button
//             onClick={handleSubmit}
//             className="order-1 sm:order-2 px-4 sm:px-6 py-2.5 bg-[#2563EB] text-white rounded-[14px] flex items-center justify-center gap-3 shadow-[0_10px_24px_rgba(37,99,235,0.30)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.38)] transition-all duration-300"
//           >
//             <div className="w-7 h-7 rounded-[10px] bg-white/15 flex items-center justify-center">
//               <Send size={15} />
//             </div>
//             <span className="font-medium whitespace-nowrap">Submit Ticket</span>
//           </button>
//         </div>
//       </div>

//       {/* TIPS SECTION */}
//       <div className="mt-6 bg-blue-50 dark:bg-[#0A111F] p-6 rounded-[20px]">
//         <h3 className="font-semibold mb-3 text-black-100 dark:text-blue-300 ">Tips for a great ticket</h3>
//         <ul className="text-sm text-blue-700 dark:text-blue-700 space-y-3">
//           {[
//             "Be specific about the issue and when it started",
//             "Include steps to reproduce the problem",
//             "Mention any error messages or codes",
//             "Note affected users or environments",
//           ].map((text, i) => (
//             <li key={i} className="flex items-start gap-3">

//               {/* NUMBER BADGE */}
//               <span className="min-w-[22px] h-[22px] flex items-center justify-center rounded-full text-xs font-semibold 
//       bg-blue-100 text-blue-600 dark:bg-[#DBEAFE] dark:text-blue-600">
//                 {i + 1}
//               </span>

//               {/* TEXT */}
//               <span>{text}</span>
//             </li>
//           ))}
//         </ul>
//       </div>

//       {/* SUCCESS MODAL */}
//       {showSuccess && (
//         <SuccessPopup
//           setShowSuccess={setShowSuccess}
//         />
//       )}
//       {showCancelModal && (
//         <CancelPopup
//           setShowCancelModal={setShowCancelModal}
//           setForm={setForm}
//         />
//       )}
//     </div>
//   );
// }
import { useState, useRef } from "react";
import api from "../../../utils/axiosConfig";
import { useToast } from "../../../components/Toast";
import { X, Send, Save, FileText, ChevronDown, Clock, Trash2 } from "lucide-react";
import { useEffect } from "react";

import cloudIcon from "../../../assets/dashboard/cloud.png";

import PriorityPopup from "./PriorityPopup";
import SuccessPopup from "./SuccessPopup";
import CancelPopup from "./CancelPopup";

export default function CreateTicket() {
  const fileInputRef = useRef(null);
  const toast = useToast();

  const [form, setForm] = useState({
    department: "",
    project: "",
    priority: "low",
    title: "",
    tag: "",
    description: "",
    screenshot: null,
    file: null,
  });

  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  // Validation state for real-time validation
  const [titleError, setTitleError] = useState("");
  const [tagError, setTagError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");

  const priorities = [
    { key: "low", title: "Low Priority", desc: "Minor issue" },
    { key: "medium", title: "Medium Priority", desc: "Work affected" },
    { key: "high", title: "High Priority", desc: "Critical impact" },
    { key: "critical", title: "Critical Priority", desc: "Service down" },
  ];

  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [drafts, setDrafts] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);

  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    console.log("SELECTED FILE:", e.target.files[0]);
    setForm({ ...form, file: e.target.files[0] });
  };

  // Validation functions
  const validateTitle = (value) => {
    if (!value) {
      setTitleError("");
      return true;
    }
    if (value.length > 50) {
      setTitleError("Title must not exceed 50 characters");
      return false;
    }
    if (/\d/.test(value)) {
      setTitleError("Title should not contain numbers");
      return false;
    }
    if (/[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>\/?]+/.test(value)) {
      setTitleError("Title should not contain special characters");
      return false;
    }
    setTitleError("");
    return true;
  };

  const validateTag = (value) => {
    if (!value) {
      setTagError("");
      return true;
    }
    if (value.length > 50) {
      setTagError("Tag must not exceed 50 characters");
      return false;
    }
    setTagError("");
    return true;
  };

  const validateDescription = (value) => {
    if (!value) {
      setDescriptionError("");
      return true;
    }
    if (value.length > 200) {
      setDescriptionError("Description must not exceed 200 characters");
      return false;
    }
    if (/\d/.test(value)) {
      setDescriptionError("Description should not contain numbers");
      return false;
    }
    if (/[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>\/?]+/.test(value)) {
      setDescriptionError("Description should not contain special characters");
      return false;
    }
    setDescriptionError("");
    return true;
  };

  // Handle title change with validation
  const handleTitleChange = (e) => {
    const value = e.target.value;
    setForm({ ...form, title: value });
    validateTitle(value);
  };

  // Handle tag change with validation
  const handleTagChange = (e) => {
    const value = e.target.value;
    setForm({ ...form, tag: value });
    validateTag(value);
  };

  // Handle description change with validation
  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    setForm({ ...form, description: value });
    validateDescription(value);
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  // VALIDATION for submit
  const validate = () => {
    let newErrors = {};
    if (!form.department) newErrors.department = "Please select a department";
    if (!form.project) newErrors.project = "Please select a project";
    
    // Title validation
    if (!form.title) {
      newErrors.title = "Please enter issue title";
    } else if (form.title.length > 50) {
      newErrors.title = "Title must not exceed 50 characters";
    } else if (/\d/.test(form.title)) {
      newErrors.title = "Title should not contain numbers";
    } else if (/[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>\/?]+/.test(form.title)) {
      newErrors.title = "Title should not contain special characters";
    }

    // Tag validation
    if (form.tag && form.tag.length > 50) {
      newErrors.tag = "Tag must not exceed 50 characters";
    }

    // Description validation
    if (!form.description) {
      newErrors.description = "Please enter description";
    } else if (form.description.length > 200) {
      newErrors.description = "Description must not exceed 200 characters";
    } else if (/\d/.test(form.description)) {
      newErrors.description = "Description should not contain numbers";
    } else if (/[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>\/?]+/.test(form.description)) {
      newErrors.description = "Description should not contain special characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // SUBMIT
  const handleSubmit = async () => {
    console.log("Submit button clicked");
    console.log("Form data:", form);

    if (!validate()) {
      toast.error("Please fix all validation errors ❌");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("department", form.department);
      formData.append("project", form.project);
      formData.append("priority", form.priority);
      formData.append("issue_title", form.title);
      formData.append("description", form.description);

      if (form.file) {
        formData.append("screenshot", form.file);
      }

      console.log("Sending FormData:");
      for (let [key, value] of formData.entries()) {
        console.log(key, ":", value);
      }

      const response = await api.post("/tickets/", formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Response:", response.data);

      toast.success("Ticket created successfully ✅");

      setShowSuccess(true);

      setForm({
        department: "",
        project: "",
        priority: "low",
        title: "",
        tag: "",
        description: "",
        file: null,
      });
      
      setTitleError("");
      setTagError("");
      setDescriptionError("");

    } catch (error) {
      console.error("Submit error:", error);
      console.error("Error response:", error.response?.data);

      toast.error(
        error.response?.data?.detail || "Failed to create ticket ❌"
      );
    }
  };

  const fetchDrafts = async () => {
    try {
      const response = await api.get("/tickets/drafts");
      setDrafts(response.data);
      console.log("DRAFTS:", response.data);
    } catch (error) {
      console.log("FETCH DRAFT ERROR:", error);
      if (error.response) {
        console.log("Response status:", error.response.status);
        console.log("Response data:", error.response.data);
      }
      toast.error("Failed to fetch drafts ❌");
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get("/departments");
      console.log("Departments:", response.data);
      setDepartments(response.data);
    } catch (error) {
      console.log("Department fetch error:", error);
      toast.error("Failed to fetch departments ❌");
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await api.get("/projects/");
      console.log("Projects:", response.data);
      setProjects(response.data);
    } catch (error) {
      console.log("Project fetch error:", error);
      toast.error("Failed to fetch projects ❌");
    }
  };

  useEffect(() => {
    fetchDrafts();
    fetchDepartments();
    fetchProjects();
  }, []);

  const handleSaveDraft = async () => {
    console.log("SAVE DRAFT CLICKED");

    try {
      const response = await api.post(
        "/tickets/drafts",
        {
          department: form.department,
          project: form.project,
          priority: form.priority,
          issue_title: form.title,
          description: form.description,
          screenshot: null,
        },
        {
          withCredentials: true,
        }
      );

      console.log("DRAFT SAVED:", response.data);
      toast.success("Draft saved successfully ✅");
      await fetchDrafts();

    } catch (error) {
      console.log("FULL ERROR:", error);
      toast.error(error.response?.data?.detail || "Failed to save draft ❌");
    }
  };

  const handleContinueDraft = (d) => {
    setForm({
      department: d.department || "",
      project: d.project || "",
      priority: d.priority || "low",
      title: d.issue_title || "",
      tag: "",
      description: d.description || "",
      file: null,
    });

    setShowDrafts(false);
    toast.success("Draft loaded successfully ✅");
  };

  const handleDeleteDraft = async (draftId) => {
    try {
      await api.delete(`/tickets/drafts/${draftId}`);
      setDrafts(drafts.filter((draft) => draft.id !== draftId));
      toast.success("Draft deleted successfully ✅");
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete draft ❌");
    }
  };

  return (
    <div className="w-full font-[Inter] bg-white dark:bg-[#101828] min-h-screen">

      {/* HEADER */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-[30px] font-bold text-gray-900 dark:text-white">
            Create Support Ticket
          </h1>
          <p className="text-[16px] text-gray-500 dark:text-gray-400">
            Submit a support request and assign it to a team member
          </p>
        </div>

        {/* Draft Badge */}
        <div
          onClick={() => setShowDrafts(!showDrafts)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#101828] shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-400">
            <FileText size={16} className="text-gray-500 dark:text-gray-400" />
            <span className="font-medium">Drafts</span>
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-600 dark:bg-orange-200/20 dark:text-orange-400">
              {drafts.length}
            </span>
            <ChevronDown
              size={16}
              className={`ml-1 text-gray-400 transition-transform ${showDrafts ? "rotate-180" : ""}`}
            />
          </div>
        </div>
      </div>

      {showDrafts && (
        <div className="mb-6 bg-yellow-50 dark:bg-[#101828] border border-yellow-200 dark:border-yellow-700 p-5 rounded-[20px]">
          <div className="flex items-center gap-2 text-sm text-orange-600 mb-3">
            <div className="w-6 h-6 rounded-md bg-orange-100 flex items-center justify-center">
              <Save size={14} className="text-orange-500" />
            </div>
            <span>Saved Drafts — Click a draft to continue editing</span>
          </div>

          {drafts.length === 0 ? (
            <p className="text-gray-400 dark:text-gray-500 text-sm">No drafts available</p>
          ) : (
            drafts.map((d, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-4 mb-3 rounded-[20px] border border-yellow-400 dark:border-yellow-500 bg-white dark:bg-[#0B1220] shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-orange-100 text-orange-500 dark:bg-orange-500/20 dark:text-orange-300">
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {d.issue_title || "Untitled Draft"}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <span>{d.department}</span>
                      <span>•</span>
                      <span>{d.project}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        Just now
                      </span>
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-md bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-300">
                        {d.priority || "Low"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleContinueDraft(d)}
                    className="px-5 py-2 rounded-xl text-white font-medium bg-blue-500 shadow-[0_10px_24px_rgba(37,99,235,0.30)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.38)] transition-all duration-300"
                  >
                    Continue
                  </button>
                  <button
                    onClick={() => handleDeleteDraft(d.id)}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-[#1F2937]"
                  >
                    <Trash2 size={18} className="text-gray-400" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* FORM */}
      <div className="bg-white dark:bg-[#101828] border dark:border-gray-700 rounded-[24px] p-6 lg:p-8">

        {/* DEPARTMENT + PROJECT */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* DEPARTMENT */}
          <div className="relative">
            <label className="text-[14px] font-medium text-gray-700 dark:text-white">
              Select Department <span className="text-red-500">*</span>
            </label>

            <div
              onClick={() => setShowDepartmentDropdown(true)}
              className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0A111F] text-gray-900 dark:text-gray-300 flex items-center justify-between cursor-pointer"
            >
              <span className={form.department ? "" : "text-gray-400"}>
                {form.department || "Select Department"}
              </span>
              <span className="text-gray-400">▼</span>
            </div>

            {showDepartmentDropdown && (
              <div className="absolute z-50 mt-1 w-full bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-500">
                  <span className="text-xs font-medium text-white uppercase tracking-wider">
                    Choose a Department
                  </span>
                  <button
                    onClick={() => setShowDepartmentDropdown(false)}
                    className="text-white hover:text-gray-200 text-sm"
                  >
                    ✕
                  </button>
                </div>
                <div className="py-1 max-h-60 overflow-y-auto">
                  {departments.map((dept) => (
                    <div
                      key={dept.id}
                      onClick={() => {
                        setForm({
                          ...form,
                          department: dept.department_name,
                        });
                        setShowDepartmentDropdown(false);
                      }}
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-[#2A3444] cursor-pointer text-sm text-gray-700 dark:text-gray-300"
                    >
                      {dept.department_name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errors.department && (
              <p className="text-red-500 text-sm mt-1">{errors.department}</p>
            )}
          </div>

          {/* PROJECT */}
          <div className="relative">
            <label className="text-[14px] font-medium text-gray-700 dark:text-white">
              Select Project <span className="text-red-500">*</span>
            </label>

            <div
              onClick={() => setShowProjectDropdown(true)}
              className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0A111F] text-gray-900 dark:text-gray-300 flex items-center justify-between cursor-pointer"
            >
              <span className={form.project ? "" : "text-gray-400"}>
                {form.project || "Select Project"}
              </span>
              <span className="text-gray-400">▼</span>
            </div>

            {showProjectDropdown && (
              <div className="absolute z-50 mt-1 w-full bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-500">
                  <span className="text-xs font-medium text-white uppercase tracking-wider">
                    Choose a Project
                  </span>
                  <button
                    onClick={() => setShowProjectDropdown(false)}
                    className="text-white hover:text-gray-200 text-sm"
                  >
                    ✕
                  </button>
                </div>
                <div className="py-1 max-h-60 overflow-y-auto">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      onClick={() => {
                        setForm({
                          ...form,
                          project: project.name,
                        });
                        setShowProjectDropdown(false);
                      }}
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-[#2A3444] cursor-pointer text-sm text-gray-700 dark:text-gray-300"
                    >
                      {project.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errors.project && (
              <p className="text-red-500 text-sm mt-1">{errors.project}</p>
            )}
          </div>
        </div>

        {/* PRIORITY */}
        <div className="mb-6 relative">
          <label className="text-[14px] font-medium text-gray-700 dark:text-gray-300">
            Priority Level <span className="text-red-500">*</span>
          </label>

          <div
            onClick={() => setShowPriorityDropdown(true)}
            className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0A111F] text-gray-900 dark:text-gray-300 flex items-center justify-between cursor-pointer"
          >
            <span>
              {priorities.find(p => p.key === form.priority)?.title || "Choose the Priority"}
            </span>
            <span className="text-gray-400">▼</span>
          </div>

          {showPriorityDropdown && (
            <PriorityPopup
              priorities={priorities}
              form={form}
              setForm={setForm}
              setShowPriorityDropdown={setShowPriorityDropdown}
            />
          )}
        </div>

        {/* TITLE + TAG */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* ISSUE TITLE */}
          <div>
            <label className="text-[14px] font-medium text-gray-700 dark:text-white">
              Issue Title <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              placeholder="Brief description of your issue"
              value={form.title}
              onChange={handleTitleChange}
              className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0A111F] text-gray-900 dark:text-white"
            />
            {titleError && (
              <p className="text-red-500 text-sm mt-1">{titleError}</p>
            )}
            {errors.title && !titleError && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              {form.title.length}/50 characters
            </p>
          </div>

          {/* TAG */}
          <div>
            <label className="text-[14px] font-medium text-gray-700 dark:text-white">
              Tag
            </label>

            <input
              type="text"
              placeholder="Tag your issue with # Symbol"
              value={form.tag}
              onChange={handleTagChange}
              className="w-full mt-2 h-[45px] rounded-[14px] px-4 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0A111F] text-gray-900 dark:text-white"
            />
            {tagError && (
              <p className="text-red-500 text-sm mt-1">{tagError}</p>
            )}
            {errors.tag && !tagError && (
              <p className="text-red-500 text-sm mt-1">{errors.tag}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              {form.tag.length}/50 characters
            </p>
          </div>
        </div>

        {/* DESCRIPTION */}
        <div className="mb-6">
          <label className="text-[14px] font-medium text-gray-700 dark:text-white">
            Description <span className="text-red-500">*</span>
          </label>

          <textarea
            rows={1}
            placeholder="Please provide detailed information about your issue, including steps to reproduce if applicable"
            value={form.description}
            onChange={handleDescriptionChange}
            className="w-full mt-2 min-h-[62px] rounded-[14px] px-4 py-4 text-sm resize-none overflow-hidden border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#0A111F] text-gray-900 dark:text-white leading-[24px]"
          />
          {descriptionError && (
            <p className="text-red-500 text-sm mt-1">{descriptionError}</p>
          )}
          {errors.description && !descriptionError && (
            <p className="text-red-500 text-sm mt-1">{errors.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            {form.description.length}/200 characters
          </p>
        </div>

        {/* FILE UPLOAD */}
        <div className="mb-8">
          <label className="text-[14px] font-medium text-gray-700 dark:text-white">
            Upload the issue screenshot (Optional):
          </label>

          <div className="mt-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-[20px] bg-white dark:bg-[#0A111F] py-12 px-6 text-center">
            <div className="flex justify-center mb-8">
              <img
                src={cloudIcon}
                alt="upload"
                className="w-[92px] h-[92px] object-contain"
              />
            </div>

            <p className="text-[20px] font-medium text-gray-800 dark:text-white">
              Choose a file or drag & drop it here
            </p>

            <p className="mt-2 text-[14px] text-gray-400">
              JPEG, PNG, PDF, and MP4 formats, up to 50MB
            </p>

            <button
              onClick={handleBrowseClick}
              className="mt-6 px-8 py-2.5 rounded-full bg-[#B7D3FF] text-[#2563EB] font-medium hover:bg-[#9FC3FF] transition"
            >
              Browse File
            </button>

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileChange}
            />

            {form.file && (
              <p className="mt-4 text-sm text-green-600">
                {form.file.name}
              </p>
            )}
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mt-6">
          <div className="flex flex-wrap gap-3 order-2 sm:order-1">
            <button
              onClick={() => setShowCancelModal(true)}
              className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 border dark:border-gray-600 rounded-[14px] flex gap-2 items-center justify-center text-gray-900 dark:text-gray-300 bg-white dark:bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            >
              <X size={16} />
              <span>Cancel</span>
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 border dark:border-gray-600 rounded-[14px] flex gap-2 items-center justify-center text-orange-500 dark:text-orange-400 bg-orange-50 dark:bg-[#FFFBEB] hover:bg-orange-100 dark:hover:bg-orange-50/20 transition"
            >
              <Save size={16} />
              <span className="whitespace-nowrap">Save as Draft</span>
            </button>
          </div>

          <button
            onClick={handleSubmit}
            className="order-1 sm:order-2 px-4 sm:px-6 py-2.5 bg-[#2563EB] text-white rounded-[14px] flex items-center justify-center gap-3 shadow-[0_10px_24px_rgba(37,99,235,0.30)] hover:shadow-[0_14px_30px_rgba(37,99,235,0.38)] transition-all duration-300"
          >
            <div className="w-7 h-7 rounded-[10px] bg-white/15 flex items-center justify-center">
              <Send size={15} />
            </div>
            <span className="font-medium whitespace-nowrap">Submit Ticket</span>
          </button>
        </div>
      </div>

      {/* TIPS SECTION */}
      <div className="mt-6 bg-blue-50 dark:bg-[#0A111F] p-6 rounded-[20px]">
        <h3 className="font-semibold mb-3 text-black-100 dark:text-blue-300">Tips for a great ticket</h3>
        <ul className="text-sm text-blue-700 dark:text-blue-700 space-y-3">
          {[
            "Be specific about the issue and when it started",
            "Include steps to reproduce the problem",
            "Mention any error messages or codes",
            "Note affected users or environments",
          ].map((text, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="min-w-[22px] h-[22px] flex items-center justify-center rounded-full text-xs font-semibold bg-blue-100 text-blue-600 dark:bg-[#DBEAFE] dark:text-blue-600">
                {i + 1}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* MODALS */}
      {showSuccess && (
        <SuccessPopup
          setShowSuccess={setShowSuccess}
        />
      )}
      {showCancelModal && (
        <CancelPopup
          setShowCancelModal={setShowCancelModal}
          setForm={setForm}
        />
      )}
    </div>
  );
}