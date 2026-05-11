import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, User, Mail, Phone, MapPin, School, Camera, Award,
  Heart, Sparkles, Lock, Eye, EyeOff, Save, X, Edit3,
  Calendar, Globe, Shield, BadgeCheck, CreditCard, Clock, CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

function StudentOwnProfile() {
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");

  const [student, setStudent] = useState(null);
  const [fees, setFees] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [showPassword, setShowPassword] = useState({ old: false, new: false });
  const [passwordData, setPasswordData] = useState({ oldPassword: "", newPassword: "" });
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!currentUserId) {
      toast.error("Please login again");
      navigate("/");
      return;
    }

    axios.get(`http://localhost:3001/api/students/${currentUserId}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setStudent(res.data);
      setForm({
        name: res.data.name || "",
        email: res.data.email || "",
        phone: res.data.phone || "",
        address: res.data.address || ""
      });
    }).catch(err => {
      console.log("Error fetching student:", err);
      toast.error("Failed to load profile");
    });
  }, [currentUserId, token, navigate]);

  useEffect(() => {
    if (student?.student_id) {
      axios.get(`http://localhost:3001/api/students/fees/${student.student_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setFees(res.data || [])).catch(() => setFees([]));
    }
  }, [student, token]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append("photo", file);

    try {
      await axios.post(`http://localhost:3001/api/students/upload/${student.student_id || currentUserId}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Photo Uploaded Successfully!");
      const res = await axios.get(`http://localhost:3001/api/students/${currentUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudent(res.data);
    } catch (err) {
      toast.error("Failed to upload photo");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
  e.preventDefault();
  try {
    setLoading(true);
    const student_id = localStorage.getItem('student_id') || 'S1';
    const token = localStorage.getItem('token');
    
    await axios.put(
      `http://localhost:3001/api/student/update-profile/${student_id}`,
      formData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    toast.success("Profile updated successfully");
  } catch (err) {
    toast.error("Failed to update profile");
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
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);
      await axios.put(`http://localhost:3001/api/users/change-password/${currentUserId}`, passwordData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Password Changed Successfully!");
      setPasswordData({ oldPassword: "", newPassword: "" });
    } catch (err) {
      toast.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading your profile...</p>
          <p className="text-gray-400 text-sm">Fetching your information ✨</p>
        </div>
      </div>
    );
  }

  const totalFees = fees.reduce((sum, f) => sum + (f.amount || 0), 0);
  const paidFees = fees.filter(f => f.status === "Paid").reduce((sum, f) => sum + (f.amount || 0), 0);
  const pendingFees = totalFees - paidFees;

  const infoItems = [
    { icon: Mail, label: "Email", value: student.email },
    { icon: Phone, label: "Phone", value: student.phone },
    { icon: MapPin, label: "Address", value: student.address },
    { icon: Calendar, label: "Joined", value: student.created_at ? new Date(student.created_at).toLocaleDateString() : "—" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button 
          onClick={() => navigate("/student-dashboard")} 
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
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            {/* Cover Image */}
            <div className="h-24 bg-gradient-to-r from-blue-500 to-cyan-600"></div>
            
            <div className="px-6 pb-6 relative">
              {/* Avatar */}
              <div className="relative -mt-12 mb-4">
                <div className="relative group inline-block">
                  <div className="w-28 h-28 rounded-full bg-white p-1 shadow-lg">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 overflow-hidden border-2 border-white">
                      {student.photo ? (
                        <img 
                          src={`http://localhost:3001/uploads/${student.photo}?t=${Date.now()}`} 
                          className="w-full h-full object-cover" 
                          alt="Profile" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white text-4xl font-bold">
                          {student.name?.charAt(0).toUpperCase() || "S"}
                        </div>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()} 
                    disabled={loading} 
                    className="absolute bottom-1 right-1 bg-blue-500 p-2 rounded-full text-white shadow-md hover:bg-blue-600 transition"
                  >
                    <Camera size={14} />
                  </button>
                  <input ref={fileInputRef} type="file" onChange={handlePhotoUpload} className="hidden" accept="image/*" />
                </div>
              </div>

              {/* Name & Badge */}
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                {student.name}
                <BadgeCheck className="w-5 h-5 text-blue-500" />
              </h2>
              
              <div className="flex items-center gap-2 mt-1 text-gray-500">
                <School size={14} />
                <span className="text-sm">Class {student.class_id || student.class || "—"}</span>
              </div>
              
              <div className="mt-3 flex items-center gap-2">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1">
                  <Shield size={12} /> Student
                </span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
                  Active
                </span>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="bg-blue-50 p-3 rounded-xl text-center">
                  <p className="text-2xl font-bold text-blue-700">{fees.length}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Transactions</p>
                </div>
                <div className="bg-emerald-50 p-3 rounded-xl text-center">
                  <p className="text-2xl font-bold text-emerald-700">₹{paidFees}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Paid Fees</p>
                </div>
              </div>

              {/* Student ID */}
              <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                  <Sparkles size={12} className="text-amber-500" />
                  Student ID
                </p>
                <p className="text-sm font-mono font-medium text-gray-700">{student.student_id || currentUserId}</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Details */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.1 }} 
            className="md:col-span-2 space-y-6"
          >
            {/* Personal Information */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <User size={18} className="text-blue-500" />
                  Personal Information
                </h2>
                {!editMode && (
                  <button 
                    onClick={() => setEditMode(true)} 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition"
                  >
                    <Edit3 size={14} /> Edit Profile
                  </button>
                )}
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Full Name</label>
                    <input 
                      value={form.name} 
                      onChange={(e) => setForm({ ...form, name: e.target.value })} 
                      className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none" 
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Email Address</label>
                    <input 
                      value={form.email} 
                      onChange={(e) => setForm({ ...form, email: e.target.value })} 
                      className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none" 
                      placeholder="Enter your email"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Phone Number</label>
                    <input 
                      value={form.phone} 
                      onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                      className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none" 
                      placeholder="Enter your phone"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Address</label>
                    <textarea 
                      value={form.address} 
                      onChange={(e) => setForm({ ...form, address: e.target.value })} 
                      rows={2} 
                      className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-blue-200 outline-none resize-none" 
                      placeholder="Enter your address"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={handleUpdate} 
                      disabled={loading} 
                      className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition disabled:opacity-50"
                    >
                      <Save size={16} /> {loading ? "Saving..." : "Save Changes"}
                    </button>
                    <button 
                      onClick={() => { 
                        setEditMode(false); 
                        setForm({ 
                          name: student.name || "", 
                          email: student.email || "", 
                          phone: student.phone || "", 
                          address: student.address || "" 
                        }); 
                      }} 
                      className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition"
                    >
                      <X size={16} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {infoItems.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i} className="bg-gray-50 p-4 rounded-xl">
                        <p className="text-gray-500 text-xs flex items-center gap-1 mb-1">
                          <Icon size={12} /> {item.label}
                        </p>
                        <p className="font-semibold text-gray-800 text-sm truncate">{item.value || "—"}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Fee Summary */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CreditCard size={18} className="text-emerald-500" />
                Fee Summary
              </h2>
              
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Total</p>
                  <p className="text-xl font-bold text-gray-800">₹{totalFees}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Paid</p>
                  <p className="text-xl font-bold text-emerald-600">₹{paidFees}</p>
                </div>
                <div className="bg-amber-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Pending</p>
                  <p className="text-xl font-bold text-amber-600">₹{pendingFees}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Payment Progress</span>
                  <span>{totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                    style={{ width: `${totalFees > 0 ? (paidFees / totalFees) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Change Password */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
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
                    className="w-full p-3 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-200 outline-none" 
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
                    placeholder="New Password" 
                    value={passwordData.newPassword} 
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} 
                    className="w-full p-3 pr-10 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-amber-200 outline-none" 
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
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition disabled:opacity-50"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-rose-400 fill-rose-400" /> by Learnify
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentOwnProfile;