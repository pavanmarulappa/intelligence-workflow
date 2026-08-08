import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Mail, Bell } from "lucide-react";
import api from "../../../utils/axiosConfig";

const NotificationSettings = forwardRef((props, ref) => {
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState({
        email: true,
        push: true,
        ticket: true,
        weekly: false,
        mention: true,
    });

    useEffect(() => {
        console.log("NotificationSettings component mounted");
        fetchNotificationSettings();
    }, []);

    useImperativeHandle(ref, () => ({
        save: handleSave
    }));

    const fetchNotificationSettings = async () => {
        try {
            console.log("1. Starting to fetch notification settings...");
            setLoading(true);
            
            const storedUser = JSON.parse(localStorage.getItem("user"));
            console.log("2. Stored user:", storedUser);
            
            if (!storedUser?.id) {
                console.log("3. No user ID found!");
                return;
            }

            console.log("4. Fetching from URL:", `/users/${storedUser.id}/notification-settings`);
            const response = await api.get(`/users/${storedUser.id}/notification-settings`);
            console.log("5. API Response:", response);
            console.log("6. Response data:", response.data);
            
            setNotifications({
                email: response.data.email ?? true,
                push: response.data.push ?? true,
                ticket: response.data.ticket ?? true,
                weekly: response.data.weekly ?? false,
                mention: response.data.mention ?? true,
            });
            
            console.log("7. Notifications state set to:", {
                email: response.data.email ?? true,
                push: response.data.push ?? true,
                ticket: response.data.ticket ?? true,
                weekly: response.data.weekly ?? false,
                mention: response.data.mention ?? true,
            });
        } catch (error) {
            console.error("❌ Error fetching notification settings:", error);
            console.error("Error details:", error.response?.data || error.message);
        } finally {
            setLoading(false);
            console.log("8. Loading set to false");
        }
    };

    const handleSave = async () => {
        try {
            console.log("Saving notification settings:", notifications);
            const storedUser = JSON.parse(localStorage.getItem("user"));
            
            const response = await api.put(`/users/${storedUser.id}/notification-settings`, notifications);
            console.log("Save response:", response.data);
            
            return { success: true, message: "Notification settings saved successfully!" };
        } catch (error) {
            console.error("❌ Error saving notification settings:", error);
            return { success: false, message: "Failed to save notification settings" };
        }
    };

    const toggleSwitch = (key) => {
        console.log(`Toggling ${key} from ${notifications[key]} to ${!notifications[key]}`);
        setNotifications((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    if (loading) {
        return (
            <div className="w-full flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading settings...</span>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* HEADER */}
            <div className="mb-6">
                <h2 className="text-[22px] xl:text-[24px] font-semibold text-[#111827] dark:text-white">
                    Notification Preferences
                </h2>
                <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
                    Choose how you want to be notified
                </p>
            </div>

            {/* TOGGLE LIST */}
            <div className="flex flex-col gap-5">
                {[
                    {
                        key: "email",
                        title: "Email Notifications",
                        desc: "Receive notifications via email",
                        icon: Mail,
                    },
                    {
                        key: "push",
                        title: "Push Notifications",
                        desc: "Get browser push notifications",
                        icon: Bell,
                    },
                    {
                        key: "ticket",
                        title: "Ticket Updates",
                        desc: "Notify about ticket status changes",
                        icon: Bell,
                    },
                    {
                        key: "weekly",
                        title: "Weekly Digest",
                        desc: "Receive a weekly summary email",
                        icon: Mail,
                    },
                    {
                        key: "mention",
                        title: "Mention Alerts",
                        desc: "Get notified when someone mentions you",
                        icon: Bell,
                    },
                ].map((item) => (
                    <div
                        key={item.key}
                        className="w-full min-h-[74px] border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-[14px] px-6 py-4 flex items-center justify-between transition"
                    >
                        {/* LEFT */}
                        <div className="flex items-center gap-4 flex-1">
                            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center shrink-0">
                                <item.icon size={18} className="text-gray-500 dark:text-gray-400" />
                            </div>

                            <div>
                                <p className="font-semibold text-[15px] text-gray-800 dark:text-white">
                                    {item.title}
                                </p>
                                <p className="text-[13px] text-gray-500 dark:text-gray-400">
                                    {item.desc}
                                </p>
                            </div>
                        </div>

                        {/* TOGGLE */}
                        <div
                            onClick={() => toggleSwitch(item.key)}
                            className={`w-[46px] h-[26px] flex items-center rounded-full p-1 cursor-pointer transition
${notifications[item.key]
                                    ? "bg-gradient-to-r from-[#2563EB] to-[#7C3AED]"
                                    : "bg-gray-300 dark:bg-gray-600"
                                }`}
                        >
                            <div
                                className={`bg-white w-[20px] h-[20px] rounded-full transition
${notifications[item.key] ? "translate-x-5" : ""}`}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
});

NotificationSettings.displayName = "NotificationSettings";

export default NotificationSettings;