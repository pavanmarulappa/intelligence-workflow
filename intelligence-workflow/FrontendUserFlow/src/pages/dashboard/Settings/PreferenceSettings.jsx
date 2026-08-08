// import { useState } from "react";
// import { Moon, Sun } from "lucide-react";
// import { useOutletContext } from "react-router-dom";

// export default function PreferenceSettings() {
//     const { darkMode, toggleTheme } = useOutletContext();
//     const [showLang, setShowLang] = useState(false);
//     const [showTime, setShowTime] = useState(false);
//     const [language, setLanguage] = useState("English");
//     const [timezone, setTimezone] = useState("Eastern Time (UTC -5)");

//     return (
//         <div className="w-full">
//             {/* HEADER */}
//             <div className="mb-8">
//                 <h2 className="text-[22px] xl:text-[26px] font-semibold text-[#111827] dark:text-white">
//                     Application Preferences
//                 </h2>
//                 <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
//                     Customize your application experience
//                 </p>
//             </div>

//             {/* FORM */}
//             <div className="flex flex-col gap-6 w-full">
//                 {/* LANGUAGE */}
//                 <div className="relative">
//                     <label className="text-[14px] font-medium text-[#111827] dark:text-white">
//                         Language
//                     </label>

//                     <div
//                         onClick={() => setShowLang(!showLang)}
//                         className="mt-2 border border-gray-200 dark:border-gray-700 rounded-[14px] px-5 py-3 flex items-center justify-between bg-white dark:bg-gray-900 w-full cursor-pointer"
//                     >
//                         <span className="text-gray-500 dark:text-gray-400">{language}</span>
//                         <span className="text-gray-500 dark:text-gray-400">▼</span>
//                     </div>

//                     {showLang && (
//                         <div className="absolute z-10 mt-2 w-full bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-[14px] shadow">
//                             {["English", "Spanish", "French", "German", "Hindi"].map((lang) => (
//                                 <div
//                                     key={lang}
//                                     onClick={() => {
//                                         setLanguage(lang);
//                                         setShowLang(false);
//                                     }}
//                                     className="px-5 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer text-sm text-gray-800 dark:text-white rounded-md"
//                                 >
//                                     {lang}
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>

//                 {/* TIMEZONE */}
//                 <div className="relative">
//                     <label className="text-[14px] font-medium text-[#111827] dark:text-white">
//                         Timezone
//                     </label>

//                     <div
//                         onClick={() => setShowTime(!showTime)}
//                         className="mt-2 border border-gray-200 dark:border-gray-700 rounded-[14px] px-5 py-3 flex items-center justify-between bg-white dark:bg-gray-900 w-full cursor-pointer"
//                     >
//                         <span className="text-gray-500 dark:text-gray-400">{timezone}</span>
//                         <span className="text-gray-500 dark:text-gray-400">▼</span>
//                     </div>

//                     {showTime && (
//                         <div className="absolute z-10 mt-2 w-full bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-[14px] shadow max-h-[200px] overflow-y-auto">
//                             {[
//                                 "Eastern Time (UTC -5)",
//                                 "Central Time (UTC -6)",
//                                 "Mountain Time (UTC -7)",
//                                 "Pacific Time (UTC -8)",
//                                 "IST (UTC +5:30)",
//                                 "GMT (UTC +0)",
//                             ].map((tz) => (
//                                 <div
//                                     key={tz}
//                                     onClick={() => {
//                                         setTimezone(tz);
//                                         setShowTime(false);
//                                     }}
//                                     className="px-5 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer text-sm text-gray-800 dark:text-white rounded-md"
//                                 >
//                                     {tz}
//                                 </div>
//                             ))}
//                         </div>
//                     )}
//                 </div>

//                 {/* DARK MODE */}
//                 <div className="border border-gray-200 dark:border-gray-700 rounded-[14px] px-6 py-4 flex items-center justify-between w-full bg-white dark:bg-gray-900">
//                     <div className="flex items-center gap-4">
//                         <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
//                             {darkMode ? (
//                                 <Moon size={18} className="text-gray-600 dark:text-yellow-400" />
//                             ) : (
//                                 <Sun size={18} className="text-gray-500" />
//                             )}
//                         </div>

//                         <div>
//                             <p className="font-semibold text-[15px] text-gray-800 dark:text-white">
//                                 Dark Mode
//                             </p>
//                             <p className="text-[13px] text-gray-500 dark:text-gray-400">
//                                 Use dark theme throughout the application
//                             </p>
//                         </div>
//                     </div>

//                     {/* TOGGLE */}
//                     <div
//                         onClick={toggleTheme}
//                         className={`w-[46px] h-[26px] flex items-center rounded-full p-1 cursor-pointer transition
//     ${darkMode
//                                 ? "bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
//                                 : "bg-gray-300 dark:bg-gray-600"
//                             }`}
//                     >
//                         <div
//                             className={`bg-white w-[20px] h-[20px] rounded-full transition
//       ${darkMode ? "translate-x-5" : ""}`}
//                         />
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }

import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Globe, Clock, Calendar, Volume2, Type, Moon, Sun, Mail } from "lucide-react";

const PreferenceSettings = forwardRef((props, ref) => {
    const [loading, setLoading] = useState(true);
    const [preferences, setPreferences] = useState({
        language: "English",
        timezone: "Asia/Kolkata",
        dateFormat: "DD/MM/YYYY",
        timeFormat: "12h",
        theme: "light",
        soundEnabled: true,
        fontSize: "medium",
        emailNotifications: true,
    });

    useEffect(() => {
        // Load saved preferences from localStorage
        const savedPreferences = localStorage.getItem("userPreferences");
        if (savedPreferences) {
            try {
                const parsed = JSON.parse(savedPreferences);
                setPreferences(prev => ({ ...prev, ...parsed }));
            } catch (e) {
                console.error("Error loading preferences:", e);
            }
        }
        setLoading(false);
    }, []);

    useImperativeHandle(ref, () => ({
        save: handleSave
    }));

    const handleSave = async () => {
        try {
            // Save preferences to localStorage
            localStorage.setItem("userPreferences", JSON.stringify(preferences));
            
            // Apply theme if changed
            if (preferences.theme === "dark") {
                document.documentElement.classList.add("dark");
            } else {
                document.documentElement.classList.remove("dark");
            }
            
            console.log("Preferences saved:", preferences);
            return { success: true, message: "Preferences saved successfully!" };
        } catch (error) {
            console.error("Error saving preferences:", error);
            return { success: false, message: "Failed to save preferences" };
        }
    };

    const preferenceOptions = [
        {
            key: "language",
            label: "Language",
            description: "Choose your preferred language",
            icon: Globe,
            type: "select",
            options: ["English", "Spanish", "French", "German", "Hindi", "Japanese"],
        },
        {
            key: "timezone",
            label: "Timezone",
            description: "Set your local timezone",
            icon: Clock,
            type: "select",
            options: ["Asia/Kolkata", "America/New_York", "Europe/London", "Asia/Dubai", "Australia/Sydney", "Asia/Tokyo"],
        },
        {
            key: "dateFormat",
            label: "Date Format",
            description: "How dates should be displayed",
            icon: Calendar,
            type: "select",
            options: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
        },
        {
            key: "timeFormat",
            label: "Time Format",
            description: "12h or 24h clock",
            icon: Clock,
            type: "select",
            options: ["12h", "24h"],
        },
        {
            key: "fontSize",
            label: "Font Size",
            description: "Adjust text size throughout the app",
            icon: Type,
            type: "select",
            options: ["Small", "Medium", "Large"],
        },
        {
            key: "theme",
            label: "Theme",
            description: "Light or dark mode",
            icon: Sun,
            type: "select",
            options: ["light", "dark"],
        },
        {
            key: "soundEnabled",
            label: "Sound Effects",
            description: "Enable sound notifications",
            icon: Volume2,
            type: "toggle",
        },
        {
            key: "emailNotifications",
            label: "Email Summary",
            description: "Receive daily email summaries",
            icon: Mail,
            type: "toggle",
        },
    ];

    if (loading) {
        return (
            <div className="w-full flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading preferences...</span>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-6">
                <h2 className="text-[22px] xl:text-[24px] font-semibold text-[#111827] dark:text-white">
                    Preferences
                </h2>
                <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
                    Customize your experience
                </p>
            </div>

            <div className="space-y-4">
                {preferenceOptions.map((option) => (
                    <div
                        key={option.key}
                        className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-[14px] px-6 py-4 flex items-center justify-between transition"
                    >
                        <div className="flex items-center gap-4 flex-1">
                            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center shrink-0">
                                <option.icon size={18} className="text-gray-500 dark:text-gray-400" />
                            </div>
                            <div>
                                <p className="font-semibold text-[15px] text-gray-800 dark:text-white">
                                    {option.label}
                                </p>
                                <p className="text-[13px] text-gray-500 dark:text-gray-400">
                                    {option.description}
                                </p>
                            </div>
                        </div>

                        {option.type === "toggle" ? (
                            <div
                                onClick={() => setPreferences({
                                    ...preferences,
                                    [option.key]: !preferences[option.key]
                                })}
                                className={`w-[46px] h-[26px] flex items-center rounded-full p-1 cursor-pointer transition
                                    ${preferences[option.key]
                                        ? "bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
                                        : "bg-gray-300 dark:bg-gray-600"
                                    }`}
                            >
                                <div
                                    className={`bg-white w-[20px] h-[20px] rounded-full transition
                                        ${preferences[option.key] ? "translate-x-5" : ""}`}
                                />
                            </div>
                        ) : (
                            <select
                                value={preferences[option.key]}
                                onChange={(e) => setPreferences({
                                    ...preferences,
                                    [option.key]: e.target.value
                                })}
                                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {option.options.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
});

PreferenceSettings.displayName = "PreferenceSettings";

export default PreferenceSettings;