// import { useState, useEffect } from "react";
// import { User, Bell, Shield, Globe } from "lucide-react";
// import { motion } from "framer-motion";
// import { useOutletContext } from "react-router-dom";

// import ProfileSettings from "./ProfileSettings";
// import NotificationSettings from "./NotificationSettings";
// import SecuritySettings from "./SecuritySettings";
// import PreferenceSettings from "./PreferenceSettings";

// export default function Settings() {
//     const { darkMode } = useOutletContext();
//     const [activeTab, setActiveTab] = useState(
//         localStorage.getItem("settingsTab") || "profile"
//     );

//     const [showSuccess, setShowSuccess] = useState(false);

//     const handleSave = () => {
//         setShowSuccess(true);
//         setTimeout(() => setShowSuccess(false), 2000);
//     };

//     useEffect(() => {
//         localStorage.setItem("settingsTab", activeTab);
//     }, [activeTab]);

//     return (
//         <div className="w-full px-0 xl:px-0 2xl:px-0 py-0 font-[Inter]">
//             {/* HEADER */}
//             <div className="mb-8">
//                 <h1 className="text-[26px] font-semibold text-[#111827] dark:text-white">
//                     Settings
//                 </h1>
//                 <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
//                     Manage your account settings and preferences
//                 </p>
//             </div>

//             {/* MAIN */}
//             <div className="flex gap-8">
//                 {/* SIDEBAR */}
//                 <div className="w-[320px] bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-[16px] p-4 space-y-2 h-fit">
//                     {[
//                         { key: "profile", label: "Profile", desc: "Manage your personal information", icon: User },
//                         { key: "notifications", label: "Notifications", desc: "Configure notification preferences", icon: Bell },
//                         { key: "security", label: "Privacy & Security", desc: "Control privacy and security settings", icon: Shield },
//                         { key: "preferences", label: "Preferences", desc: "Customize your experience", icon: Globe },
//                     ].map((item, index) => (
//                         <motion.div
//                             key={item.key}
//                             initial={{ opacity: 0, y: 10 }}
//                             animate={{ opacity: 1, y: 0 }}
//                             transition={{ delay: index * 0.05 }}
//                             whileHover={{ x: 6, scale: 1.02 }}
//                             whileTap={{ scale: 0.96 }}
//                             onClick={() => setActiveTab(item.key)}
//                             className={`flex items-center gap-3 p-4 rounded-[14px] cursor-pointer transition-all duration-200
// ${activeTab === item.key
//                                     ? "bg-gradient-to-r from-[#2563EB] to-[#7C3AED] shadow-lg"
//                                     : "hover:bg-gray-100 dark:hover:bg-gray-800 hover:shadow-lg"
//                                 }`}
//                         >
//                             <motion.div
//                                 animate={activeTab === item.key ? { scale: 1.2 } : { scale: 1 }}
//                                 transition={{ type: "spring", stiffness: 300 }}
//                             >
//                                 <item.icon
//                                     size={18}
//                                     className={`${activeTab === item.key
//                                         ? "text-white"
//                                         : "text-gray-500 dark:text-gray-400"
//                                         }`}
//                                 />
//                             </motion.div>

//                             <div>
//                                 <p
//                                     className={`text-[14px] font-medium ${activeTab === item.key
//                                         ? "text-white"
//                                         : "text-gray-800 dark:text-white"
//                                         }`}
//                                 >
//                                     {item.label}
//                                 </p>
//                                 <p
//                                     className={`text-[12px] ${activeTab === item.key
//                                         ? "text-white/80"
//                                         : "text-gray-500 dark:text-gray-400"
//                                         }`}
//                                 >
//                                     {item.desc}
//                                 </p>
//                             </div>
//                         </motion.div>
//                     ))}
//                 </div>

//                 {/* RIGHT CONTENT */}
//                 <div className="flex-1 bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-[16px] px-10 py-8">
//                     {activeTab === "profile" && <ProfileSettings />}
//                     {activeTab === "notifications" && <NotificationSettings />}
//                     {activeTab === "security" && <SecuritySettings />}
//                     {activeTab === "preferences" && <PreferenceSettings />}

//                     {/* FOOTER */}
//                     <div className="flex justify-between items-center mt-12 border-t dark:border-gray-700 pt-4">
//                         <p className="text-sm text-gray-400">
//                             Changes are saved automatically
//                         </p>

//                         <motion.button
//                             onClick={handleSave}
//                             whileHover={{ scale: 1.05 }}
//                             whileTap={{ scale: 0.92 }}
//                             transition={{ type: "spring", stiffness: 300 }}
//                             className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-xl shadow-md hover:shadow-lg transition"
//                         >
//                             Save Changes
//                         </motion.button>
//                     </div>
//                 </div>
//             </div>

//             {/* SUCCESS */}
//             {showSuccess && (
//                 <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-[1000]">
//                     Successfully Updated
//                 </div>
//             )}
//         </div>
//     );
// }


import { useState, useEffect, useRef } from "react";
import { User, Bell, Shield, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { useOutletContext } from "react-router-dom";

import ProfileSettings from "./ProfileSettings";
import NotificationSettings from "./NotificationSettings";
import SecuritySettings from "./SecuritySettings";
import PreferenceSettings from "./PreferenceSettings";

export default function Settings() {
    const { darkMode } = useOutletContext();
    const [activeTab, setActiveTab] = useState(
        localStorage.getItem("settingsTab") || "profile"
    );

    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    
    // Refs to call save methods on child components
    const profileSettingsRef = useRef();
    const notificationSettingsRef = useRef();
    const securitySettingsRef = useRef();
    const preferenceSettingsRef = useRef();

    useEffect(() => {
        localStorage.setItem("settingsTab", activeTab);
    }, [activeTab]);

    const handleSave = async () => {
        let result = { success: true, message: "Settings saved successfully!" };
        
        // Call save based on active tab
        switch(activeTab) {
            case "profile":
                if (profileSettingsRef.current) {
                    result = await profileSettingsRef.current.save();
                }
                break;
            case "notifications":
                if (notificationSettingsRef.current) {
                    result = await notificationSettingsRef.current.save();
                }
                break;
            case "security":
                if (securitySettingsRef.current) {
                    result = await securitySettingsRef.current.save();
                }
                break;
            case "preferences":
                if (preferenceSettingsRef.current) {
                    result = await preferenceSettingsRef.current.save();
                }
                break;
            default:
                break;
        }
        
        if (result.success) {
            setSuccessMessage(result.message);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } else {
            setSuccessMessage(result.message || "Failed to save settings");
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }
    };

    return (
        <div className="w-full px-0 xl:px-0 2xl:px-0 py-0 font-[Inter]">
            {/* HEADER */}
            <div className="mb-8">
                <h1 className="text-[26px] font-semibold text-[#111827] dark:text-white">
                    Settings
                </h1>
                <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
                    Manage your account settings and preferences
                </p>
            </div>

            {/* MAIN */}
            <div className="flex gap-8">
                {/* SIDEBAR */}
                <div className="w-[320px] bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-[16px] p-4 space-y-2 h-fit">
                    {[
                        { key: "profile", label: "Profile", desc: "Manage your personal information", icon: User },
                        { key: "notifications", label: "Notifications", desc: "Configure notification preferences", icon: Bell },
                        { key: "security", label: "Privacy & Security", desc: "Control privacy and security settings", icon: Shield },
                        { key: "preferences", label: "Preferences", desc: "Customize your experience", icon: Globe },
                    ].map((item, index) => (
                        <motion.div
                            key={item.key}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ x: 6, scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setActiveTab(item.key)}
                            className={`flex items-center gap-3 p-4 rounded-[14px] cursor-pointer transition-all duration-200
${activeTab === item.key
                                    ? "bg-gradient-to-r from-[#2563EB] to-[#7C3AED] shadow-lg"
                                    : "hover:bg-gray-100 dark:hover:bg-gray-800 hover:shadow-lg"
                                }`}
                        >
                            <motion.div
                                animate={activeTab === item.key ? { scale: 1.2 } : { scale: 1 }}
                                transition={{ type: "spring", stiffness: 300 }}
                            >
                                <item.icon
                                    size={18}
                                    className={`${activeTab === item.key
                                        ? "text-white"
                                        : "text-gray-500 dark:text-gray-400"
                                        }`}
                                />
                            </motion.div>

                            <div>
                                <p
                                    className={`text-[14px] font-medium ${activeTab === item.key
                                        ? "text-white"
                                        : "text-gray-800 dark:text-white"
                                        }`}
                                >
                                    {item.label}
                                </p>
                                <p
                                    className={`text-[12px] ${activeTab === item.key
                                        ? "text-white/80"
                                        : "text-gray-500 dark:text-gray-400"
                                        }`}
                                >
                                    {item.desc}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* RIGHT CONTENT with Prefilled Data */}
                <div className="flex-1 bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-[16px] px-10 py-8">
                    {activeTab === "profile" && <ProfileSettings ref={profileSettingsRef} />}
                    {activeTab === "notifications" && <NotificationSettings ref={notificationSettingsRef} />}
                    {activeTab === "security" && <SecuritySettings ref={securitySettingsRef} />}
                    {activeTab === "preferences" && <PreferenceSettings ref={preferenceSettingsRef} />}

                    {/* FOOTER WITH SINGLE SAVE BUTTON */}
                    <div className="flex justify-between items-center mt-12 border-t dark:border-gray-700 pt-4">
                        <p className="text-sm text-gray-400">
                            Your changes will be saved when you click Save
                        </p>

                        <motion.button
                            onClick={handleSave}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.92 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-xl shadow-md hover:shadow-lg transition"
                        >
                            Save Changes
                        </motion.button>
                    </div>
                </div>
            </div>

            {/* SUCCESS TOAST */}
            {showSuccess && (
                <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-[1000] animate-in fade-in slide-in-from-top-5 duration-300">
                    {successMessage}
                </div>
            )}
        </div>
    );
}