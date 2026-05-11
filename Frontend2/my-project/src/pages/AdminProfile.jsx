import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import useAuth from "../store/useAuth";
import axios from "axios";
import { io } from "socket.io-client";
import { useState, useEffect, useRef } from "react";
import { 
    User, Mail, Phone, Calendar, Edit3, Save, X,
    Camera, Lock, Eye, EyeOff, Shield, Award, LogOut,
    ArrowLeft, CheckCircle, AlertCircle, Bell
} from "lucide-react";
import toast from "react-hot-toast";

function AdminProfile() {
    const navigate = useNavigate();
    const { logout, token } = useAuth();
    const adminId = localStorage.getItem("user_id");
    const userRole = localStorage.getItem("role");
    
    const [photo, setPhoto] = useState(null);
    const [adminData, setAdminData] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [showPassword, setShowPassword] = useState({ old: false, new: false });
    const [passwordData, setPasswordData] = useState({ oldPassword: "", newPassword: "" });
    const [form, setForm] = useState({ username: "", useremail: "", phone: "" });
    const [loginInfo, setLoginInfo] = useState("");
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);
    const audioRef = useRef(null);
    const socketRef = useRef(null);

    const playNotificationSound = () => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
    };

    useEffect(() => {
        const audio = new Audio("/mixkit-positive-notification-951.wav");
        audio.preload = "auto";
        audio.volume = 0.7;
        audioRef.current = audio;
        
        const unlockAudio = async () => {
            try {
                await audio.play();
                audio.pause();
                audio.currentTime = 0;
            } catch (err) {}
            document.removeEventListener("click", unlockAudio);
        };
        
        document.addEventListener("click", unlockAudio);
        
        return () => {
            document.removeEventListener("click", unlockAudio);
            if (audioRef.current) {
                audioRef.current.pause();
            }
        };
    }, []);

    useEffect(() => {
        if (!adminId) return;
        
        socketRef.current = io("http://localhost:3001");
        
        socketRef.current.on("new_notification", (data) => {
            playNotificationSound();
            toast.success(data?.message || "New notification!", {
                icon: <Bell size={16} />
            });
        });
        
        socketRef.current.on("profile_updated", (data) => {
            playNotificationSound();
            toast.success(data?.message || "Profile updated!");
        });
        
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [adminId]);

    useEffect(() => {
        if (!token) {
            navigate("/");
            return;
        }
        if (userRole !== "Admin") {
            navigate("/dashboard");
            return;
        }
    }, [token, userRole, navigate]);

    useEffect(() => {
        if (!adminId || !token) return;

        const fetchAdminData = async () => {
            try {
                const res = await axios.get(
                    `http://localhost:3001/api/users/${adminId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                
                setAdminData(res.data);
                setForm({
                    username: res.data.username || "",
                    useremail: res.data.useremail || "",
                    phone: res.data.phone || ""
                });
            } catch (err) {
                if (err.response?.status === 401) {
                    logout();
                    navigate("/");
                }
            }
        };

        fetchAdminData();

        const stored = localStorage.getItem("login_time");
        const now = stored ? new Date(stored) : new Date();

        const formatted = now.toLocaleString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

        setLoginInfo(formatted);
    }, [adminId, token, logout, navigate]);

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error("File size should be less than 5MB");
            return;
        }

        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file");
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append("photo", file);

        try {
            await axios.post(
                `http://localhost:3001/api/users/upload/${adminId}`,
                formData,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const res = await axios.get(
                `http://localhost:3001/api/users/${adminId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setAdminData(res.data);
            setPhoto(URL.createObjectURL(file));
            
            playNotificationSound();
            toast.success("Photo uploaded successfully!");
            
            if (socketRef.current) {
                socketRef.current.emit("profile_updated", {
                    user_id: adminId,
                    message: "Profile photo updated"
                });
            }
        } catch (err) {
            toast.error("Failed to upload photo.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!form.username?.trim()) {
            toast.error("Username is required");
            return;
        }
        if (!form.useremail?.trim()) {
            toast.error("Email is required");
            return;
        }
        if (form.useremail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.useremail)) {
            toast.error("Please enter a valid email address");
            return;
        }

        try {
            setLoading(true);
            await axios.put(
                `http://localhost:3001/api/users/${adminId}`,
                {
                    username: form.username.trim(),
                    useremail: form.useremail.trim(),
                    phone: form.phone?.trim() || null
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            const res = await axios.get(
                `http://localhost:3001/api/users/${adminId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setAdminData(res.data);
            
            localStorage.setItem("username", res.data.username);
            
            setEditMode(false);
            playNotificationSound();
            toast.success("Profile updated successfully!");
            
            if (socketRef.current) {
                socketRef.current.emit("profile_updated", {
                    user_id: adminId,
                    message: `${adminData?.username} updated their profile`
                });
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async () => {
        if (!passwordData.oldPassword || !passwordData.newPassword) {
            toast.error("Please fill both password fields");
            return;
        }
        
        if (passwordData.newPassword.length < 6) {
            toast.error("New password must be at least 6 characters long");
            return;
        }

        try {
            setLoading(true);
            const userId = localStorage.getItem("user_id");

            await axios.put(
                `http://localhost:3001/api/users/change-password/${userId}`,
                {
                    oldPassword: passwordData.oldPassword,
                    newPassword: passwordData.newPassword
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            playNotificationSound();
            toast.success("Password changed successfully!");
            setPasswordData({ oldPassword: "", newPassword: "" });
            
            if (socketRef.current) {
                socketRef.current.emit("profile_updated", {
                    user_id: adminId,
                    message: "Password changed"
                });
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Password change failed");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusToggle = async () => {
        const newStatus = adminData.status === 1 ? 0 : 1;
        
        const confirmMsg = newStatus === 0 
            ? "Are you sure you want to deactivate your account? You will be logged out." 
            : "Are you sure you want to activate your account?";
            
        if (!window.confirm(confirmMsg)) return;

        try {
            await axios.put(
                `http://localhost:3001/api/users/status/${adminId}`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setAdminData({ ...adminData, status: newStatus });
            playNotificationSound();

            if (newStatus === 0) {
                toast.error("Account deactivated. Logging out...");
                setTimeout(() => {
                    logout();
                    navigate("/");
                }, 2000);
            } else {
                toast.success("Account activated successfully!");
            }
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to logout?")) {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
            logout();
            navigate("/");
        }
    };

    if (!adminData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-amber-50/30 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-600 font-medium">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-amber-50/30 p-6">
            <div className="max-w-6xl mx-auto">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back to Dashboard</span>
                </button>

                <div className="grid md:grid-cols-3 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -4 }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center"
                    >
                        <div className="relative group">
                            <img
                                src={
                                    photo
                                        ? photo
                                        : adminData?.photo
                                            ? `http://localhost:3001/uploads/${adminData.photo}?t=${Date.now()}`
                                            : "https://ui-avatars.com/api/?name=Admin&background=3b82f6&color=fff&bold=true&size=150"
                                }
                                className="w-36 h-36 rounded-full border-4 border-blue-100 object-cover shadow-md"
                                alt="Profile"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={loading}
                                className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full text-white shadow-md hover:bg-blue-600 transition disabled:opacity-50"
                            >
                                <Camera size={16} />
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                onChange={handlePhotoUpload}
                                className="hidden"
                                accept="image/*"
                            />
                        </div>

                        <h2 className="text-xl font-bold mt-4 text-gray-800">
                            {adminData?.username || "Administrator"}
                        </h2>

                        <div className="flex items-center gap-1 mt-1">
                            <Shield size={14} className="text-blue-500" />
                            <span className="text-xs text-gray-500">Super Admin</span>
                        </div>

                        <button
                            onClick={handleStatusToggle}
                            className={`mt-4 px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition flex items-center gap-1 ${
                                adminData?.status === 1
                                    ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                                    : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                            }`}
                        >
                            {adminData?.status === 1 ? (
                                <CheckCircle size={12} className="text-green-500" />
                            ) : (
                                <AlertCircle size={12} className="text-rose-500" />
                            )}
                            {adminData?.status === 1 ? "Active" : "Inactive"}
                        </button>

                        <div className="w-full mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                            <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                                <Award size={12} className="text-amber-500" />
                                Admin Privileges
                            </p>
                            <p className="text-[10px] text-gray-600">
                                Full system access • User management • Reports • Settings
                            </p>
                        </div>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                                <User size={20} className="text-blue-500" />
                                Profile Information
                            </h2>
                            {!editMode && (
                                <button
                                    onClick={() => setEditMode(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition"
                                >
                                    <Edit3 size={14} />
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {editMode ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">
                                        Username <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        value={form.username}
                                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                                        className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none transition"
                                        placeholder="Enter username"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">
                                        Email <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        value={form.useremail}
                                        onChange={(e) => setForm({ ...form, useremail: e.target.value })}
                                        className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none transition"
                                        placeholder="Enter email"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Phone (Optional)</label>
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none transition"
                                        placeholder="Enter phone number"
                                    />
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={handleUpdate}
                                        disabled={loading}
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white bg-gradient-to-r from-blue-500 to-blue-600 shadow-md hover:shadow-lg transition disabled:opacity-50"
                                    >
                                        <Save size={16} />
                                        {loading ? "Saving..." : "Save Changes"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setEditMode(false);
                                            setForm({
                                                username: adminData?.username || "",
                                                useremail: adminData?.useremail || "",
                                                phone: adminData?.phone || ""
                                            });
                                        }}
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
                                    >
                                        <X size={16} />
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <p className="text-gray-500 text-xs flex items-center gap-1 mb-1">
                                        <User size={12} />
                                        Full Name
                                    </p>
                                    <p className="font-semibold text-gray-800">{adminData?.username || "—"}</p>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <p className="text-gray-500 text-xs flex items-center gap-1 mb-1">
                                        <Mail size={12} />
                                        Email Address
                                    </p>
                                    <p className="font-semibold text-gray-800">{adminData?.useremail || "—"}</p>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <p className="text-gray-500 text-xs flex items-center gap-1 mb-1">
                                        <Phone size={12} />
                                        Phone Number
                                    </p>
                                    <p className="font-semibold text-gray-800">{adminData?.phone || "—"}</p>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <p className="text-gray-500 text-xs flex items-center gap-1 mb-1">
                                        <Calendar size={12} />
                                        Last Login
                                    </p>
                                    <p className="font-semibold text-gray-800 text-sm">{loginInfo}</p>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <h3 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                                <Lock size={16} className="text-amber-500" />
                                Change Password
                            </h3>
                            
                            <div className="space-y-3">
                                <div className="relative">
                                    <input
                                        type={showPassword.old ? "text" : "password"}
                                        placeholder="Current Password"
                                        value={passwordData.oldPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                                        className="w-full p-3 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-200 outline-none transition"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword({ ...showPassword, old: !showPassword.old })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword.old ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>

                                <div className="relative">
                                    <input
                                        type={showPassword.new ? "text" : "password"}
                                        placeholder="New Password (min 6 characters)"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        className="w-full p-3 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-200 outline-none transition"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword.new ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>

                                <button
                                    onClick={handlePasswordChange}
                                    disabled={loading}
                                    className="w-full py-2.5 rounded-xl text-white bg-gradient-to-r from-amber-400 to-orange-500 shadow-md hover:shadow-lg transition font-medium text-sm disabled:opacity-50"
                                >
                                    {loading ? "Updating..." : "Update Password"}
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-100">
                            <button
                                onClick={handleLogout}
                                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-50 text-rose-600 font-medium text-sm hover:bg-rose-100 transition"
                            >
                                <LogOut size={16} />
                                Logout from Account
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

export default AdminProfile;