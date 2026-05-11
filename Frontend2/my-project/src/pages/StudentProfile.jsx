import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Phone, MapPin, School, Camera, Award, Heart, Sparkles, Lock, Eye, EyeOff, Save, X, Edit3 } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("user_id");
  const userRole = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  const [student, setStudent] = useState(null);
  const [fees, setFees] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [showPassword, setShowPassword] = useState({ old: false, new: false });
  const [passwordData, setPasswordData] = useState({ oldPassword: "", newPassword: "" });
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  
  const studentId = id || currentUserId;
  const isOwnProfile = userRole === "Student" && (currentUserId === id || !id);

  useEffect(() => {
    if (!studentId) return;
    
    axios.get(`http://localhost:3001/api/students/${studentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setStudent(res.data);
      setForm({ name: res.data.name || "", email: res.data.email || "", phone: res.data.phone || "", address: res.data.address || "" });
    }).catch(err => {
      console.log("Error fetching student:", err);
      toast.error("Failed to load profile");
    });
  }, [studentId]);

  useEffect(() => {
    if (student?.student_id) {
      axios.get(`http://localhost:3001/api/students/fees/${student.student_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setFees(res.data || [])).catch(() => setFees([]));
    }
  }, [student]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append("photo", file);

    try {
      await axios.post(`http://localhost:3001/api/students/upload/${student.student_id || studentId}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Photo Uploaded!");
      const res = await axios.get(`http://localhost:3001/api/students/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudent(res.data);
    } catch (err) {
      toast.error("Failed to upload photo");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      await axios.put(`http://localhost:3001/api/students/${student.student_id || studentId}`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Profile Updated!");
      setEditMode(false);
      const res = await axios.get(`http://localhost:3001/api/students/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudent(res.data);
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalFees = fees.reduce((sum, f) => sum + (f.amount || 0), 0);
  const paidFees = fees.filter(f => f.status === "Paid").reduce((sum, f) => sum + (f.amount || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition group">
          <ArrowLeft size={20} className="group-hover:-translate-x-1" />
          <span className="text-sm font-medium">Back</span>
        </button>

        <div className="grid md:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
            <div className="relative group">
              <div className="w-36 h-36 rounded-full bg-purple-100 overflow-hidden border-4 border-purple-100 shadow-md">
                {student.photo ? (
                  <img src={`http://localhost:3001/uploads/${student.photo}?t=${Date.now()}`} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-violet-500 text-white text-4xl font-bold">
                    {student.name?.charAt(0).toUpperCase() || "S"}
                  </div>
                )}
              </div>
              {(isOwnProfile || userRole === "Admin") && (
                <button onClick={() => fileInputRef.current?.click()} disabled={loading} className="absolute bottom-0 right-0 bg-purple-500 p-2 rounded-full text-white shadow-md hover:bg-purple-600 transition">
                  <Camera size={16} />
                </button>
              )}
              <input ref={fileInputRef} type="file" onChange={handlePhotoUpload} className="hidden" accept="image/*" />
            </div>

            <h2 className="text-xl font-bold mt-4 text-gray-800">{student.name}</h2>
            <div className="flex items-center gap-1 mt-1">
              <School size={14} className="text-purple-500" />
              <span className="text-xs text-gray-500">Class {student.class_id || student.class || "—"}</span>
            </div>
            <div className="mt-2 px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium flex items-center gap-1">
              <Award size={12} /> Student
            </div>

            <div className="w-full mt-6 grid grid-cols-2 gap-3">
              <div className="bg-purple-50 p-3 rounded-xl text-center"><p className="text-2xl font-bold text-purple-700">{fees.length}</p><p className="text-[10px] text-gray-500">Transactions</p></div>
              <div className="bg-emerald-50 p-3 rounded-xl text-center"><p className="text-2xl font-bold text-emerald-700">₹{paidFees}</p><p className="text-[10px] text-gray-500">Paid</p></div>
            </div>

            <div className="w-full mt-3 p-4 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl">
              <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Sparkles size={12} className="text-amber-500" /> Student ID</p>
              <p className="text-sm font-mono font-medium text-gray-700">{student.student_id || studentId}</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2"><User size={18} className="text-purple-500" /> Personal Information</h2>
                {(isOwnProfile || userRole === "Admin") && !editMode && (
                  <button onClick={() => setEditMode(true)} className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-xl text-sm font-medium hover:bg-purple-100 transition">
                    <Edit3 size={14} /> Edit Profile
                  </button>
                )}
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <div><label className="text-xs text-gray-500 mb-1 block">Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200" /></div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200" /></div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200" /></div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Address</label><textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 resize-none" /></div>
                  <div className="flex gap-3">
                    <button onClick={handleUpdate} disabled={loading} className="flex items-center gap-2 px-5 py-2.5 bg-purple-500 text-white rounded-xl"><Save size={16} /> Save</button>
                    <button onClick={() => { setEditMode(false); setForm({ name: student.name || "", email: student.email || "", phone: student.phone || "", address: student.address || "" }); }} className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl"><X size={16} /> Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl"><p className="text-gray-500 text-xs"><User size={12} /> Name</p><p className="font-semibold text-gray-800">{student.name || "—"}</p></div>
                  <div className="bg-gray-50 p-4 rounded-xl"><p className="text-gray-500 text-xs"><Mail size={12} /> Email</p><p className="font-semibold text-gray-800">{student.email || "—"}</p></div>
                  <div className="bg-gray-50 p-4 rounded-xl"><p className="text-gray-500 text-xs"><Phone size={12} /> Phone</p><p className="font-semibold text-gray-800">{student.phone || "—"}</p></div>
                  <div className="bg-gray-50 p-4 rounded-xl"><p className="text-gray-500 text-xs"><MapPin size={12} /> Address</p><p className="font-semibold text-gray-800">{student.address || "—"}</p></div>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><Award size={18} className="text-amber-500" /> Fee History</h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-gray-50 p-3 rounded-xl text-center"><p className="text-xs text-gray-500">Total</p><p className="text-lg font-bold">₹{totalFees}</p></div>
                <div className="bg-emerald-50 p-3 rounded-xl text-center"><p className="text-xs text-gray-500">Paid</p><p className="text-lg font-bold text-emerald-600">₹{paidFees}</p></div>
                <div className="bg-amber-50 p-3 rounded-xl text-center"><p className="text-xs text-gray-500">Pending</p><p className="text-lg font-bold text-amber-600">₹{totalFees - paidFees}</p></div>
              </div>
              {fees.length === 0 ? <p className="text-gray-400 text-center py-4">No fee records found</p> : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {fees.map(f => (
                    <div key={f.fee_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div><p className="font-medium text-gray-800">₹{f.amount}</p><p className="text-xs text-gray-500">{new Date(f.created_at).toLocaleDateString()}</p></div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${f.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{f.status || "Pending"}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1">Made with <Heart className="w-3 h-3 text-rose-400 fill-rose-400" /> by Learnify</p>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;