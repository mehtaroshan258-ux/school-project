import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Search, UserPlus, X, ChevronRight, Users,
  GraduationCap, BookMarked, CheckCircle2, Clock, Calendar,
  TrendingUp, Target, FileText, Plus, Pencil, Trash2, Eye,
  Sparkles, Layers, Download, Grid, List, AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { io } from 'socket.io-client';

export default function Classes() {
  // ========== EXISTING STATES ==========
  const markAttendance = async (student_id, status) => {
    try {
      await axios.post("http://localhost:3001/api/student/attendance", {
        student_id, class_id: selectedClass, status
      });
      toast.success("Attendance Marked");
    } catch (err) {
      toast.error("Failed to mark attendance");
    }
  };

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [syllabus, setSyllabus] = useState([]);
  const [search, setSearch] = useState("");
  const [activeChapter, setActiveChapter] = useState(null);
  const [topics, setTopics] = useState([]);
  const [showAssign, setShowAssign] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [assignData, setAssignData] = useState({ class_id: "", subject_id: "", teacher_id: "" });
  const [assignedTeacher, setAssignedTeacher] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [newTopic, setNewTopic] = useState("");
  const [progress, setProgress] = useState(0);
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);

  // ========== NEW CRUD STATES ==========
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [classDetails, setClassDetails] = useState({ students: [], subjects: [], timetable: [] });
  const [viewMode, setViewMode] = useState("grid");
  const [form, setForm] = useState({ class_id: "", class_name: "" });
  const [editForm, setEditForm] = useState({ class_id: "", class_name: "" });
  const token = localStorage.getItem("token");

  // 🆕 Socket reference
  const [socket, setSocket] = useState(null);

  // ========== SOCKET CONNECTION ==========
  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);
    
    newSocket.on('connect', () => {
      console.log('✅ Admin socket connected');
      const adminId = localStorage.getItem('user_id');
      if (adminId) {
        newSocket.emit('register_admin', adminId);
      }
    });
    
    newSocket.on('teacher_assigned', (data) => {
      console.log('📢 Teacher assigned event received:', data);
    });
    
    return () => newSocket.disconnect();
  }, []);

  // ========== FETCH CLASSES ==========
  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3001/api/classes");
      const sorted = res.data.sort((a, b) => parseInt(a.class_name) - parseInt(b.class_name));
      const classesWithStats = await Promise.all(sorted.map(async (c) => {
        try {
          const [studentsRes, subjectsRes] = await Promise.all([
            axios.get(`http://localhost:3001/api/students/class/${c.class_id}`),
            axios.get(`http://localhost:3001/api/subjects/class/${c.class_id}`)
          ]);
          return { ...c, studentCount: studentsRes.data?.length || 0, subjectCount: subjectsRes.data?.length || 0 };
        } catch { return { ...c, studentCount: 0, subjectCount: 0 }; }
      }));
      setClasses(classesWithStats);
    } catch (err) { toast.error("Failed to fetch classes"); } finally { setLoading(false); }
  };

  useEffect(() => { fetchClasses(); }, []);
  useEffect(() => { axios.get("http://localhost:3001/api/teachers").then(res => setTeachers(res.data.data)); }, []);

  // ========== CRUD FUNCTIONS ==========
  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!form.class_id || !form.class_name) { toast.error("Class ID and Name required"); return; }
    try {
      await axios.post("http://localhost:3001/api/classes/create", form);
      toast.success("Class created successfully");
      setShowAddModal(false); setForm({ class_id: "", class_name: "" }); fetchClasses();
    } catch (err) { toast.error("Failed to create class"); }
  };

  const handleEdit = (cls) => {
    setEditForm({ class_id: cls.class_id, class_name: cls.class_name });
    setSelectedClass(cls.class_id);
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:3001/api/classes/${editForm.class_id}`, { class_name: editForm.class_name });
      toast.success("Class updated successfully");
      setShowEditModal(false); fetchClasses();
    } catch (err) { toast.error("Failed to update class"); }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:3001/api/classes/${showDeleteConfirm.class_id}`);
      toast.success("Class deleted successfully");
      setShowDeleteConfirm(null); fetchClasses();
    } catch (err) { toast.error("Failed to delete class"); }
  };

  const fetchClassDetails = async (classId) => {
    try {
      const [studentsRes, subjectsRes, timetableRes] = await Promise.all([
        axios.get(`http://localhost:3001/api/students/class/${classId}`),
        axios.get(`http://localhost:3001/api/subjects/class/${classId}`),
        axios.get(`http://localhost:3001/api/timetable/class/${classId}`).catch(() => ({ data: [] }))
      ]);
      setClassDetails({ students: studentsRes.data || [], subjects: subjectsRes.data || [], timetable: timetableRes.data || [] });
    } catch (err) { console.log("Failed to fetch class details"); }
  };

  const handleView = (cls) => {
    setSelectedClass(cls.class_id);
    fetchClassDetails(cls.class_id);
    setShowViewModal(true);
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredClasses);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Classes");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, `classes_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success("Excel exported successfully");
  };

  // ========== EXISTING FUNCTIONS ==========
  const handleClassClick = (class_id) => {
    setSelectedClass(class_id);
    setSelectedSubject(null);
    setSyllabus([]);
    setSubjects([]);
    setActiveChapter(null);
    axios.get(`http://localhost:3001/api/subjects/class/${class_id}`)
      .then(res => setSubjects(res.data))
      .catch(err => console.log("Error fetching subjects:", err));
  };

  const handleSubjectClick = (subject_id) => {
    setSelectedSubject(subject_id);
    axios.get(`http://localhost:3001/api/teachers/assigned/${selectedClass}/${subject_id}`)
      .then(res => setAssignedTeacher(res.data));
    axios.get(`http://localhost:3001/api/syllabus/subject/${subject_id}`)
      .then(res => setSyllabus(res.data));
  };

  // 🆕 UPDATED: handleAssign with Socket
  const handleAssign = async () => {
    console.log("📤 Assign Data:", assignData);
    
    if (!assignData.class_id || !assignData.subject_id || !assignData.teacher_id) {
      toast.error("Please select all fields");
      return;
    }
    
    try {
      const payload = {
        teacher_id: assignData.teacher_id,
        class_id: assignData.class_id,
        subject_id: assignData.subject_id || null
      };
      
      console.log("📤 Sending payload:", payload);
      
      const res = await axios.post(
        "http://localhost:3001/api/teachers/assign-class",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log("✅ Assign response:", res.data);
      
      // 🆕 Get class name for notification
      const selectedClassData = classes.find(c => c.class_id === assignData.class_id);
      const className = selectedClassData?.class_name || assignData.class_id;
      const teacherData = teachers.find(t => t.teacher_id === assignData.teacher_id);
      
      // 🆕 SOCKET EMIT - Real-time notification to teacher
      if (socket) {
        socket.emit('teacher_assigned', {
          teacher_id: assignData.teacher_id,
          class_id: assignData.class_id,
          class_name: className,
          subject_id: assignData.subject_id,
          assigned_by: localStorage.getItem('username') || 'Admin',
          timestamp: new Date().toISOString()
        });
        
        socket.emit('teacher_classes_updated', {
          teacher_id: assignData.teacher_id
        });
        
        console.log('📡 Socket events emitted for teacher:', assignData.teacher_id);
      }
      
      toast.success(`${teacherData?.name || 'Teacher'} assigned to Class ${className}`);
      setShowAssign(false);
      setAssignData({ class_id: "", subject_id: "", teacher_id: "" });
      
      // Refresh assigned teacher display
      if (selectedClass && assignData.subject_id) {
        axios.get(`http://localhost:3001/api/teachers/assigned/${selectedClass}/${assignData.subject_id}`)
          .then(res => setAssignedTeacher(res.data));
      }
      
      fetchClasses();
      
    } catch (err) {
      console.error("❌ Assign error:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to assign teacher");
    }
  };

  const filteredClasses = classes.filter(c =>
    c.class_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleChapterClick = (chapter) => {
    setActiveChapter(chapter);
    axios.get(`http://localhost:3001/api/topics/syllabus/${chapter.syllabus_id}`)
      .then(res => setTopics(res.data))
      .catch(err => console.log(err));
  };

  useEffect(() => {
    if (topics.length === 0) { setProgress(0); return; }
    const completed = topics.filter(t => t.status === "done").length;
    setProgress(Math.round((completed / topics.length) * 100));
  }, [topics]);

  const handleAddTopic = async () => {
    if (!newTopic.trim()) { toast.error("Please enter a topic"); return; }
    try {
      const res = await axios.post("http://localhost:3001/api/topics/add", {
        syllabus_id: activeChapter.syllabus_id,
        title: newTopic
      });
      setTopics([...topics, res.data]);
      setNewTopic("");
      toast.success("Topic added");
    } catch (err) { toast.error("Failed to add topic"); }
  };

  const toggleStatus = async (topic_id, current) => {
    const updated = current === "done" ? "pending" : "done";
    try {
      await axios.put(`http://localhost:3001/api/topics/status/${topic_id}`, { status: updated });
      setTopics(topics.map(t => t.topic_id === topic_id ? { ...t, status: updated } : t));
    } catch (err) { toast.error("Failed to update status"); }
  };

  useEffect(() => {
    if (!selectedClass) return;
    axios.get(`http://localhost:3001/api/students/class/${selectedClass}`)
      .then(res => setStudents(res.data))
      .catch(err => console.log(err));
  }, [selectedClass]);

  const fetchAttendance = (student_id) => {
    setSelectedStudent(student_id);
    axios.get("http://localhost:3001/api/students/attendance/month", { params: { student_id, month, year } })
      .then(res => setAttendanceData(res.data));
  };

  const loadReport = (teacher_id) => {
    axios.get(`http://localhost:3001/api/teachers/report/${teacher_id}`)
      .then(res => setReport(res.data));
  };

  const getClassStats = () => {
    const selectedClassData = classes.find(c => c.class_id === selectedClass);
    return {
      className: selectedClassData?.class_name || "—",
      studentCount: students.length,
      subjectCount: subjects.length
    };
  };

  const totalStudents = classes.reduce((sum, c) => sum + (c.studentCount || 0), 0);
  const totalSubjects = classes.reduce((sum, c) => sum + (c.subjectCount || 0), 0);

  const statCards = [
    { label: "Total Classes", value: classes.length, icon: Layers, color: "from-purple-500 to-pink-600" },
    { label: "Total Students", value: totalStudents, icon: Users, color: "from-blue-500 to-indigo-600" },
    { label: "Total Subjects", value: totalSubjects, icon: BookOpen, color: "from-emerald-500 to-teal-600" }
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Class Management</h1>
          <Sparkles className="w-5 h-5 text-amber-400 ml-2" />
        </div>
        <p className="text-gray-500 text-sm ml-13">Manage classes, subjects, and syllabus</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {statCards.map((card, i) => { const Icon = card.icon; return <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-gray-500 text-xs font-medium uppercase">{card.label}</p><p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p></div><div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center`}><Icon className="w-5 h-5 text-white" /></div></div></motion.div>; })}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input placeholder="Search class..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 pr-4 py-2 rounded-lg bg-gray-50 border text-sm w-64" />
            </div>
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md ${viewMode === "grid" ? "bg-white shadow-sm" : ""}`}><Grid size={14} /></button>
              <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-md ${viewMode === "list" ? "bg-white shadow-sm" : ""}`}><List size={14} /></button>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={exportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-sm"><Download size={16} />Export</button>
            <button onClick={() => setShowAssign(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-sm"><UserPlus size={16} />Assign Teacher</button>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg text-sm"><Plus size={16} />Add Class</button>
          </div>
        </div>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {showAssign && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAssign(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b"><h2 className="font-semibold">Assign Teacher</h2><button onClick={() => setShowAssign(false)}><X size={18} /></button></div>
              <div className="p-6 space-y-4">
                <div><label className="text-xs text-gray-500 mb-1 block">Select Class</label>
                  <select className="w-full p-2.5 rounded-xl bg-gray-50 border" onChange={(e) => { setAssignData({ ...assignData, class_id: e.target.value, subject_id: "", teacher_id: "" }); axios.get(`http://localhost:3001/api/subjects/class/${e.target.value}`).then(res => setSubjects(res.data)); }} value={assignData.class_id}>
                    <option value="">Select Class</option>{classes.map(c => <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>)}
                  </select>
                </div>
                <div><label className="text-xs text-gray-500 mb-1 block">Select Subject</label>
                  <select className="w-full p-2.5 rounded-xl bg-gray-50 border" onChange={(e) => setAssignData({ ...assignData, subject_id: e.target.value })} value={assignData.subject_id} disabled={!assignData.class_id}>
                    <option value="">Select Subject</option>{subjects.map(s => <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>)}
                  </select>
                </div>
                <div><label className="text-xs text-gray-500 mb-1 block">Select Teacher</label>
                  <select className="w-full p-2.5 rounded-xl bg-gray-50 border" onChange={(e) => setAssignData({ ...assignData, teacher_id: e.target.value })} value={assignData.teacher_id}>
                    <option value="">Select Teacher</option>{teachers.map(t => <option key={t.teacher_id} value={t.teacher_id}>{t.name} ({t.subject})</option>)}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowAssign(false)} className="flex-1 py-2.5 rounded-xl border">Cancel</button>
                  <button onClick={handleAssign} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white">Assign</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Class Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">Add New Class</h2>
              <form onSubmit={handleAddClass} className="space-y-4">
                <div><label className="text-xs text-gray-500 mb-1 block">Class ID *</label><input value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value.toUpperCase() })} placeholder="e.g., C10" className="w-full p-2.5 rounded-xl bg-gray-50 border" required /></div>
                <div><label className="text-xs text-gray-500 mb-1 block">Class Name *</label><input value={form.class_name} onChange={e => setForm({ ...form, class_name: e.target.value })} placeholder="e.g., 10" className="w-full p-2.5 rounded-xl bg-gray-50 border" required /></div>
                <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 rounded-xl border">Cancel</button><button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white">Add Class</button></div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Class Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowEditModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold mb-4">Edit Class</h2>
              <div className="space-y-4"><div><label className="text-xs text-gray-500 mb-1 block">Class Name *</label><input value={editForm.class_name} onChange={e => setEditForm({ ...editForm, class_name: e.target.value })} className="w-full p-2.5 rounded-xl bg-gray-50 border" /></div>
                <div className="flex gap-3"><button onClick={() => setShowEditModal(false)} className="flex-1 py-2.5 rounded-xl border">Cancel</button><button onClick={handleUpdate} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white">Update</button></div></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Class Modal */}
      <AnimatePresence>
        {showViewModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowViewModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-bold">Class Details</h2><button onClick={() => setShowViewModal(false)}><X size={18} /></button></div>
              <div className="space-y-4"><div><h3 className="font-medium mb-2">Students ({classDetails.students.length})</h3>{classDetails.students.length === 0 ? <p className="text-gray-500">No students</p> : <div className="space-y-2">{classDetails.students.slice(0, 5).map(s => <div key={s.student_id} className="p-2 bg-gray-50 rounded-lg">{s.name}</div>)}</div>}</div>
                <div><h3 className="font-medium mb-2">Subjects ({classDetails.subjects.length})</h3>{classDetails.subjects.length === 0 ? <p className="text-gray-500">No subjects</p> : <div className="grid grid-cols-2 gap-2">{classDetails.subjects.map(s => <div key={s.subject_id} className="p-2 bg-gray-50 rounded-lg text-center">{s.subject_name}</div>)}</div>}</div></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowDeleteConfirm(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl max-w-sm w-full p-6" onClick={e => e.stopPropagation()}>
              <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4"><AlertCircle size={24} className="text-rose-600" /></div>
              <h3 className="text-lg font-semibold text-center mb-2">Delete Class</h3>
              <p className="text-gray-500 text-sm text-center mb-6">Are you sure you want to delete Class {showDeleteConfirm.class_name}?</p>
              <div className="flex gap-3"><button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border">Cancel</button><button onClick={handleDelete} className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white">Delete</button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid - Classes, Subjects, Chapters */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Classes Column */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2"><BookOpen size={16} className="text-indigo-500" />Classes<span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-2">{filteredClasses.length}</span></h2>
          </div>
          <div className="p-3 max-h-[500px] overflow-y-auto">
            {filteredClasses.length === 0 ? <p className="text-gray-400 text-center py-8">No classes found</p> : (
              <div className="space-y-1">
                {filteredClasses.map(c => (
                  <motion.div key={c.class_id} whileHover={{ x: 4 }} onClick={() => handleClassClick(c.class_id)} className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between group ${selectedClass === c.class_id ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md" : "bg-gray-50 hover:bg-gray-100 text-gray-700"}`}>
                    <div className="flex items-center gap-3"><div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedClass === c.class_id ? "bg-white/20" : "bg-indigo-100"}`}><GraduationCap size={14} className={selectedClass === c.class_id ? "text-white" : "text-indigo-600"} /></div><span className="font-medium">Class {c.class_name}</span></div>
                    <div className="flex items-center gap-1">
                      <button onClick={(e) => { e.stopPropagation(); handleView(c); }} className="p-1.5 hover:bg-white/20 rounded-lg"><Eye size={14} className={selectedClass === c.class_id ? "text-white" : "text-gray-400"} /></button>
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(c); }} className="p-1.5 hover:bg-white/20 rounded-lg"><Pencil size={14} className={selectedClass === c.class_id ? "text-white" : "text-gray-400"} /></button>
                      <ChevronRight size={16} className={`opacity-0 group-hover:opacity-100 transition ${selectedClass === c.class_id ? "text-white" : "text-gray-400"}`} />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Subjects Column */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white"><h2 className="font-semibold text-gray-800 flex items-center gap-2"><BookMarked size={16} className="text-purple-500" />Subjects{subjects.length > 0 && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-2">{subjects.length}</span>}</h2></div>
          <div className="p-3 max-h-[500px] overflow-y-auto">
            {assignedTeacher && (<div className="mb-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200"><p className="text-xs text-emerald-600 font-medium mb-1">Assigned Teacher</p><div className="flex items-center gap-2"><div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center"><Users size={14} className="text-emerald-600" /></div><span className="font-medium text-gray-800">{assignedTeacher.name}</span></div></div>)}
            {subjects.length === 0 ? <p className="text-gray-400 text-center py-8">{selectedClass ? "No subjects found" : "Select a class to view subjects"}</p> : (
              <div className="space-y-1">
                {subjects.map(s => (
                  <motion.div key={s.subject_id} whileHover={{ x: 4 }} onClick={() => handleSubjectClick(s.subject_id)} className={`p-3 rounded-xl cursor-pointer transition-all ${selectedSubject === s.subject_id ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md" : "bg-gray-50 hover:bg-gray-100 text-gray-700"}`}>
                    <div className="flex items-center gap-3"><div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedSubject === s.subject_id ? "bg-white/20" : "bg-purple-100"}`}><BookMarked size={14} className={selectedSubject === s.subject_id ? "text-white" : "text-purple-600"} /></div><span className="font-medium">{s.subject_name}</span></div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chapters Column */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white"><h2 className="font-semibold text-gray-800 flex items-center gap-2"><FileText size={16} className="text-amber-500" />Chapters{syllabus.length > 0 && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-2">{syllabus.length}</span>}</h2></div>
          <div className="p-3 max-h-[500px] overflow-y-auto">
            {syllabus.length === 0 ? <p className="text-gray-400 text-center py-8">{selectedSubject ? "No chapters found" : "Select a subject to view chapters"}</p> : (
              <div className="space-y-2">
                {syllabus.map(t => (
                  <motion.div key={t.syllabus_id} whileHover={{ y: -2 }} onClick={() => handleChapterClick(t)} className={`p-4 rounded-xl border cursor-pointer transition-all ${activeChapter?.syllabus_id === t.syllabus_id ? "bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300 shadow-sm" : "bg-gray-50 border-gray-200 hover:border-amber-200"}`}>
                    <h3 className="font-semibold text-gray-800">{t.topic}</h3><p className="text-sm text-gray-500 mt-1 line-clamp-2">{t.description}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Teacher Report Section */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white"><h2 className="font-semibold text-gray-800 flex items-center gap-2"><TrendingUp size={16} className="text-blue-500" />Teacher Report</h2></div>
        <div className="p-5">
          <select onChange={(e) => loadReport(e.target.value)} className="w-full md:w-64 p-2.5 rounded-xl bg-gray-50 border text-sm mb-4"><option value="">Select Teacher</option>{teachers.map(t => <option key={t.teacher_id} value={t.teacher_id}>{t.name} ({t.subject})</option>)}</select>
          {report.length > 0 && (<div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-gray-100"><th className="text-left p-3 text-xs font-medium text-gray-500">Class</th><th className="text-left p-3 text-xs font-medium text-gray-500">Total Attendance</th></tr></thead><tbody>{report.map((r, i) => <tr key={i} className="border-b border-gray-50"><td className="p-3 text-sm text-gray-700">{r.class_name}</td><td className="p-3 text-sm"><span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs">{r.total_attendance} days</span></td></tr>)}</tbody></table></div>)}
        </div>
      </div>

      {/* Chapter Details Panel */}
      <AnimatePresence>
        {activeChapter && (
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} className="mt-6 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-5 flex justify-between items-center"><div><h2 className="font-bold text-lg">{activeChapter.topic}</h2><p className="text-sm opacity-80">Class {getClassStats().className}</p></div><button onClick={() => setActiveChapter(null)} className="p-2 hover:bg-white/20 rounded-lg transition"><X size={20} /></button></div>
            <div className="px-6 py-4 border-b border-gray-100"><div className="flex justify-between text-sm mb-2"><span className="text-gray-600">Overall Progress</span><span className="font-medium text-indigo-600">{progress}%</span></div><div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} /></div></div>
            <div className="flex gap-1 px-4 py-2 border-b border-gray-100">
              {[{ id: "overview", label: "Overview", icon: BookOpen }, { id: "topics", label: "Topics", icon: CheckCircle2 }, { id: "attendance", label: "Attendance", icon: Calendar }, { id: "notes", label: "Notes", icon: FileText }].map(tab => { const Icon = tab.icon; return <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === tab.id ? "bg-indigo-50 text-indigo-600" : "text-gray-500 hover:bg-gray-50"}`}><Icon size={14} />{tab.label}</button>; })}
            </div>
            <div className="p-6">
              {activeTab === "overview" && <div><p className="text-gray-600 leading-relaxed">{activeChapter.description}</p></div>}
              {activeTab === "topics" && (<div><div className="flex gap-2 mb-4"><input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Add a new topic..." className="flex-1 p-2.5 rounded-xl bg-gray-50 border text-sm" onKeyDown={(e) => e.key === 'Enter' && handleAddTopic()} /><button onClick={handleAddTopic} className="px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm font-medium"><Plus size={14} />Add</button></div><div className="space-y-2">{topics.length === 0 ? <p className="text-gray-400 text-center py-8">No topics yet</p> : topics.map(t => (<div key={t.topic_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><div className="flex items-center gap-3"><div className={`w-2 h-2 rounded-full ${t.status === "done" ? "bg-emerald-500" : "bg-amber-500"}`}></div><span className={`text-sm ${t.status === "done" ? "text-gray-500 line-through" : "text-gray-800"}`}>{t.title}</span></div><button onClick={() => toggleStatus(t.topic_id, t.status)} className={`px-3 py-1 rounded-full text-xs font-medium ${t.status === "done" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{t.status === "done" ? "Completed" : "Pending"}</button></div>))}</div></div>)}
              {activeTab === "attendance" && (<div><div className="flex gap-2 mb-4 flex-wrap">{students.length === 0 ? <p className="text-gray-400">No students in this class</p> : students.map(s => <button key={s.student_id} onClick={() => fetchAttendance(s.student_id)} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${selectedStudent === s.student_id ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-700"}`}>{s.name}</button>)}</div>{selectedStudent && (<div className="grid grid-cols-7 gap-1">{[...Array(31)].map((_, i) => { const day = i + 1; const record = attendanceData.find(a => new Date(a.date).getDate() === day); return <button key={day} onClick={() => markAttendance(selectedStudent, record?.status === "Present" ? "Absent" : "Present")} className={`p-2 text-center rounded-lg text-sm ${record?.status === "Present" ? "bg-emerald-500 text-white" : record?.status === "Absent" ? "bg-rose-500 text-white" : "bg-gray-100 text-gray-600"}`}>{day}</button>; })}</div>)}</div>)}
              {activeTab === "notes" && <div><textarea placeholder="Write your notes here..." className="w-full p-3 rounded-xl bg-gray-50 border h-40 text-sm resize-none" /></div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}