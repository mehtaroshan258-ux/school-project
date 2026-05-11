import React, { useEffect, useState } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, Users, CheckCircle2, XCircle, Save, ChevronDown, Clock,
  UserCheck, UserX, AlertCircle, History, Sparkles, CalendarCheck, TrendingUp
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function TeacherAttendance() {
  const { teacher_id } = useTeacher();
  const token = localStorage.getItem('token');
  
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ present: 0, absent: 0, total: 0 });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const getMaxAllowedDate = () => {
    const today = new Date();
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(today.getDate() - 2);
    return twoDaysAgo.toISOString().split("T")[0];
  };
  
  const getMinAllowedDate = () => getMaxAllowedDate();
  const isDateAllowed = (date) => date >= getMinAllowedDate() && date <= new Date().toISOString().split("T")[0];

  useEffect(() => {
    axios.get("http://localhost:3001/api/classes")
      .then(res => setClasses(res.data));
  }, []);

  const fetchStudents = (class_id) => {
    setSelectedClass(class_id);
    setLoading(true);
    axios.get(`http://localhost:3001/api/students/class/${class_id}`)
      .then(res => {
        const data = res.data.map(s => ({ ...s, status: "Present" }));
        setStudents(data);
        updateStats(data);
        setLoading(false);
      })
      .catch(err => { console.log(err); setLoading(false); });
  };

  const fetchAttendanceForDate = async (class_id, date) => {
    if (!class_id) return;
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:3001/api/attendance/class/${class_id}`, { params: { date } });
      if (res.data && res.data.length > 0) {
        const attendanceMap = {};
        res.data.forEach(a => { attendanceMap[a.student_id] = a.status; });
        const updatedStudents = students.map(s => ({ ...s, status: attendanceMap[s.student_id] || "Present" }));
        setStudents(updatedStudents);
        updateStats(updatedStudents);
      }
    } catch (err) {
      console.log("No existing attendance for this date");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceHistory = async (class_id) => {
    if (!class_id) return;
    try {
      const res = await axios.get(`http://localhost:3001/api/attendance/history/${class_id}`);
      setAttendanceHistory(res.data || []);
      setShowHistory(true);
    } catch (err) {
      toast.error("Failed to load attendance history");
    }
  };

  const updateStats = (studentList) => {
    const present = studentList.filter(s => s.status === "Present").length;
    const absent = studentList.filter(s => s.status === "Absent").length;
    setStats({ present, absent, total: studentList.length });
  };

  const toggleStatus = (index) => {
    const updated = [...students];
    updated[index].status = updated[index].status === "Present" ? "Absent" : "Present";
    setStudents(updated);
    updateStats(updated);
  };

  const markAll = (status) => {
    const updated = students.map(s => ({ ...s, status }));
    setStudents(updated);
    updateStats(updated);
  };

  const handleSave = async () => {
    if (!isDateAllowed(selectedDate)) {
      toast.error("You can only mark attendance for the last 2 days");
      return;
    }
    setLoading(true);
    try {
      await axios.post("http://localhost:3001/api/attendance/mark", {
        class_id: selectedClass,
        date: selectedDate,
        students
      });
      toast.success("Attendance Saved Successfully! ✅");
      setLoading(false);
    } catch (err) {
      toast.error("Error saving attendance");
      setLoading(false);
    }
  };

  const selectedClassName = classes.find(c => c.class_id === selectedClass)?.class_name;
  const maxDate = new Date().toISOString().split("T")[0];
  const minDate = getMinAllowedDate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 p-6 lg:p-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-6 border border-gray-100"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <Calendar className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                Attendance Management
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-500 text-sm mt-1">Mark and manage student attendance</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-white border border-gray-200 px-4 py-2 rounded-xl flex items-center gap-3 shadow-sm">
              <Clock className="w-4 h-4 text-emerald-500" />
              <input
                type="date" value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); if (selectedClass) fetchAttendanceForDate(selectedClass, e.target.value); }}
                max={maxDate} min={minDate}
                className="text-sm font-medium text-gray-700 bg-transparent outline-none cursor-pointer"
              />
            </div>
            <div className="bg-amber-50 px-4 py-2 rounded-xl flex items-center gap-2 border border-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-medium text-amber-700">Can mark up to 2 days back</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      {selectedClass && students.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div><p className="text-emerald-100 text-sm font-medium">Total Students</p><p className="text-4xl font-bold mt-2">{stats.total}</p></div>
              <div className="bg-white/20 p-3 rounded-xl"><Users className="w-7 h-7" /></div>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div><p className="text-gray-500 text-sm font-medium">Present Today</p><p className="text-3xl font-bold text-emerald-600 mt-2">{stats.present}</p></div>
              <div className="bg-emerald-50 p-3 rounded-xl"><UserCheck className="w-7 h-7 text-emerald-600" /></div>
            </div>
            <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.total > 0 ? (stats.present / stats.total) * 100 : 0}%` }}></div>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div><p className="text-gray-500 text-sm font-medium">Absent Today</p><p className="text-3xl font-bold text-rose-600 mt-2">{stats.absent}</p></div>
              <div className="bg-rose-50 p-3 rounded-xl"><UserX className="w-7 h-7 text-rose-600" /></div>
            </div>
            <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full" style={{ width: `${stats.total > 0 ? (stats.absent / stats.total) * 100 : 0}%` }}></div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Class Select */}
      <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" />Select Class</h2>
          {selectedClass && (
            <button onClick={() => fetchAttendanceHistory(selectedClass)} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-medium hover:bg-indigo-100 transition">
              <History className="w-4 h-4" />View History
            </button>
          )}
        </div>
        <div className="relative mt-4">
          <select
            onChange={(e) => { fetchStudents(e.target.value); setSelectedDate(new Date().toISOString().split("T")[0]); }}
            className="w-full border border-gray-200 p-4 pr-10 rounded-xl focus:ring-2 focus:ring-emerald-400 outline-none appearance-none bg-gray-50 text-gray-700 font-medium cursor-pointer hover:bg-gray-100 transition"
            defaultValue=""
          >
            <option value="" disabled>Select a class to mark attendance</option>
            {classes.map(c => <option key={c.class_id} value={c.class_id}>📚 Class {c.class_name}</option>)}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
        </div>
        {selectedClass && (
          <div className="mt-4 flex items-center gap-2">
            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium">Selected: Class {selectedClassName}</div>
            <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{selectedDate}</div>
          </div>
        )}
      </div>

      {/* Student List */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600" />Student List {students.length > 0 && `(${students.length})`}</h2>
          {students.length > 0 && (
            <div className="flex items-center gap-2">
              <button onClick={() => markAll("Present")} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-medium hover:bg-emerald-100 transition">All Present</button>
              <button onClick={() => markAll("Absent")} className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-medium hover:bg-rose-100 transition">All Absent</button>
            </div>
          )}
        </div>

        {loading && students.length === 0 ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div></div>
        ) : students.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><Users className="w-10 h-10 text-gray-400" /></div>
            <p className="text-gray-500 text-lg">{selectedClass ? "No students found in this class" : "Select a class to view students"}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-4 py-3 bg-gray-50 rounded-xl text-sm font-medium text-gray-600">
              <div className="col-span-1">#</div><div className="col-span-4">Student Name</div><div className="col-span-2">Student ID</div><div className="col-span-2">Status</div><div className="col-span-3 text-center">Action</div>
            </div>
            {students.map((s, i) => (
              <motion.div key={s.student_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-transparent rounded-xl transition-all duration-200 border border-gray-100"
              >
                <div className="col-span-1 hidden md:block"><span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-semibold text-sm">{i + 1}</span></div>
                <div className="col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white font-bold md:hidden">{s.name?.charAt(0).toUpperCase()}</div>
                    <div><p className="font-semibold text-gray-800">{s.name}</p><p className="text-xs text-gray-400 md:hidden">ID: {s.student_id}</p></div>
                  </div>
                </div>
                <div className="col-span-2 hidden md:block"><p className="text-sm text-gray-500">{s.student_id}</p></div>
                <div className="col-span-2">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${s.status === "Present" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                    {s.status === "Present" ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}{s.status}
                  </span>
                </div>
                <div className="col-span-3 flex justify-end md:justify-center gap-2">
                  <button onClick={() => toggleStatus(i)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 ${s.status === "Present" ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"}`}>
                    {s.status === "Present" ? <><XCircle className="w-4 h-4" />Mark Absent</> : <><CheckCircle2 className="w-4 h-4" />Mark Present</>}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Save Button */}
      {students.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end mt-6">
          <button onClick={handleSave} disabled={loading || !isDateAllowed(selectedDate)}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-8 py-3 rounded-xl shadow-lg transition-all duration-200 flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Saving...</> :
             !isDateAllowed(selectedDate) ? <><AlertCircle className="w-5 h-5" />Date Not Allowed</> :
             <><Save className="w-5 h-5" />Save Attendance for {selectedDate}</>}
          </button>
        </motion.div>
      )}

      {/* History Modal */}
      <AnimatePresence>
        {showHistory && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowHistory(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2"><History className="w-5 h-5 text-indigo-500" />Attendance History - Class {selectedClassName}</h2>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-gray-100 rounded-lg transition"><XCircle className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="p-6">
                {attendanceHistory.length === 0 ? <p className="text-gray-500 text-center py-8">No attendance records found</p> : (
                  <div className="space-y-3">
                    {attendanceHistory.map((record, i) => (
                      <div key={i} className="p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-800">{record.date}</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${record.status === 'Present' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{record.status}</span>
                        </div>
                        <p className="text-sm text-gray-600">Student: {record.student_name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherAttendance;