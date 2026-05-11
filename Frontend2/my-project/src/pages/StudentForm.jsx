import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { User, Mail, Phone, MapPin, Calendar, School, Award, ArrowRight, Sparkles, Heart } from "lucide-react";
import toast from "react-hot-toast";

function StudentForm() {
  const navigate = useNavigate();
  const user_id = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", gender: "", dob: "",
    class_id: "", address: "", parent_name: "", parent_phone: ""
  });

  useEffect(() => {
    axios.get("http://localhost:3001/api/classes").then(res => setClasses(res.data));
  }, []);

  

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.class_id) {
      toast.error("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      await axios.post("http://localhost:3001/api/students/form/submit", 
        { ...form, user_id }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Form submitted! Waiting for approval.");
      navigate("/student-dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 p-6 flex items-center justify-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 max-w-3xl w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Award className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-2">
            Complete Your Profile 
            <Sparkles className="w-5 h-5 text-amber-400" />
          </h1>
          <p className="text-gray-500 text-sm mt-2">Fill your details to access the student portal</p>
        </div>

        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Full Name *</label>
            <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none" placeholder="John Doe" />
            </div>
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Email *</label>
            <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none" placeholder="john@example.com" />
            </div>
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Phone</label>
            <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none" placeholder="Phone number" />
            </div>
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Gender</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select>
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Date of Birth</label>
            <div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none" />
            </div>
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Class *</label>
            <div className="relative"><School className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm">
                <option value="">Select Class</option>
                {classes.map(c => <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>)}
              </select>
            </div>
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Parent Name</label>
            <input type="text" value={form.parent_name} onChange={(e) => setForm({ ...form, parent_name: e.target.value })} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none" placeholder="Parent/Guardian" />
          </div>
          <div><label className="text-xs font-medium text-gray-600 mb-1 block">Parent Phone</label>
            <input type="tel" value={form.parent_phone} onChange={(e) => setForm({ ...form, parent_phone: e.target.value })} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none" placeholder="Parent contact" />
          </div>
          <div className="md:col-span-2"><label className="text-xs font-medium text-gray-600 mb-1 block">Address</label>
            <div className="relative"><MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-purple-200 outline-none resize-none" placeholder="Your address" />
            </div>
          </div>

          <div className="md:col-span-2 flex gap-3 pt-4">
            <button type="button" onClick={() => navigate("/student-dashboard")} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-violet-600 text-white font-medium text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2">
              {loading ? "Submitting..." : <>Submit Form <ArrowRight size={16} /></>}
            </button>
          </div>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-rose-400 fill-rose-400" /> by Learnify
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default StudentForm;