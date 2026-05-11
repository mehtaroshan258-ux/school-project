import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import useAuth from "../store/useAuth";
import axios from "axios";
import { io } from "socket.io-client";
import { useState, useEffect, useRef } from "react";
import { 
    User, Mail, Phone, Calendar, Edit3, Save, X,
    Camera, Lock, Eye, EyeOff, Award, LogOut,
    ArrowLeft, CheckCircle, BookOpen, MapPin, Briefcase
} from "lucide-react";
import toast from "react-hot-toast";

function TeachersideProfile() {
    const navigate = useNavigate();
    const { logout, token } = useAuth();
    const teacherId = localStorage.getItem("user_id");
    const userRole = localStorage.getItem("role");
    
    const [photo, setPhoto] = useState(null);
    const [teacherData, setTeacherData] = useState(null);
    const [teacherDetails, setTeacherDetails] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [showPassword, setShowPassword] = useState({ old: false, new: false });
    const [passwordData, setPasswordData] = useState({ oldPassword: "", newPassword: "" });
    const [form, setForm] = useState({ username: "", useremail: "", phone: "" });
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);
    const socketRef = useRef(null);

    useEffect(() => {
        if (!token) {
            navigate("/");
            return;
        }
        if (userRole !== "Teacher") {
            navigate("/teacher-dashboard");
            return;
        }
    }, [token, userRole, navigate]);

    useEffect(() => {
        if (!teacherId || !token) return;

        const fetchTeacherData = async () => {
            try {
                // Fetch basic user data
                const userRes = await axios.get(
                    `http://localhost:3001/api/users/${teacherId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setTeacherData(userRes.data);
                setForm({
                    username: userRes.data.username || "",
                    useremail: userRes.data.useremail || "",
                    phone: userRes.data.phone || ""
                });

                // Fetch teacher details (subject, qualification, etc.)
                const detailsRes = await axios.get(
                    `http://localhost:3001/api/teachers/${teacherId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setTeacherDetails(detailsRes.data);
            } catch (err) {
                console.log("Error fetching data:", err);
            }
        };

        fetchTeacherData();
    }, [teacherId, token]);

    useEffect(() => {
        socketRef.current = io("http://localhost:3001");
        
        socketRef.current.on("profile_updated", () => {
            toast.success("Profile updated!");
        });
        
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, []);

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
                `http://localhost:3001/api/users/upload/${teacherId}`,
                formData,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const res = await axios.get(
                `http://localhost:3001/api/users/${teacherId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setTeacherData(res.data);
            setPhoto(URL.createObjectURL(file));
            toast.success("Photo uploaded successfully!");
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
                `http://localhost:3001/api/users/${teacherId}`,
                {
                    username: form.username.trim(),
                    useremail: form.useremail.trim(),
                    phone: form.phone?.trim() || null
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            const res = await axios.get(
                `http://localhost:3001/api/users/${teacherId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setTeacherData(res.data);
            localStorage.setItem("username", res.data.username);
            
            setEditMode(false);
            toast.success("Profile updated successfully!");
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
            await axios.put(
                `http://localhost:3001/api/users/change-password/${teacherId}`,
                {
                    oldPassword: passwordData.oldPassword,
                    newPassword: passwordData.newPassword
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success("Password changed successfully!");
            setPasswordData({ oldPassword: "", newPassword: "" });
        } catch (err) {
            toast.error(err.response?.data?.message || "Password change failed");
        } finally {
            setLoading(false);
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

    if (!teacherData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-600 font-medium">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30 p-6">
            <div className="max-w-5xl mx-auto">
                {/* Back Button */}
                <button
                    onClick={() => navigate("/teacher-dashboard")}
                    className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm font-medium">Back to Dashboard</span>
                </button>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Left Column - Profile Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center"
                    >
                        <div className="relative group">
                            <img
                                src={
                                    photo
                                        ? photo
                                        : teacherData?.photo
                                            ? `http://localhost:3001/uploads/${teacherData.photo}?t=${Date.now()}`
                                            : `https://ui-avatars.com/api/?name=${teacherData?.username || 'Teacher'}&background=10b981&color=fff&bold=true&size=150`
                                }
                                className="w-32 h-32 rounded-full border-4 border-emerald-100 object-cover shadow-md"
                                alt="Profile"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={loading}
                                className="absolute bottom-0 right-0 bg-emerald-500 p-2 rounded-full text-white shadow-md hover:bg-emerald-600 transition disabled:opacity-50"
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
                            {teacherData?.username || "Teacher"}
                        </h2>
                        
                        <div className="flex items-center gap-1 mt-1">
                            <BookOpen size={14} className="text-emerald-500" />
                            <span className="text-xs text-gray-500">
                                {teacherDetails?.subject || "Subject not set"}
                            </span>
                        </div>

                        <div className="mt-3 px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium flex items-center gap-1">
                            <CheckCircle size={12} className="text-emerald-500" />
                            Verified Teacher
                        </div>

                        {/* Stats */}
                        <div className="w-full mt-6 grid grid-cols-2 gap-3">
                            <div className="bg-emerald-50 p-3 rounded-xl text-center">
                                <p className="text-2xl font-bold text-emerald-700">
                                    {teacherDetails?.experience || "—"}
                                </p>
                                <p className="text-[10px] text-gray-500">Years Exp.</p>
                            </div>
                            <div className="bg-blue-50 p-3 rounded-xl text-center">
                                <p className="text-2xl font-bold text-blue-700">
                                    {teacherDetails?.qualification ? "✓" : "—"}
                                </p>
                                <p className="text-[10px] text-gray-500">Qualified</p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="w-full mt-6 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 text-rose-600 font-medium text-sm hover:bg-rose-100 transition"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </motion.div>

                    {/* Right Column - Details & Edit */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="md:col-span-2 space-y-6"
                    >
                        {/* Basic Info Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                    <User size={18} className="text-emerald-500" />
                                    Personal Information
                                </h2>
                                {!editMode && (
                                    <button
                                        onClick={() => setEditMode(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-sm font-medium hover:bg-emerald-100 transition"
                                    >
                                        <Edit3 size={14} />
                                        Edit Profile
                                    </button>
                                )}
                            </div>

                            {editMode ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Username</label>
                                        <input
                                            value={form.username}
                                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                                            className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Email</label>
                                        <input
                                            type="email"
                                            value={form.useremail}
                                            onChange={(e) => setForm({ ...form, useremail: e.target.value })}
                                            className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                                        <input
                                            type="tel"
                                            value={form.phone}
                                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                            className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none transition"
                                        />
                                    </div>
                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={handleUpdate}
                                            disabled={loading}
                                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-md hover:shadow-lg transition disabled:opacity-50"
                                        >
                                            <Save size={16} />
                                            {loading ? "Saving..." : "Save Changes"}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditMode(false);
                                                setForm({
                                                    username: teacherData?.username || "",
                                                    useremail: teacherData?.useremail || "",
                                                    phone: teacherData?.phone || ""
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
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                            <User size={12} /> Full Name
                                        </p>
                                        <p className="font-semibold text-gray-800">{teacherData?.username || "—"}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                            <Mail size={12} /> Email
                                        </p>
                                        <p className="font-semibold text-gray-800">{teacherData?.useremail || "—"}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                            <Phone size={12} /> Phone
                                        </p>
                                        <p className="font-semibold text-gray-800">{teacherData?.phone || "—"}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                            <BookOpen size={12} /> Subject
                                        </p>
                                        <p className="font-semibold text-gray-800">{teacherDetails?.subject || "—"}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Professional Info Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Briefcase size={18} className="text-blue-500" />
                                Professional Details
                            </h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 p-4 rounded-xl">
                                    <p className="text-gray-500 text-xs mb-1">Qualification</p>
                                    <p className="font-semibold text-gray-800">{teacherDetails?.qualification || "—"}</p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-xl">
                                    <p className="text-gray-500 text-xs mb-1">Experience</p>
                                    <p className="font-semibold text-gray-800">
                                        {teacherDetails?.experience ? `${teacherDetails.experience} years` : "—"}
                                    </p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-xl col-span-2">
                                    <p className="text-gray-500 text-xs mb-1 flex items-center gap-1">
                                        <MapPin size={12} /> Address
                                    </p>
                                    <p className="font-semibold text-gray-800 text-sm">{teacherDetails?.address || "—"}</p>
                                </div>
                            </div>
                        </div>

                        {/* Password Change Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <Lock size={18} className="text-amber-500" />
                                Change Password
                            </h2>
                            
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
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

export default TeachersideProfile;