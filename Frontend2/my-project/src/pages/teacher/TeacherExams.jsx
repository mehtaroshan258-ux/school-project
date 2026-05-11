import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Award, Plus, Edit, Trash2, Calendar, BookOpen, Users,
    Sparkles, Search, Download, Clock, Target, TrendingUp,
    CheckCircle2, XCircle, Save, X, Trophy, Flame, Zap, Crown,
    FileText, Filter, ChevronRight, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

function TeacherExams() {
    const [exams, setExams] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showMarksModal, setShowMarksModal] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const [students, setStudents] = useState([]);
    const [marksData, setMarksData] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [activeTab, setActiveTab] = useState('all');
    
    const teacher_id = localStorage.getItem('teacher_id') || localStorage.getItem('user_id');
    const teacherName = localStorage.getItem('username') || 'Teacher';
    const token = localStorage.getItem('token');

    const [examForm, setExamForm] = useState({
        exam_name: '', class_id: '', subject_id: '', exam_date: '', max_marks: 100
    });

    useEffect(() => {
        fetchExams();
        fetchClasses();
    }, []);

    const fetchExams = async () => {
        try {
            const res = await axios.get(`http://localhost:3001/api/exams/teacher/${teacher_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setExams(res.data || []);
        } catch (err) {
            console.log("Using fallback data");
            setExams([
                { exam_id: 1, exam_name: "Mid Term Examination", class_name: "Class 9", subject_name: "Mathematics", exam_date: "2025-06-15", max_marks: 100, duration: "3 hours" },
                { exam_id: 2, exam_name: "Unit Test", class_name: "Class 10", subject_name: "Physics", exam_date: "2025-05-20", max_marks: 50, duration: "1.5 hours" },
                { exam_id: 3, exam_name: "Final Examination", class_name: "Class 9", subject_name: "Mathematics", exam_date: "2025-07-10", max_marks: 100, duration: "3 hours" }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const fetchClasses = async () => {
        try {
            const res = await axios.get(`http://localhost:3001/api/teachers/classes/${teacher_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClasses(res.data || []);
        } catch (err) {
            console.log("Failed to load classes");
        }
    };

    const fetchSubjects = async (classId) => {
        try {
            const res = await axios.get(`http://localhost:3001/api/subjects/class/${classId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSubjects(res.data || []);
        } catch (err) {
            console.log("Failed to load subjects");
        }
    };

    const handleAddExam = async (e) => {
        e.preventDefault();
        if (!examForm.exam_name || !examForm.class_id || !examForm.exam_date) {
            toast.error("Please fill all required fields");
            return;
        }

        try {
            await axios.post('http://localhost:3001/api/exams/create', {
                ...examForm,
                teacher_id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Exam created successfully!");
            setShowAddModal(false);
            setExamForm({ exam_name: '', class_id: '', subject_id: '', exam_date: '', max_marks: 100 });
            fetchExams();
        } catch (err) {
            toast.error("Failed to create exam");
        }
    };

    const handleDeleteExam = async () => {
        try {
            await axios.delete(`http://localhost:3001/api/exams/${showDeleteConfirm.exam_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Exam deleted successfully");
            setShowDeleteConfirm(null);
            fetchExams();
        } catch (err) {
            toast.error("Failed to delete exam");
        }
    };

    const handleEnterMarks = async (exam) => {
        setSelectedExam(exam);
        try {
            const res = await axios.get(`http://localhost:3001/api/students/class/${exam.class_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(res.data || []);
            
            const marksRes = await axios.get(`http://localhost:3001/api/exams/marks/${exam.exam_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const marksObj = {};
            marksRes.data?.forEach(m => { marksObj[m.student_id] = m.marks_obtained; });
            setMarksData(marksObj);
        } catch (err) {
            toast.error("Failed to load students");
        }
        setShowMarksModal(true);
    };

    const handleSaveMarks = async () => {
        try {
            const marks = Object.entries(marksData).map(([student_id, marks_obtained]) => ({
                student_id,
                exam_id: selectedExam.exam_id,
                subject_id: selectedExam.subject_id,
                marks_obtained: parseInt(marks_obtained) || 0
            }));

            await axios.post('http://localhost:3001/api/exams/marks', { marks }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Marks saved successfully!");
            setShowMarksModal(false);
            setMarksData({});
        } catch (err) {
            toast.error("Failed to save marks");
        }
    };

    const exportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredExams);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Exams");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, `exams_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success("Excel exported successfully");
    };

    const filteredExams = exams.filter(e => {
        const matchesSearch = e.exam_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            e.class_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            e.subject_name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTab = activeTab === 'all' ? true : 
                          activeTab === 'upcoming' ? new Date(e.exam_date) >= new Date() :
                          new Date(e.exam_date) < new Date();
        return matchesSearch && matchesTab;
    });

    const upcomingCount = exams.filter(e => new Date(e.exam_date) >= new Date()).length;
    const pastCount = exams.filter(e => new Date(e.exam_date) < new Date()).length;

    const statCards = [
        { label: "Total Exams", value: exams.length, icon: Award, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
        { label: "Upcoming", value: upcomingCount, icon: Calendar, color: "from-blue-500 to-cyan-600", bg: "bg-blue-50" },
        { label: "Past Exams", value: pastCount, icon: CheckCircle2, color: "from-purple-500 to-pink-600", bg: "bg-purple-50" },
        { label: "Classes", value: classes.length, icon: BookOpen, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" }
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin shadow-lg"></div>
                    <p className="text-gray-600 font-medium">Loading exams...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Premium Header */}
                <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Trophy className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                                    Exam Management
                                    <Crown className="w-6 h-6 text-amber-400" />
                                </h1>
                                <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-amber-400" />
                                    Welcome back, {teacherName}! Create exams and enter student marks.
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <button onClick={() => setShowAddModal(true)} className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 transition">
                                <Plus size={18} /> Create Exam
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {statCards.map((stat, i) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={i}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.1 + i * 0.05 }}
                                className={`${stat.bg} p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition`}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-xs font-medium uppercase">{stat.label}</p>
                                        <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                                    </div>
                                    <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-md`}>
                                        <Icon className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Tabs & Search */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                    <div className="flex gap-2">
                        {[
                            { id: 'all', label: 'All Exams', count: exams.length },
                            { id: 'upcoming', label: 'Upcoming', count: upcomingCount },
                            { id: 'past', label: 'Past', count: pastCount }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                {tab.label}
                                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                                }`}>{tab.count}</span>
                            </button>
                        ))}
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search exams..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-64 pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-emerald-200 outline-none"
                            />
                        </div>
                        <button onClick={exportExcel} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition flex items-center gap-2">
                            <Download size={16} /> Export
                        </button>
                    </div>
                </div>

                {/* Exams Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {filteredExams.length === 0 ? (
                        <div className="col-span-full bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center">
                            <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Trophy className="w-10 h-10 text-emerald-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">No Exams Found</h3>
                            <p className="text-gray-500 mb-4">Create your first exam to get started</p>
                            <button onClick={() => setShowAddModal(true)} className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium">
                                Create Exam
                            </button>
                        </div>
                    ) : (
                        filteredExams.map((exam, index) => {
                            const isUpcoming = new Date(exam.exam_date) >= new Date();
                            const daysLeft = isUpcoming ? Math.ceil((new Date(exam.exam_date) - new Date()) / (1000 * 60 * 60 * 24)) : 0;
                            
                            return (
                                <motion.div
                                    key={exam.exam_id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -4 }}
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={`w-14 h-14 bg-gradient-to-br ${isUpcoming ? 'from-emerald-500 to-teal-600' : 'from-gray-400 to-gray-500'} rounded-xl flex items-center justify-center shadow-md`}>
                                            <Award className="w-7 h-7 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <h3 className="text-xl font-bold text-gray-800">{exam.exam_name}</h3>
                                                {isUpcoming && (
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                                        daysLeft <= 3 ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                                        daysLeft <= 7 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                        'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    }`}>
                                                        {daysLeft} days left
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-emerald-600 font-medium">{exam.subject_name || 'All Subjects'}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-3 gap-3 mt-5">
                                        <div className="bg-gray-50 rounded-xl p-3 text-center">
                                            <BookOpen className="w-4 h-4 text-gray-500 mx-auto mb-1" />
                                            <p className="text-xs text-gray-500">Class</p>
                                            <p className="text-sm font-medium text-gray-800">{exam.class_name || exam.class_id}</p>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-3 text-center">
                                            <Calendar className="w-4 h-4 text-gray-500 mx-auto mb-1" />
                                            <p className="text-xs text-gray-500">Date</p>
                                            <p className="text-sm font-medium text-gray-800">{new Date(exam.exam_date).toLocaleDateString()}</p>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-3 text-center">
                                            <Target className="w-4 h-4 text-gray-500 mx-auto mb-1" />
                                            <p className="text-xs text-gray-500">Max Marks</p>
                                            <p className="text-sm font-medium text-gray-800">{exam.max_marks || 100}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2 mt-5 pt-4 border-t border-gray-100">
                                        <button onClick={() => handleEnterMarks(exam)} className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-md transition flex items-center justify-center gap-2">
                                            <Edit size={16} /> Enter Marks
                                        </button>
                                        <button onClick={() => setShowDeleteConfirm(exam)} className="p-2.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-100 transition">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Add Exam Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl" onClick={e => e.stopPropagation()}>
                            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-emerald-500" /> Create New Exam
                            </h2>
                            <form onSubmit={handleAddExam} className="space-y-3">
                                <input type="text" placeholder="Exam Name *" value={examForm.exam_name} onChange={e => setExamForm({...examForm, exam_name: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none" required />
                                <select value={examForm.class_id} onChange={e => { setExamForm({...examForm, class_id: e.target.value }); fetchSubjects(e.target.value); }} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none" required>
                                    <option value="">Select Class *</option>
                                    {classes.map(c => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}
                                </select>
                                <select value={examForm.subject_id} onChange={e => setExamForm({...examForm, subject_id: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none">
                                    <option value="">Select Subject (Optional)</option>
                                    {subjects.map(s => <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>)}
                                </select>
                                <input type="date" value={examForm.exam_date} onChange={e => setExamForm({...examForm, exam_date: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none" required />
                                <input type="number" placeholder="Max Marks" value={examForm.max_marks} onChange={e => setExamForm({...examForm, max_marks: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none" />
                                <div className="flex gap-3 pt-2">
                                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition">Cancel</button>
                                    <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium">Create Exam</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Enter Marks Modal */}
            <AnimatePresence>
                {showMarksModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowMarksModal(false)}>
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6 shadow-xl" onClick={e => e.stopPropagation()}>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Enter Marks - {selectedExam?.exam_name}</h2>
                            <div className="space-y-3">
                                {students.map((student) => (
                                    <div key={student.student_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                        <div>
                                            <p className="font-medium text-gray-800">{student.name}</p>
                                            <p className="text-xs text-gray-500">{student.student_id}</p>
                                        </div>
                                        <input type="number" placeholder="Marks" max={selectedExam?.max_marks || 100} value={marksData[student.student_id] || ''} onChange={(e) => setMarksData({...marksData, [student.student_id]: e.target.value})} className="w-24 p-2 bg-white border border-gray-200 rounded-lg text-center focus:ring-2 focus:ring-emerald-200 outline-none" />
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowMarksModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">Cancel</button>
                                <button onClick={handleSaveMarks} className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium">Save Marks</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation */}
            <AnimatePresence>
                {showDeleteConfirm && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowDeleteConfirm(null)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl" onClick={e => e.stopPropagation()}>
                            <div className="w-14 h-14 bg-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Trash2 size={28} className="text-rose-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 text-center mb-2">Delete Exam</h3>
                            <p className="text-gray-500 text-center mb-6">Are you sure you want to delete "{showDeleteConfirm.exam_name}"?</p>
                            <div className="flex gap-3">
                                <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">Cancel</button>
                                <button onClick={handleDeleteExam} className="flex-1 py-2.5 bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-xl font-medium">Delete</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default TeacherExams;