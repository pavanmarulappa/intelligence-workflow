import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import api from "../../../utils/axiosConfig";
import settingProfile from "../../../assets/dashboard/setting-profile.jpg";

// ========== LEVENSHTEIN DISTANCE FUNCTION FOR EMAIL VALIDATION ==========
function levenshteinDistance(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

const ProfileSettings = forwardRef((props, ref) => {
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const fileRef = useRef();

    // Validation states
    const [nameError, setNameError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [contactError, setContactError] = useState("");
    const [imageError, setImageError] = useState("");

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        role: "",
        department: "",
        contact: "",
    });
    
    useEffect(() => {
        fetchProfile();
    }, []);

    useImperativeHandle(ref, () => ({
        save: handleSave
    }));

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const storedUser = JSON.parse(localStorage.getItem("user"));
            console.log("Stored User:", storedUser);

            if (!storedUser?.id) {
                setError("User not found. Please login again.");
                setLoading(false);
                return;
            }

            const response = await api.get(`/users/${storedUser.id}`);
            const user = response.data;
            console.log("API Response:", user);

            setForm({
                full_name: user.full_name || "",
                email: user.email || "",
                role: user.role || "",
                department: user.department || "",
                contact: user.contact || "",
            });

            // Clear validation errors
            setNameError("");
            setEmailError("");
            setContactError("");
            setImageError("");

            // Handle profile picture - matches your database column name
            if (user.profile_picture) {
                // Check if it's a full URL or relative path
                if (user.profile_picture.startsWith('http')) {
                    setImage(user.profile_picture);
                } else {
                    setImage(`/${user.profile_picture}`);
                }
            }

        } catch (error) {
            console.error("PROFILE FETCH ERROR:", error);
            setError(error.response?.data?.message || "Failed to load profile data");
        } finally {
            setLoading(false);
        }
    };

    // ========== VALIDATION FUNCTIONS ==========
    
    // Validate Full Name: max 30 chars, no numbers, no special characters
    const validateFullName = (value) => {
        if (!value || value.trim() === "") {
            setNameError("");
            return true;
        }
        if (value.length > 30) {
            setNameError("Name must not exceed 30 characters");
            return false;
        }
        if (/\d/.test(value)) {
            setNameError("Name should not contain numbers");
            return false;
        }
        if (/[!@#$%^&*()_+\-=\[\]{};:'"\\|,.<>\/?]+/.test(value)) {
            setNameError("Name should not contain special characters");
            return false;
        }
        setNameError("");
        return true;
    };

    // Validate Email using Levenshtein distance - FIXED
    const validateEmail = (value) => {
        if (!value || value.trim() === "") {
            setEmailError("");
            return true;
        }

        // Basic email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            setEmailError("Please enter a valid email address");
            return false;
        }

        // Check for common typos using Levenshtein distance
        const commonDomains = [
            "gmail.com", "yahoo.com", "outlook.com", "hotmail.com", 
            "aol.com", "icloud.com", "protonmail.com", "mail.com"
        ];

        const parts = value.split('@');
        if (parts.length === 2) {
            const domain = parts[1].toLowerCase();
            
            // Check if domain is NOT in the common domains list first
            const isCommonDomain = commonDomains.some(d => d === domain);
            
            // Only check for typos if it's NOT a common domain
            if (!isCommonDomain) {
                // Check if domain is similar to common domains but has typos
                for (const commonDomain of commonDomains) {
                    const distance = levenshteinDistance(domain, commonDomain);
                    // If distance is 1 or 2, suggest correction
                    if (distance <= 2 && domain.length >= 4) {
                        setEmailError(`Did you mean @${commonDomain}?`);
                        return false;
                    }
                }
            }
        }

        setEmailError("");
        return true;
    };

    // Validate Contact: exactly 10 digits
    const validateContact = (value) => {
        if (!value || value.trim() === "") {
            setContactError("");
            return true;
        }
        if (!/^\d{10}$/.test(value)) {
            setContactError("Contact must be exactly 10 digits");
            return false;
        }
        setContactError("");
        return true;
    };

    // Validate Image: max 5MB
    const validateImage = (file) => {
        if (!file) {
            setImageError("");
            return true;
        }

        // Check file size (5MB = 5 * 1024 * 1024 bytes)
        const maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if (file.size > maxSize) {
            setImageError("Profile picture must be less than 5MB");
            return false;
        }

        // Check if it's an image
        if (!file.type.startsWith('image/')) {
            setImageError("Please upload a valid image file");
            return false;
        }

        setImageError("");
        return true;
    };

    // ========== HANDLER FUNCTIONS ==========

    const handleFullNameChange = (e) => {
        const value = e.target.value;
        setForm({ ...form, full_name: value });
        validateFullName(value);
    };

    const handleEmailChange = (e) => {
        const value = e.target.value;
        setForm({ ...form, email: value });
        validateEmail(value);
    };

    const handleContactChange = (e) => {
        const value = e.target.value.replace(/\D/g, ''); // Only allow digits
        setForm({ ...form, contact: value });
        validateContact(value);
    };

    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate the image
            if (validateImage(file)) {
                // Show preview immediately
                setImage(URL.createObjectURL(file));
                console.log("Image selected:", file.name, "Size:", (file.size / 1024 / 1024).toFixed(2), "MB");
                setImageError("");
            } else {
                // Clear the file input if validation fails
                if (fileRef.current) {
                    fileRef.current.value = "";
                }
            }
        }
    };

    const handleRemove = () => {
        setImage(null);
        setImageError("");
        if (fileRef.current) {
            fileRef.current.value = "";
        }
    };

    // Validate all fields before save
    const validateAllFields = () => {
        const isNameValid = validateFullName(form.full_name);
        const isEmailValid = validateEmail(form.email);
        const isContactValid = validateContact(form.contact);

        // Check if any field has an error
        if (nameError || emailError || contactError || imageError) {
            return false;
        }

        // Check if required fields are filled
        if (!form.full_name || form.full_name.trim() === "") {
            setNameError("Full name is required");
            return false;
        }

        if (!form.email || form.email.trim() === "") {
            setEmailError("Email is required");
            return false;
        }

        if (!form.contact || form.contact.trim() === "") {
            setContactError("Contact number is required");
            return false;
        }

        return isNameValid && isEmailValid && isContactValid;
    };

    const handleSave = async () => {
        try {
            // Validate all fields before saving
            if (!validateAllFields()) {
                return { 
                    success: false, 
                    message: "Please fix all validation errors before saving" 
                };
            }

            // Upload profile picture if a new one was selected
            if (fileRef.current?.files[0]) {
                const file = fileRef.current.files[0];
                
                // Double-check file size before upload
                if (file.size > 5 * 1024 * 1024) {
                    return { 
                        success: false, 
                        message: "Profile picture must be less than 5MB" 
                    };
                }

                const formData = new FormData();
                formData.append("file", file);

                const uploadResponse = await api.put(
                    "/user/upload-profile-pic",
                    formData,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data",
                        },
                    }
                );
                console.log("Profile picture uploaded:", uploadResponse.data);
            }

            // Update user profile info
            const updateResponse = await api.put("/user/profile", null, {
                params: {
                    full_name: form.full_name,
                    email: form.email,
                    department: form.department,
                    role: form.role,
                    contact: form.contact,
                },
            });
            console.log("Profile update response:", updateResponse.data);

            // Update localStorage
            const storedUser = JSON.parse(localStorage.getItem("user"));
            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...storedUser,
                    full_name: form.full_name,
                    email: form.email,
                })
            );

            // Refetch to get updated profile picture
            await fetchProfile();

            // ✅ RELOAD THE PAGE AFTER SUCCESSFUL SAVE
            setTimeout(() => {
                window.location.reload();
            }, 500);

            return { success: true, message: "Profile Updated Successfully" };

        } catch (error) {
            console.error("PROFILE UPDATE ERROR:", error);
            return { success: false, message: error.response?.data?.message || "Failed to update profile" };
        }
    };

    if (loading) {
        return (
            <div className="w-full flex justify-center items-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading profile data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full text-center py-12">
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <p className="text-red-600 dark:text-red-400">{error}</p>
                    <button 
                        onClick={fetchProfile}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* TOP SECTION */}
            <div className="flex flex-col xl:flex-row xl:items-center gap-8">
                <img
                    src={image || settingProfile}
                    className="w-[120px] h-[120px] xl:w-[150px] xl:h-[150px] rounded-full object-cover"
                    alt="Profile"
                />

                <div>
                    <h2 className="text-[22px] xl:text-[26px] font-semibold text-gray-700 dark:text-white">
                        Profile Picture
                    </h2>
                    <p className="text-gray-500 mt-1 mb-4">
                        Update your profile photo (Max 5MB)
                    </p>
                    {imageError && (
                        <p className="text-red-500 text-sm mb-3">{imageError}</p>
                    )}
                    <div className="flex gap-3">
                        <button
                            onClick={() => fileRef.current.click()}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition"
                        >
                            Upload New
                        </button>
                        <button
                            onClick={handleRemove}
                            className="border dark:border-gray-600 px-6 py-2.5 rounded-xl hover:shadow-md dark:text-white"
                        >
                            Remove
                        </button>
                    </div>
                    <input 
                        ref={fileRef} 
                        type="file" 
                        hidden 
                        onChange={handleUpload} 
                        accept="image/*" 
                    />
                    <p className="text-xs text-gray-400 mt-2">
                        Supported formats: JPG, PNG, GIF, WebP
                    </p>
                </div>
            </div>

            {/* FORM SECTION */}
            <div className="mt-10 w-full xl:w-[90%]">
                {/* ROW 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-medium dark:text-gray-200">
                            Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="w-full mt-2 border rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                            value={form.full_name}
                            onChange={handleFullNameChange}
                            placeholder="Enter your full name"
                            maxLength={30}
                        />
                        {nameError && (
                            <p className="text-red-500 text-sm mt-1">{nameError}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                            {form.full_name.length}/30 characters
                        </p>
                    </div>
                    <div>
                        <label className="text-sm font-medium dark:text-gray-200">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="w-full mt-2 border rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                            value={form.email}
                            onChange={handleEmailChange}
                            placeholder="Enter your email"
                            type="email"
                        />
                        {emailError && (
                            <p className="text-red-500 text-sm mt-1">{emailError}</p>
                        )}
                    </div>
                </div>

                {/* ROW 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <div>
                        <label className="text-sm font-medium dark:text-gray-200">Role</label>
                        <input
                            className="w-full mt-2 border rounded-xl px-4 py-3 bg-gray-100 dark:bg-gray-700 dark:text-white"
                            value={form.role}
                            readOnly
                            disabled
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium dark:text-gray-200">
                            Department <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="w-full mt-2 border rounded-xl px-4 py-3 bg-gray-100 dark:bg-gray-700 dark:text-white"
                            value={form.department}
                            readOnly
                            disabled
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium dark:text-gray-200">
                            Contact <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="w-full mt-2 border rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                            placeholder="Enter your contact number"
                            value={form.contact}
                            onChange={handleContactChange}
                            maxLength={10}
                            type="tel"
                        />
                        {contactError && (
                            <p className="text-red-500 text-sm mt-1">{contactError}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                            {form.contact.length}/10 digits
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
});

ProfileSettings.displayName = "ProfileSettings";

export default ProfileSettings;
