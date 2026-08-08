// import { useState } from "react";
// import { User, Mail } from "lucide-react";

// function ToggleSwitch({ active, onClick }) {
//     return (
//         <div
//             onClick={onClick}
//             className={`w-[46px] h-[26px] flex items-center rounded-full p-1 cursor-pointer transition
//       ${active ? "bg-blue-500" : "bg-gray-300 dark:bg-gray-600"}`}
//         >
//             <div
//                 className={`bg-white w-[20px] h-[20px] rounded-full transition
//         ${active ? "translate-x-5" : ""}`}
//             />
//         </div>
//     );
// }

// export default function SecuritySettings() {
//     const [security, setSecurity] = useState({
//         loginAlerts: false,
//         loginHistory: false,
//     });
//     const [showDeleteModal, setShowDeleteModal] = useState(false);
//     const [showDeletedPopup, setShowDeletedPopup] = useState(false);

//     const toggleSecurity = (key) => {
//         setSecurity((prev) => ({
//             ...prev,
//             [key]: !prev[key],
//         }));
//     };

//     return (
//         <div className="w-full">
//             {/* HEADER */}
//             <div className="mb-6">
//                 <h2 className="text-[22px] xl:text-[24px] font-semibold text-[#111827] dark:text-white">
//                     Privacy & Security
//                 </h2>
//                 <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
//                     Manage your privacy and security preferences
//                 </p>
//             </div>

//             {/* TOGGLES */}
//             {/* LOGIN ALERTS */}
//             <div className="border border-gray-200 dark:border-gray-700 rounded-[16px] px-6 py-5 flex items-center justify-between bg-gray-50 dark:bg-[#0A111F]">
//                 <div className="flex items-center gap-4">
//                     <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
//                         <User size={18} className="text-gray-500" />
//                     </div>
//                     <div>
//                         <p className="font-semibold text-gray-800 dark:text-white">
//                             Login Alerts
//                         </p>
//                         <p className="text-sm text-gray-500">
//                             Email me when a new device logs in
//                         </p>
//                     </div>
//                 </div>
//                 {/* TOGGLE */}
//                 <ToggleSwitch
//                     active={security.loginAlerts}
//                     onClick={() => toggleSecurity("loginAlerts")}
//                 />
//             </div>

//             {/* LOGIN HISTORY */}
//             <div className="border border-gray-200 dark:border-gray-700 rounded-[16px] mt-4 px-6 py-5 flex items-center justify-between bg-gray-50 dark:bg-[#0A111F]">
//                 <div className="flex items-center gap-4">
//                     <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
//                         <Mail size={18} className="text-gray-500" />
//                     </div>
//                     <div>
//                         <p className="font-semibold text-gray-800 dark:text-white">
//                             Login History
//                         </p>
//                         <p className="text-sm text-gray-500">
//                             Keep a record of recent login activity
//                         </p>
//                     </div>
//                 </div>
//                 <ToggleSwitch
//                     active={security.loginHistory}
//                     onClick={() => toggleSecurity("loginHistory")}
//                 />
//             </div>

//             <div className="mt-6">
//                 <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
//                     Change Password <span className="text-red-500">*</span>
//                 </h3>

//                 <div className="flex flex-col gap-4">
//                     <input
//                         placeholder="Current password"
//                         type="password"
//                         className="w-full border rounded-[14px] px-4 py-3 bg-gray-50 dark:bg-[#0A111F] dark:border-gray-700 dark:text-white"
//                     />
//                     <input
//                         placeholder="New password"
//                         type="password"
//                         className="w-full border rounded-[14px] px-4 py-3 bg-gray-50 dark:bg-[#0A111F] dark:border-gray-700 dark:text-white"
//                     />
//                     <input
//                         placeholder="Confirm new password"
//                         type="password"
//                         className="w-full border rounded-[14px] px-4 py-3 bg-gray-50 dark:bg-[#0A111F] dark:border-gray-700 dark:text-white"
//                     />
//                 </div>
//             </div>

//             {/* DIVIDER */}
//             <div className="my-6 border-t dark:border-gray-700"></div>

//             {/* DANGER ZONE */}
//             <div className="border border-red-300 dark:border-red-500/40 rounded-[14px] p-6 bg-red-50 dark:bg-red-900/20 max-w-[800px]">
//                 <p className="text-red-700 dark:text-red-400 font-semibold mb-2">
//                     Danger Zone
//                 </p>

//                 <p className="text-red-500 dark:text-red-300 mb-4">
//                     Once you delete your account, there is no going back. Please be certain.
//                 </p>

//                 <button
//                     onClick={() => setShowDeleteModal(true)}
//                     className="bg-red-600 text-white px-6 py-2 rounded-xl"
//                 >
//                     Delete Account
//                 </button>
//             </div>

//             {/* DELETE MODAL */}
//             {showDeleteModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
//                     <div className="bg-white dark:bg-gray-900 p-6 rounded-[16px] w-[380px] text-center shadow-lg dark:border dark:border-gray-700">
//                         <h3 className="text-[18px] font-semibold mb-2 dark:text-white">
//                             Delete Account?
//                         </h3>

//                         <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
//                             This action cannot be undone
//                         </p>

//                         <div className="flex justify-center gap-4">
//                             <button
//                                 onClick={() => setShowDeleteModal(false)}
//                                 className="border px-4 py-2 rounded-lg dark:border-gray-600 dark:text-white"
//                             >
//                                 Cancel
//                             </button>

//                             <button
//                                 onClick={() => {
//                                     setShowDeleteModal(false);
//                                     setShowDeletedPopup(true);
//                                     setTimeout(() => setShowDeletedPopup(false), 2000);
//                                 }}
//                                 className="bg-red-600 text-white px-4 py-2 rounded-lg"
//                             >
//                                 Delete
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* DELETED POPUP */}
//             {showDeletedPopup && (
//                 <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-[1000]">
//                     Account Deleted Successfully
//                 </div>
//             )}
//         </div>
//     );
// }

import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { User, Mail, Eye, EyeOff } from "lucide-react";
import api from "../../../utils/axiosConfig";

function ToggleSwitch({ active, onClick }) {
    return (
        <div
            onClick={onClick}
            className={`w-[46px] h-[26px] flex items-center rounded-full p-1 cursor-pointer transition
      ${active ? "bg-blue-500" : "bg-gray-300 dark:bg-gray-600"}`}
        >
            <div
                className={`bg-white w-[20px] h-[20px] rounded-full transition
        ${active ? "translate-x-5" : ""}`}
            />
        </div>
    );
}

// Password input component with show/hide toggle - FIXED
function PasswordInput({ placeholder, value, onChange, className, maxLength, error }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative">
            <div className="relative">
                <input
                    placeholder={placeholder}
                    type={showPassword ? "text" : "password"}
                    value={value}
                    onChange={onChange}
                    maxLength={maxLength}
                    className={`w-full border rounded-[14px] px-4 py-3 pr-12 bg-gray-50 dark:bg-[#0A111F] dark:border-gray-700 dark:text-white ${className}`}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>
            {error && (
                <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
        </div>
    );
}

const SecuritySettings = forwardRef((props, ref) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [security, setSecurity] = useState({
        loginAlerts: false,
        loginHistory: false,
    });
    const [passwordData, setPasswordData] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showDeletedPopup, setShowDeletedPopup] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    
    // Validation states for password fields
    const [currentPasswordError, setCurrentPasswordError] = useState("");
    const [newPasswordError, setNewPasswordError] = useState("");
    const [confirmPasswordError, setConfirmPasswordError] = useState("");

    useEffect(() => {
        fetchSecuritySettings();
    }, []);

    useImperativeHandle(ref, () => ({
        save: handleSave
    }));

    const fetchSecuritySettings = async () => {
        try {
            setLoading(true);
            const storedUser = JSON.parse(localStorage.getItem("user"));

            if (!storedUser?.id) {
                setLoading(false);
                return;
            }

            const response = await api.get(`/users/${storedUser.id}/security-settings`);
            console.log("Security settings fetched:", response.data);

            setSecurity({
                loginAlerts: response.data.login_alerts ?? false,
                loginHistory: response.data.login_history ?? false,
            });
        } catch (error) {
            console.error("Error fetching security settings:", error);
        } finally {
            setLoading(false);
        }
    };

    // Function to save security settings to database
    const saveSecuritySettingsToDB = async (updatedSecurity) => {
        try {
            setSaving(true);

            const storedUser = JSON.parse(localStorage.getItem("user"));

            const response = await api.put(
                `/users/${storedUser.id}/security-settings`,
                {
                    login_alerts: updatedSecurity.loginAlerts,
                    login_history: updatedSecurity.loginHistory,
                }
            );

            console.log("Security settings saved:", response.data);

            setSuccessMessage("Settings saved successfully!");
            setError("");

            setTimeout(() => {
                setSuccessMessage("");
            }, 2000);

            return true;

        } catch (error) {
            console.error("Error saving security settings:", error);

            setError(
                error.response?.data?.detail ||
                "Failed to save settings"
            );

            setSuccessMessage("");

            setTimeout(() => {
                setError("");
            }, 3000);

            return false;

        } finally {
            setSaving(false);
        }
    };

    const handleSave = async () => {
        const success = await saveSecuritySettingsToDB(security);

        return {
            success: success,
            message: success
                ? "Security settings saved successfully!"
                : "Failed to save security settings"
        };
    };

    const toggleSecurity = async (key) => {
        // Update local state
        const newSecurityState = {
            ...security,
            [key]: !security[key],
        };
        setSecurity(newSecurityState);

        // Auto-save to database immediately
        await saveSecuritySettingsToDB(newSecurityState);
    };

    // ========== PASSWORD VALIDATION FUNCTIONS ==========

    // Validate current password (just check if not empty)
    const validateCurrentPassword = (value) => {
        if (!value || value.trim() === "") {
            setCurrentPasswordError("Current password is required");
            return false;
        }
        setCurrentPasswordError("");
        return true;
    };

    // Validate new password: max 25 chars, at least 8 chars, contains number and special character
    const validateNewPassword = (value) => {
        if (!value || value.trim() === "") {
            setNewPasswordError("New password is required");
            return false;
        }
        if (value.length > 25) {
            setNewPasswordError("Password must not exceed 25 characters");
            return false;
        }
        if (value.length < 8) {
            setNewPasswordError("Password must be at least 8 characters");
            return false;
        }
        if (!/\d/.test(value)) {
            setNewPasswordError("Password must contain at least one number");
            return false;
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>\/?]/.test(value)) {
            setNewPasswordError("Password must contain at least one special character");
            return false;
        }
        setNewPasswordError("");
        return true;
    };

    // Validate confirm password: must match new password
    const validateConfirmPassword = (value) => {
        if (!value || value.trim() === "") {
            setConfirmPasswordError("Please confirm your password");
            return false;
        }
        if (value !== passwordData.new_password) {
            setConfirmPasswordError("Passwords do not match");
            return false;
        }
        setConfirmPasswordError("");
        return true;
    };

    // ========== HANDLER FUNCTIONS ==========

    const handleCurrentPasswordChange = (e) => {
        const value = e.target.value;
        setPasswordData({ ...passwordData, current_password: value });
        if (value) {
            validateCurrentPassword(value);
        } else {
            setCurrentPasswordError("");
        }
    };

    const handleNewPasswordChange = (e) => {
        const value = e.target.value;
        setPasswordData({ ...passwordData, new_password: value });
        validateNewPassword(value);
        // Also re-validate confirm password if it has a value
        if (passwordData.confirm_password) {
            validateConfirmPassword(passwordData.confirm_password);
        }
    };

    const handleConfirmPasswordChange = (e) => {
        const value = e.target.value;
        setPasswordData({ ...passwordData, confirm_password: value });
        validateConfirmPassword(value);
    };

    // Validate all password fields before submission
    const validateAllPasswordFields = () => {
        const isCurrentValid = validateCurrentPassword(passwordData.current_password);
        const isNewValid = validateNewPassword(passwordData.new_password);
        const isConfirmValid = validateConfirmPassword(passwordData.confirm_password);

        // Check for any errors
        if (currentPasswordError || newPasswordError || confirmPasswordError) {
            return false;
        }

        return isCurrentValid && isNewValid && isConfirmValid;
    };

    const handlePasswordChange = async () => {
        setError("");
        setSuccessMessage("");

        // Validate all fields
        if (!validateAllPasswordFields()) {
            setError("Please fix all validation errors");
            setTimeout(() => setError(""), 3000);
            return;
        }

        try {
            const response = await api.put("/users/change-password", {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password,
            });

            setPasswordData({
                current_password: "",
                new_password: "",
                confirm_password: "",
            });

            // Clear validation errors
            setCurrentPasswordError("");
            setNewPasswordError("");
            setConfirmPasswordError("");

            setSuccessMessage("Password changed successfully!");

            // Clear success message after 3 seconds
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (error) {
            console.error("Error changing password:", error);
            setError(error.response?.data?.detail || "Failed to change password");

            // Clear error after 3 seconds
            setTimeout(() => setError(""), 3000);
        }
    };

    const handleDeleteAccount = async () => {
        try {
            const storedUser = JSON.parse(localStorage.getItem("user"));
            await api.delete(`/users/${storedUser.id}/delete-account`);

            setShowDeleteModal(false);
            setShowDeletedPopup(true);

            // Clear localStorage and redirect to login
            setTimeout(() => {
                localStorage.removeItem("user");
                localStorage.removeItem("rememberEmail");
                window.location.href = "/login";
            }, 2000);
        } catch (error) {
            console.error("Error deleting account:", error);
            alert(error.response?.data?.detail || "Failed to delete account");
            setShowDeleteModal(false);
        }
    };

    if (loading) {
        return (
            <div className="w-full flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading security settings...</span>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* HEADER */}
            <div className="mb-6">
                <h2 className="text-[22px] xl:text-[24px] font-semibold text-[#111827] dark:text-white">
                    Privacy & Security
                </h2>
                <p className="text-[14px] text-[#6B7280] dark:text-gray-400 mt-1">
                    Manage your privacy and security preferences
                </p>
            </div>

            {/* Quick save indicator */}
            {saving && (
                <div className="mb-4 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-blue-600 dark:text-blue-400 text-sm text-center">
                    Saving...
                </div>
            )}

            {successMessage && !saving && (
                <div className="mb-4 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-600 dark:text-green-400 text-sm text-center">
                    {successMessage}
                </div>
            )}

            {error && (
                <div className="mb-4 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm text-center">
                    {error}
                </div>
            )}

            {/* TOGGLES */}
            {/* LOGIN ALERTS */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-[16px] px-6 py-5 flex items-center justify-between bg-gray-50 dark:bg-[#0A111F]">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <User size={18} className="text-gray-500" />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-800 dark:text-white">
                            Login Alerts
                        </p>
                        <p className="text-sm text-gray-500">
                            Email me when a new device logs in
                        </p>
                    </div>
                </div>
                <ToggleSwitch
                    active={security.loginAlerts}
                    onClick={() => toggleSecurity("loginAlerts")}
                />
            </div>

            {/* LOGIN HISTORY */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-[16px] mt-4 px-6 py-5 flex items-center justify-between bg-gray-50 dark:bg-[#0A111F]">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <Mail size={18} className="text-gray-500" />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-800 dark:text-white">
                            Login History
                        </p>
                        <p className="text-sm text-gray-500">
                            Keep a record of recent login activity
                        </p>
                    </div>
                </div>
                <ToggleSwitch
                    active={security.loginHistory}
                    onClick={() => toggleSecurity("loginHistory")}
                />
            </div>

            {/* CHANGE PASSWORD SECTION */}
            <div className="mt-6">
                <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
                    Change Password <span className="text-red-500">*</span>
                </h3>

                <div className="flex flex-col gap-4">
                    <PasswordInput
                        placeholder="Current password"
                        value={passwordData.current_password}
                        onChange={handleCurrentPasswordChange}
                        maxLength={25}
                        error={currentPasswordError}
                    />
                    <PasswordInput
                        placeholder="New password"
                        value={passwordData.new_password}
                        onChange={handleNewPasswordChange}
                        maxLength={25}
                        error={newPasswordError}
                    />
                    <PasswordInput
                        placeholder="Confirm new password"
                        value={passwordData.confirm_password}
                        onChange={handleConfirmPasswordChange}
                        maxLength={25}
                        error={confirmPasswordError}
                    />
                    {/* Password requirements info */}
                    {/* <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 space-y-1">
                        <p>Password requirements:</p>
                        <ul className="list-disc list-inside ml-2 space-y-0.5">
                            <li>8-25 characters long</li>
                            <li>At least one number (0-9)</li>
                            <li>At least one special character (!@#$%^&* etc.)</li>
                        </ul>
                        <p className="text-gray-400 mt-1">
                            {passwordData.new_password.length}/25 characters
                        </p>
                    </div> */}
                </div>

                <div className="flex justify-end mt-4">
                    <button
                        onClick={handlePasswordChange}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-xl shadow-md hover:shadow-lg transition"
                    >
                        Update Password
                    </button>
                </div>
            </div>

            {/* DIVIDER */}
            <div className="my-6 border-t dark:border-gray-700"></div>

            {/* DANGER ZONE */}
            <div className="border border-red-300 dark:border-red-500/40 rounded-[14px] p-6 bg-red-50 dark:bg-red-900/20 max-w-[800px]">
                <p className="text-red-700 dark:text-red-400 font-semibold mb-2">
                    Danger Zone
                </p>
                <p className="text-red-500 dark:text-red-300 mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                </p>
                <button
                    onClick={() => setShowDeleteModal(true)}
                    className="bg-red-600 text-white px-6 py-2 rounded-xl hover:bg-red-700 transition"
                >
                    Delete Account
                </button>
            </div>

            {/* DELETE MODAL */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-[16px] w-[380px] text-center shadow-lg dark:border dark:border-gray-700">
                        <h3 className="text-[18px] font-semibold mb-2 dark:text-white">
                            Delete Account?
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            This action cannot be undone
                        </p>
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="border px-4 py-2 rounded-lg dark:border-gray-600 dark:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETED POPUP */}
            {showDeletedPopup && (
                <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-[1000]">
                    Account Deleted Successfully
                </div>
            )}
        </div>
    );
});

SecuritySettings.displayName = "SecuritySettings";

export default SecuritySettings;