import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Edit,
  Trash2,
  Mail,
  UserCheck,
  Shield,
  Users,
  Activity,
  Plus,
  Search,
  MoreVertical,
  Download,
  Image
} from "lucide-react";
import api from "../../utils/axiosConfig";
import toast from "../../components/toast";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Usermanagement() {
  const [tempEmails, setTempEmails] = useState([]);
  const [currentEmail, setCurrentEmail] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [usersData, setUsersData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedUserIndex, setSelectedUserIndex] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState('bottom');
  const [imagePreview, setImagePreview] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedUserEmails, setSelectedUserEmails] = useState([]);
  const [sendMessage, setSendMessage] = useState('');
  const [activeUsersCount, setActiveUsersCount] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleUser, setRoleUser] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    dept: "Engineering",
    role: "Developer",
    image: ""
  });
  const [roles, setRoles] = useState([]);
  const navigate = useNavigate();

  const rowRefs = useRef({});
  const containerRef = useRef(null);
  useEffect(() => {
    fetchUsers();
    fetchDepartments();
    fetchActiveUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get(
        "/users",
        {
          withCredentials: true
        }
      );

      console.log(response.data);

      setUsersData(response.data.users);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.get(
        "/departments"
      );

      setDepartments(response.data);
    } catch (error) {
      console.error("Department fetch error", error);
    }
  };
  const fetchRoles = async () => {
    try {
      const response = await api.get(
        "/admin/roles",
        {
          withCredentials: true,
        }
      );

      setRoles(response.data);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const filteredUsers = usersData
    .filter((u) => u.role !== "Admin")
    .filter((u) => {
      const search = searchTerm.toLowerCase();

      return (
        (u.full_name || "")
          .toLowerCase()
          .includes(search) ||

        (u.department || "")
          .toLowerCase()
          .includes(search) ||

        (u.email || "")
          .toLowerCase()
          .includes(search)
      );
    })
    .filter((u) =>
      roleFilter ? u.role === roleFilter : true
    )
    .filter((u) =>
      statusFilter
        ? (u.is_active ? "active" : "inactive") === statusFilter
        : true
    );

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };
  const handleExport = async () => {
    try {
      const response = await api.get(
        "/export",
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "users_report.xlsx");

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Export Error:", error);
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      alert("Please enter a name");
      return false;
    }

    if (tempEmails.length === 0 && !currentEmail.trim()) {
      alert("Please enter at least one email");
      return false;
    }

    return true;
  };

  const removeEmailField = (index) => {
    const newEmails = [...tempEmails];
    newEmails.splice(index, 1);
    setTempEmails(newEmails);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      dept: "Engineering",
      role: "Developer",
      image: ""
    });
    setTempEmails([]);
    setCurrentEmail("");
    setImagePreview(null);
    setIsEdit(false);
    setSelectedUserIndex(null);
  };
  const fetchActiveUsers = async () => {
    try {
      const response = await api.get(
        "/count/active",
        {
          withCredentials: true
        }
      );

      setActiveUsersCount(response.data.active_users);
    } catch (error) {
      console.error("Active Users Error:", error);
    }
  };
  const handleAddUser = async () => {
    if (!validateForm()) return;

    const allEmails = [...tempEmails];

    if (currentEmail.trim() !== "") {
      allEmails.push(currentEmail.trim());
    }

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/users/create",
        {
          full_name: formData.name,
          email: allEmails[0],
          department: formData.dept,
          project: "Support Hub",
          role: formData.role,
          level: "L1",
          contact: "",
          image: formData.image
        },
        {
          withCredentials: true
        }
      );
      await fetchUsers();

      setShowModal(false);
      resetForm();

      toast.success("User Created Successfully");
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.detail ||
        "Failed to create user"
      );
    }
  };
  const handleEditClick = (user, index) => {
    setFormData({
      name: user.full_name,
      dept: user.department,
      role: user.role,
      image: user.image || ""
    });
    setTempEmails(user.email ? [user.email] : []);
    setCurrentEmail("");
    setImagePreview(user.image || null);
    setSelectedUserIndex(index);
    setIsEdit(true);
    setShowModal(true);
    setOpenMenu(null);
  };

  const handleUpdateUser = async () => {
    if (!validateForm()) return;

    const result = await Swal.fire({
      title: "Save Changes?",
      text: "Do you want to update this user?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Save",
      cancelButtonText: "Cancel"
    });

    if (!result.isConfirmed) return;

    try {
      const userId = usersData[selectedUserIndex].id;

      await api.put(
        `/users/${userId}`,
        {
          full_name: formData.name,
          email:
            tempEmails.length > 0
              ? tempEmails[0]
              : currentEmail,
          department: formData.dept,
          role: formData.role,
          image: formData.image
        },
        {
          withCredentials: true
        }
      );

      await fetchUsers();

      setShowModal(false);
      resetForm();

      toast.success("User Updated Successfully");
    } catch (error) {
      toast.error(
        error?.response?.data?.detail ||
        "Update Failed"
      );
    }
  };
  const handleDeleteUser = async (user) => {
    const result = await Swal.fire({
      title: "Delete User?",
      text: `Are you sure you want to delete ${user.full_name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel"
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(
        `/users/${user.id}`,
        {
          withCredentials: true
        }
      );

      await fetchUsers();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "User deleted successfully.",
        timer: 2000,
        showConfirmButton: false
      });

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text:
          error?.response?.data?.detail ||
          "Something went wrong"
      });
    }
  };
  const handleSendCredentials = async (user) => {
    try {
      await api.post(
        `/admin/users/send-credentials/${user.id}`
      );

      toast.success(
        "Credentials Sent",
        `Mail sent to ${user.email}`
      );

      setShowSendModal(false);

    } catch (error) {
      toast.error(
        error?.response?.data?.detail ||
        "Failed to send credentials"
      );
    }
  };
  const handleSendSubmit = () => {
    if (sendMessage.trim() === '') {
      alert('Please enter a message');
      return;
    }
    console.log('Sending email to', selectedUserEmails.join(', '), ':', sendMessage);
    alert(`Email sent successfully to ${selectedUserEmails.join(', ')}`);
    setShowSendModal(false);
    setSendMessage('');
  };
  const getRoleStyle = (role) => {
    switch (role) {
      case "Developer":
        return "bg-gradient-to-r from-blue-500 to-cyan-500 text-white";
      case "Business User":
        return "bg-gradient-to-r from-purple-500 to-pink-500 text-white";
      case "Viewer":
        return "bg-gray-500 text-white";
      default:
        return "bg-blue-100 text-blue-600";
    }
  };

  const getStatusStyle = (status) => {
    return status === "active"
      ? "bg-green-100 text-green-600"
      : "bg-gray-200 text-gray-600";
  };

  // Calculate dropdown position based on available space
  const calculateDropdownPosition = (index) => {
    const row = rowRefs.current[index];
    const container = containerRef.current;

    if (!row || !container) return;

    const rowRect = row.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const spaceAbove = rowRect.top - containerRect.top;
    const spaceBelow = containerRect.bottom - rowRect.bottom;

    const dropdownHeight = 320;

    if (spaceBelow >= dropdownHeight) {
      setDropdownPosition('bottom');
    } else if (spaceAbove >= dropdownHeight) {
      setDropdownPosition('top');
    } else {
      setDropdownPosition(spaceAbove > spaceBelow ? 'top' : 'bottom');
    }
  };

  const handleMenuToggle = (index, e) => {
    e.stopPropagation();

    if (openMenu === index) {
      setOpenMenu(null);
      return;
    }

    calculateDropdownPosition(index);
    setOpenMenu(index);
  };

  const handleChangeLevel = async () => {
    if (!roleUser || !selectedLevel) {
      Swal.fire({
        icon: "warning",
        title: "Please select a role",
        timer: 1500,
        showConfirmButton: false,
      });
      return;
    }

    try {
      const response = await api.put(
        `/admin/users/${roleUser.id}/role`,
        {
          role: selectedLevel,
        },
        {
          withCredentials: true,
        }
      );

      console.log("Role update response:", response.data);

      // Close popup
      setShowRoleModal(false);
      setRoleUser(null);
      setSelectedLevel("");

      // Refresh users
      await fetchUsers();

      // Success message
      Swal.fire({
        icon: "success",
        title: "Role Changed Successfully",
        text: response.data?.message || "User role has been updated.",
        timer: 2000,
        showConfirmButton: false,
      });

    } catch (error) {
      console.error("Role change error:", error);

      Swal.fire({
        icon: "error",
        title: "Role Change Failed",
        text:
          error?.response?.data?.detail ||
          "Failed to change role",
      });
    }
  };
  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openMenu !== null) {
        const dropdown = document.querySelector('.dropdown-menu');
        const moreIcon = event.target.closest('.more-icon');

        if (dropdown && !dropdown.contains(event.target) && !moreIcon) {
          setOpenMenu(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openMenu]);

  // Recalculate position on scroll/resize
  useEffect(() => {
    if (openMenu !== null) {
      const handleUpdate = () => {
        calculateDropdownPosition(openMenu);
      };

      window.addEventListener('scroll', handleUpdate);
      window.addEventListener('resize', handleUpdate);

      return () => {
        window.removeEventListener('scroll', handleUpdate);
        window.removeEventListener('resize', handleUpdate);
      };
    }
  }, [openMenu]);

  return (
    <motion.div
      className="space-y-4 dark:bg-[#0F172A] dark:text-white min-h-screen transition-colors duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users className="text-blue-600" size={34} />
            <h1 className="text-4xl font-bold">
              User & Access Management
            </h1>
          </div>
          <p className="text-gray-500 text-[18px]">
            Manage users, roles, and secure system access
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-4 px-6 py-2 rounded-xl border border-blue-600 text-blue-500 dark:bg-[#111827]"
          >
            <Download size={18} />
            Export
          </button>

          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-400 to-indigo-500 text-white px-5 py-2 rounded-xl shadow-lg hover:scale-105 transition"
          >
            <Plus size={18} />
            Add User
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={filteredUsers.length}
          icon={<Users />}
          color="bg-gradient-to-r from-blue-500 to-cyan-500"
          className="h-40"
        />

        <StatCard
          title="Active Users"
          value={activeUsersCount}
          icon={<Activity />}
          color="bg-gradient-to-r from-green-500 to-emerald-500"
        />

        <StatCard
          title="Viewer"
          value={filteredUsers.filter((u) => u.role === "Viewer").length}
          icon={<Shield />}
          color="bg-gradient-to-r from-red-500 to-pink-500"
          className="h-40"
        />

        <StatCard
          title="Team Members"
          value={filteredUsers.filter((u) => u.role === "Developer").length}
          icon={<Users />}
          color="bg-gradient-to-r from-purple-500 to-pink-500"
          className="h-40"
        />
      </div>

      <div className="bg-white dark:bg-[#111827] p-4 rounded-xl shadow flex items-center justify-between gap-4 border dark:border-gray-700">
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 text-black dark:text-white px-4 py-2 rounded-lg">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search users by name, email, or department..."
            className="bg-transparent outline-none text-sm w-full text-black dark:text-white placeholder-gray-500"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-5">
          <select
            className="px-4 py-2 rounded-lg border dark:border-gray-700 bg-white dark:bg-[#1F2937] text-sm text-black dark:text-white"
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>

            {roles.map((role) => (
              <option
                key={role.id}
                value={role.role_name}
              >
                {role.role_name}
              </option>
            ))}
          </select>
          <select
            className="px-4 py-2 rounded-lg border dark:border-gray-700 bg-white dark:bg-[#1F2937] text-sm text-black dark:text-white"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* User Table */}
      <div
        ref={containerRef}
        className="bg-white dark:bg-[#111827] rounded-xl shadow border dark:border-gray-700 relative overflow-visible"
      >
        {/* Header */}
        <div className="grid grid-cols-[7.9fr_4.0fr_5.0fr_5.0fr_3.5fr_2.5fr] px-6 py-3 text-sm font-medium text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
          <p>User</p>
          <p>Role</p>
          <p>Department</p>
          <p>Status</p>
          <p>LastLogin</p>
          <p className="text-right mr-5">Actions</p>
        </div>

        {filteredUsers.map((user, i) => (
          <motion.div
            key={i}
            ref={el => rowRefs.current[i] = el}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{
              scale: 1.005,
            }}
            className={`
              grid grid-cols-[5.8fr_5.5fr_4.0fr_5fr_3fr_2.5fr]
              items-center
              px-6 py-4
              border-b dark:border-gray-700
              gap-4
              hover:bg-gray-50
              dark:hover:bg-[#1F2937]
              transition-colors
              relative
              ${openMenu === i ? 'z-10' : 'z-0'}
            `}
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={user.image || `https://i.pravatar.cc/40?img=${i + 1}`}
                className="w-10 h-10 rounded-full"
                alt={user.full_name}
              />
              <div className="min-w-0">
                <p className="font-medium truncate text-black dark:text-white">{user.full_name}</p>
                <div className="flex flex-wrap gap-1 text-xs text-gray-600 dark:text-gray-400">
                  <span className="truncate max-w-[160px]">
                    {user.email}
                  </span>
                </div>
              </div>
            </div>

            <span className={`px-19 pl-2 py-2 rounded-full w-20 ml-10 text-[10px] ${getRoleStyle(user.role)}`}>
              {user.role}
            </span>

            <p className="text-[#364153] dark:text-gray-300">{user.department}</p>
            <span className={`px-5 py-1 rounded-full w-20 text-xs ${getStatusStyle(user.is_active ? "active" : "inactive")}`}>
              {user.is_active ? "active" : "inactive"}
            </span>

            <p className="text-[#364153] dark:text-gray-300">
              {user.last_login_at
                ? new Date(user.last_login_at).toLocaleString()
                : "Never Logged In"}
            </p>

            <div className="flex justify-end relative">
              <MoreVertical
                size={18}
                className="cursor-pointer ml-auto text-gray-500 hover:text-gray-700 mr-8 more-icon"
                onClick={(e) => handleMenuToggle(i, e)}
              />

              <AnimatePresence>
                {openMenu === i && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.95,
                      y: dropdownPosition === 'top' ? 10 : -10
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.95,
                      y: dropdownPosition === 'top' ? 10 : -10
                    }}
                    transition={{ duration: 0.15 }}
                    className="
                      dropdown-menu
                      absolute
                      right-4
                      w-44
                      bg-white
                      dark:bg-[#1F2937]
                      border
                      dark:border-gray-700
                      rounded-lg
                      shadow-2xl
                      overflow-hidden
                      z-[99999]
                    "
                    style={{
                      position: 'absolute',
                      ...(dropdownPosition === 'top'
                        ? { bottom: '100%', marginBottom: '8px', transformOrigin: 'bottom' }
                        : { top: '100%', marginTop: '8px', transformOrigin: 'top' }
                      ),
                      boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
                      pointerEvents: 'auto'
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => {
                        handleEditClick(user, i);
                        setOpenMenu(null);
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-100 dark:hover:bg-[#374151] w-full text-xs transition-colors"
                    >
                      <Edit size={14} /> Edit user
                    </button>

                    <button
                      onClick={() => {
                        handleSendCredentials(user);
                        setOpenMenu(null);
                        setOpenMenu(null);
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-100 dark:hover:bg-[#374151] dark:text-white w-full text-xs transition-colors"
                    >
                      <Mail size={14} /> Send Email
                    </button>
                    <button
                      onClick={() => {
                        setRoleUser(user);
                        setSelectedLevel(user.role || "");
                        setShowRoleModal(true);
                        setOpenMenu(null);
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-100 dark:hover:bg-[#374151] dark:text-white w-full text-xs transition-colors"
                    >
                      <UserCheck size={14} />
                      Change role
                    </button>

                    <button
                      onClick={() => {
                        navigate("/role");
                        setOpenMenu(null);
                      }}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-100 dark:hover:bg-[#374151] dark:text-white w-full text-xs transition-colors"
                    >
                      <Shield size={14} /> Permissions
                    </button>

                    <div className="border-t dark:border-gray-700"></div>

                    <button
                      onClick={() => {
                        handleDeleteUser(user);
                        setOpenMenu(null);
                      }}
                      className="
                        flex items-center gap-2.5
                        w-full
                        px-3 py-2
                        text-red-500
                        whitespace-nowrap
                        hover:bg-red-50
                        dark:hover:bg-red-900/20
                        transition-colors
                        text-xs
                      "
                    >
                      <Trash2 size={14} />
                      Remove user
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white dark:bg-[#111827] dark:text-white p-8 rounded-2xl w-[600px] shadow-xl relative border dark:border-gray-700 max-h-[90vh] overflow-y-auto">
            <button
              className="absolute top-4 right-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white text-xl"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              ✕
            </button>

            <h2 className="text-2xl font-semibold mb-1 text-black dark:text-white">
              {isEdit ? "Edit User" : "Add User"}
            </h2>

            <p className="text-gray-500 dark:text-gray-400 mb-3">
              {isEdit ? "Update user information, role, and permissions." : "Add a new user to the system."}
            </p>

            <div className="space-y-6">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Profile Image
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src={imagePreview || "https://via.placeholder.com/80"}
                      className="w-20 h-20 rounded-full object-cover border-2 border-gray-300 dark:border-gray-600"
                      alt="Profile"
                    />
                    <label className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 rounded-full cursor-pointer hover:bg-blue-600 transition">
                      <Image size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Click the camera icon to upload
                  </p>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Name *
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  className="w-full bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 text-black dark:text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Email *
                </label>
                <div className="bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 px-3 py-2 rounded-xl flex flex-wrap gap-2">
                  {tempEmails.map((email, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs flex items-center gap-1"
                    >
                      {email}
                      <button
                        onClick={() => removeEmailField(index)}
                        className="text-blue-500 hover:text-red-500"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="email"
                    placeholder="Enter email and press Enter"
                    value={currentEmail}
                    onChange={(e) => setCurrentEmail(e.target.value)}
                    className="flex-1 bg-transparent outline-none text-sm px-1 text-black dark:text-white placeholder-gray-400"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && currentEmail.trim() !== "") {
                        e.preventDefault();
                        setTempEmails([...tempEmails, currentEmail.trim()]);
                        setCurrentEmail("");
                      }
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Press Enter to add multiple emails
                </p>
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Department
                </label>
                <select
                  name="dept"
                  value={formData.dept}
                  onChange={handleChange}
                  className="w-full bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 text-black dark:text-white px-4 py-3 rounded-xl"
                >
                  <option value="">
                    Select Department
                  </option>

                  {departments.map((dept) => (
                    <option
                      key={dept.id}
                      value={dept.department_name}
                    >
                      {dept.department_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Role
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 text-black dark:text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Role</option>

                  {roles.map((role) => (
                    <option
                      key={role.id}
                      value={role.role_name}
                    >
                      {role.role_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6 pt-4 border-t dark:border-gray-700">
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="px-5 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#374151]"
              >
                Cancel
              </button>
              <button
                onClick={isEdit ? handleUpdateUser : handleAddUser}
                className="px-6 py-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md hover:shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all"
              >
                {isEdit ? "Save Changes" : "Add User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSendModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white dark:bg-[#111827] dark:text-white p-6 rounded-xl border dark:border-gray-700 relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setShowSendModal(false)}
            >
              ✕
            </button>

            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Mail className="text-blue-600" size={20} />
              Send Email
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  To:
                </label>
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 text-black dark:text-white px-4 py-2 rounded-lg flex-wrap">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {selectedUser?.email}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Message:
                </label>
                <textarea
                  value={sendMessage}
                  onChange={(e) => setSendMessage(e.target.value)}
                  placeholder="Enter your message..."
                  className="
                    w-full
                    bg-white dark:bg-[#1F2937]
                    text-black dark:text-white
                    border border-gray-300 dark:border-gray-700
                    rounded-lg px-3 py-2
                    placeholder-gray-400 dark:placeholder-gray-200
                    focus:ring-2 focus:ring-blue-500
                    focus:border-blue-500
                    resize-y min-h-[120px]
                    outline-none
                  "
                  rows={5}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
              <button
                onClick={() => {
                  setShowSendModal(false);
                  setSendMessage('');
                }}
                className="
                  px-6 py-2
                  border border-gray-300 dark:border-gray-600
                  rounded-lg
                  text-gray-700 dark:text-gray-300
                  hover:bg-gray-50 dark:hover:bg-[#1F2937]
                  transition-colors
                "
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setSelectedUser(user);
                  setShowSendModal(true);
                  setOpenMenu(null);
                }}
                className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-100 dark:hover:bg-[#374151] dark:text-white w-full text-xs transition-colors"
              >
                <Mail size={14} /> Send Email
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showRoleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
        fixed inset-0
        bg-black/50
        backdrop-blur-sm
        flex items-center justify-center
        z-[999999]
      "
            onClick={() => {
              setShowRoleModal(false);
              setRoleUser(null);
              setSelectedLevel("");
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 20
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: 20
              }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="
          relative
          w-[430px]
          bg-white
          dark:bg-[#111827]
          rounded-2xl
          shadow-2xl
          border
          dark:border-gray-700
          p-6
        "
            >
              {/* Close */}
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setRoleUser(null);
                  setSelectedLevel("");
                }}
                className="
            absolute top-4 right-4
            text-gray-400
            hover:text-gray-700
            dark:hover:text-white
            text-xl
          "
              >
                ✕
              </button>

              {/* Header */}
              <div className="flex items-center gap-3 mb-2">
                <div className="
            w-11 h-11
            rounded-xl
            bg-blue-100
            dark:bg-blue-500/20
            flex items-center justify-center
          ">
                  <UserCheck
                    size={22}
                    className="text-blue-600"
                  />
                </div>

                <div>
                  <h2 className="
              text-xl font-semibold
              text-gray-900
              dark:text-white
            ">
                    Change Role Level
                  </h2>

                  <p className="
              text-sm
              text-gray-500
              dark:text-gray-400
            ">
                    Update user seniority level
                  </p>
                </div>
              </div>

              {/* User */}
              <div className="
          mt-5
          p-3
          bg-gray-50
          dark:bg-[#1F2937]
          rounded-xl
          flex items-center gap-3
        ">
                <img
                  src={
                    roleUser?.image ||
                    "https://via.placeholder.com/40"
                  }
                  alt={roleUser?.full_name}
                  className="
              w-10 h-10
              rounded-full
              object-cover
            "
                />

                <div>
                  <p className="
              font-medium
              text-gray-900
              dark:text-white
            ">
                    {roleUser?.full_name}
                  </p>

                  <p className="
              text-xs
              text-gray-500
              dark:text-gray-400
            ">
                    {roleUser?.email}
                  </p>
                </div>
              </div>

              {/* Current role */}
              <div className="mt-5">
                <label className="
            block
            text-sm font-medium
            text-gray-700
            dark:text-gray-300
            mb-2
          ">
                  Current Role
                </label>

                <div className="
            px-4 py-3
            bg-gray-100
            dark:bg-[#1F2937]
            rounded-xl
            text-sm
            text-gray-700
            dark:text-gray-300
          ">
                  {roleUser?.role || "-"}
                </div>
              </div>

              {/* Junior / Senior */}
              <div className="mt-5">
                <label className="
            block
            text-sm font-medium
            text-gray-700
            dark:text-gray-300
            mb-2
          ">
                  Select Level
                </label>

                <select
                  value={selectedLevel}
                  onChange={(e) =>
                    setSelectedLevel(e.target.value)
                  }
                  className="
              w-full
              px-4 py-3
              rounded-xl
              border
              border-gray-300
              dark:border-gray-700
              bg-white
              dark:bg-[#1F2937]
              text-gray-900
              dark:text-white
              outline-none
              focus:ring-2
              focus:ring-blue-500
            "
                >
                  <option value="">
                    Select Role
                  </option>

                  {roles.map((role) => (
                    <option
                      key={role.id}
                      value={role.role_name}
                    >
                      {role.role_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buttons */}
              <div className="
          flex justify-end
          gap-3
          mt-6
          pt-4
          border-t
          dark:border-gray-700
        ">
                <button
                  onClick={() => {
                    setShowRoleModal(false);
                    setRoleUser(null);
                    setSelectedLevel("");
                  }}
                  className="
              px-5 py-2.5
              rounded-xl
              border
              border-gray-300
              dark:border-gray-600
              text-gray-700
              dark:text-gray-300
              hover:bg-gray-100
              dark:hover:bg-[#1F2937]
              transition
            "
                >
                  Cancel
                </button>

                <button
                  onClick={handleChangeLevel}
                  className="
              px-5 py-2.5
              rounded-xl
              bg-gradient-to-r
              from-blue-500
              to-indigo-600
              text-white
              shadow-md
              hover:shadow-lg
              transition
            "
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <motion.div
      whileHover={{
        y: -5,
        scale: 1.02,
      }}
      transition={{ type: "spring", stiffness: 300 }}
      className="bg-gradient-to-br from-gray-50 to-gray-200 dark:from-[#1E293B] dark:to-[#0F172A] p-[2px] rounded-2xl shadow-md"
    >
      <div className="bg-white dark:bg-[#111827] rounded-2xl p-4 px-5 flex justify-between min-h-[100px] items-center">
        <div>
          <p className="text-[#4A5565] dark:text-gray-300 text-lg">{title}</p>
          <h2 className="text-3xl font-bold text-black dark:text-white">{value}</h2>
        </div>
        <motion.div
          whileHover={{ rotate: 8 }}
          className={`${color} text-white p-3 rounded-xl shadow-md`}
        >
          {icon}
        </motion.div>
      </div>
    </motion.div>
  );
}
