import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Award, Calendar, Clock, BookOpen, Target, Sparkles, 
    AlertCircle, TrendingUp, Zap, Crown, Star, Timer, 
    ChevronRight, Bell, Flame, Trophy, Gem, MapPin, CheckCircle2
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function StudentExams() {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedExam, setSelectedExam] = useState(null);
    const [activeTab, setActiveTab] = useState('upcoming');
    
    const student_id = localStorage.getItem('student_id') || 'S1';
    const token = localStorage.getItem('token');
    const studentName = localStorage.getItem('username') || 'Student';

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const studentRes = await axios.get(`http://localhost:3001/api/students/${student_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const class_id = studentRes.data?.class_id;
            
            if (class_id) {
                const examsRes = await axios.get(`http://localhost:3001/api/exams/class/${class_id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setExams(examsRes.data || []);
            }
        } catch (err) {
            console.log("Using fallback data");
            setExams([
                { exam_id: 1, exam_name: "Mid Term Examination", subject_name: "Mathematics", exam_date: "2025-06-15", max_marks: 100, duration: "3 hours", room: "Hall A" },
                { exam_id: 2, exam_name: "Unit Test", subject_name: "Physics", exam_date: "2025-05-20", max_marks: 50, duration: "1.5 hours", room: "Lab 3" },
                { exam_id: 3, exam_name: "Final Examination", subject_name: "Chemistry", exam_date: "2025-07-10", max_marks: 100, duration: "3 hours", room: "Hall B" },
                { exam_id: 4, exam_name: "Mid Term", subject_name: "English", exam_date: "2025-04-15", max_marks: 80, duration: "2.5 hours", room: "Room 101" },
                { exam_id: 5, exam_name: "Practical Exam", subject_name: "Computer Science", exam_date: "2025-04-05", max_marks: 50, duration: "2 hours", room: "Lab 5" }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const upcomingExams = exams
        .filter(e => new Date(e.exam_date) >= new Date())
        .sort((a, b) => new Date(a.exam_date) - new Date(b.exam_date));
    
    const pastExams = exams
        .filter(e => new Date(e.exam_date) < new Date())
        .sort((a, b) => new Date(b.exam_date) - new Date(a.exam_date));

    const nextExam = upcomingExams[0];
    const daysToNextExam = nextExam 
        ? Math.ceil((new Date(nextExam.exam_date) - new Date()) / (1000 * 60 * 60 * 24))
        : null;

    const totalUpcoming = upcomingExams.length;
    const totalPast = pastExams.length;
    const averageMarks = exams.length > 0 
        ? Math.round(exams.reduce((sum, e) => sum + (e.max_marks || 100), 0) / exams.length)
        : 0;

    const getUrgencyColor = (days) => {
        if (days <= 3) return { bg: 'from-rose-500 to-red-500', text: 'text-rose-600', badge: 'Urgent', light: 'bg-rose-50 border-rose-200 text-rose-700' };
        if (days <= 7) return { bg: 'from-amber-500 to-orange-500', text: 'text-amber-600', badge: 'Soon', light: 'bg-amber-50 border-amber-200 text-amber-700' };
        return { bg: 'from-emerald-500 to-teal-500', text: 'text-emerald-600', badge: 'Upcoming', light: 'bg-emerald-50 border-emerald-200 text-emerald-700' };
    };

    const statCards = [
        { label: "Upcoming", value: totalUpcoming, icon: Calendar, color: "from-violet-500 to-purple-600", bg: "bg-violet-50" },
        { label: "Completed", value: totalPast, icon: CheckCircle2, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
        { label: "Avg Duration", value: "2.5 hrs", icon: Timer, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" },
        { label: "Subjects", value: [...new Set(exams.map(e => e.subject_name))].length, icon: BookOpen, color: "from-blue-500 to-cyan-600", bg: "bg-blue-50" }
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-14 h-14 border-4 border-violet-500 border-t-transparent rounded-full animate-spin shadow-lg"></div>
                    <p className="text-gray-600 font-medium">Loading exams...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Premium Header */}
                <motion.div 
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mb-8"
                >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20">
                                <Trophy className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                                    Exam Schedule
                                    <Crown className="w-6 h-6 text-amber-400" />
                                </h1>
                                <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-amber-400" />
                                    Welcome back, {studentName}! Ready to conquer your exams?
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="bg-white rounded-xl px-5 py-3 shadow-sm border border-gray-100">
                                <p className="text-gray-500 text-xs uppercase tracking-wider">Total Exams</p>
                                <p className="text-2xl font-bold text-violet-600">{exams.length}</p>
                            </div>
                            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl px-5 py-3 border border-violet-100">
                                <p className="text-gray-500 text-xs uppercase tracking-wider">Avg. Marks</p>
                                <p className="text-2xl font-bold text-violet-600">{averageMarks}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Next Exam Hero Card */}
                {nextExam && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="mb-8"
                    >
                        <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${getUrgencyColor(daysToNextExam).bg} p-6 lg:p-8 shadow-xl`}>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
                            
                            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                                        <Flame className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white/90 text-sm uppercase tracking-wider flex items-center gap-2">
                                            <Zap className="w-4 h-4" />
                                            Next Exam • {getUrgencyColor(daysToNextExam).badge}
                                        </p>
                                        <h2 className="text-2xl lg:text-3xl font-bold text-white mt-1">{nextExam.exam_name}</h2>
                                        <p className="text-white/90 text-lg">{nextExam.subject_name}</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-6">
                                    <div className="text-center">
                                        <p className="text-white/80 text-sm">Days Left</p>
                                        <p className="text-4xl font-bold text-white">{daysToNextExam}</p>
                                    </div>
                                    <div className="w-px h-12 bg-white/30"></div>
                                    <div className="text-center">
                                        <p className="text-white/80 text-sm">Max Marks</p>
                                        <p className="text-2xl font-bold text-white">{nextExam.max_marks}</p>
                                    </div>
                                    <button 
                                        onClick={() => setSelectedExam(nextExam)}
                                        className="bg-white/30 backdrop-blur-sm hover:bg-white/40 text-white px-5 py-3 rounded-xl font-medium transition flex items-center gap-2"
                                    >
                                        View Details <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {statCards.map((stat, i) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={i}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.15 + i * 0.05 }}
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

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    {[
                        { id: 'upcoming', label: 'Upcoming Exams', icon: Calendar, count: upcomingExams.length },
                        { id: 'past', label: 'Past Exams', icon: BookOpen, count: pastExams.length }
                    ].map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md'
                                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                                <Icon size={18} />
                                {tab.label}
                                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                                }`}>
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Exams Display */}
                <AnimatePresence mode="wait">
                    {activeTab === 'upcoming' && (
                        <motion.div
                            key="upcoming"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            {upcomingExams.length === 0 ? (
                                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center">
                                    <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                        <Trophy className="w-10 h-10 text-violet-600" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">All Caught Up!</h3>
                                    <p className="text-gray-500">No upcoming exams scheduled. Enjoy your free time! 🎉</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                    {upcomingExams.map((exam, index) => {
                                        const daysLeft = Math.ceil((new Date(exam.exam_date) - new Date()) / (1000 * 60 * 60 * 24));
                                        const urgency = getUrgencyColor(daysLeft);
                                        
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
                                                    <div className={`w-14 h-14 bg-gradient-to-br ${urgency.bg} rounded-xl flex items-center justify-center shadow-md`}>
                                                        <Award className="w-7 h-7 text-white" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <h3 className="text-xl font-bold text-gray-800">{exam.exam_name}</h3>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${urgency.light}`}>
                                                                {daysLeft} days left
                                                            </span>
                                                        </div>
                                                        <p className="text-violet-600 font-medium">{exam.subject_name || 'All Subjects'}</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="grid grid-cols-3 gap-3 mt-5">
                                                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                                                        <Calendar className="w-4 h-4 text-gray-500 mx-auto mb-1" />
                                                        <p className="text-xs text-gray-500">Date</p>
                                                        <p className="text-sm font-medium text-gray-800">
                                                            {new Date(exam.exam_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                        </p>
                                                    </div>
                                                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                                                        <Clock className="w-4 h-4 text-gray-500 mx-auto mb-1" />
                                                        <p className="text-xs text-gray-500">Duration</p>
                                                        <p className="text-sm font-medium text-gray-800">{exam.duration || '3 hrs'}</p>
                                                    </div>
                                                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                                                        <Target className="w-4 h-4 text-gray-500 mx-auto mb-1" />
                                                        <p className="text-xs text-gray-500">Max Marks</p>
                                                        <p className="text-sm font-medium text-gray-800">{exam.max_marks || 100}</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                                                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                                                        <MapPin size={14} />
                                                        {exam.room || 'TBA'}
                                                    </div>
                                                    <button 
                                                        onClick={() => setSelectedExam(exam)}
                                                        className="text-violet-600 hover:text-violet-700 text-sm font-medium flex items-center gap-1"
                                                    >
                                                        Details <ChevronRight size={14} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {activeTab === 'past' && (
                        <motion.div
                            key="past"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            {pastExams.length === 0 ? (
                                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center">
                                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500">No past exams yet</p>
                                </div>
                            ) : (
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                                    <table className="w-full">
                                        <thead className="bg-gradient-to-r from-gray-50 to-white">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Exam</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Subject</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Marks</th>
                                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {pastExams.map((exam) => (
                                                <tr key={exam.exam_id} className="hover:bg-gray-50/50 transition">
                                                    <td className="px-6 py-4 font-medium text-gray-800">{exam.exam_name}</td>
                                                    <td className="px-6 py-4 text-gray-600">{exam.subject_name || 'All Subjects'}</td>
                                                    <td className="px-6 py-4 text-gray-600">{new Date(exam.exam_date).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 text-gray-600">{exam.max_marks || 100}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium border border-emerald-200">
                                                            Completed
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Exam Detail Modal */}
            <AnimatePresence>
                {selectedExam && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setSelectedExam(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-md">
                                    <Trophy className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">{selectedExam.exam_name}</h2>
                                    <p className="text-violet-600">{selectedExam.subject_name}</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-500 text-xs mb-1">Date & Time</p>
                                    <p className="text-gray-800 font-medium">
                                        {new Date(selectedExam.exam_date).toLocaleDateString('en-US', { 
                                            weekday: 'long', 
                                            year: 'numeric', 
                                            month: 'long', 
                                            day: 'numeric' 
                                        })}
                                    </p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-500 text-xs mb-1">Duration</p>
                                    <p className="text-gray-800 font-medium">{selectedExam.duration || '3 hours'}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-500 text-xs mb-1">Maximum Marks</p>
                                    <p className="text-gray-800 font-medium">{selectedExam.max_marks || 100}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-500 text-xs mb-1">Room</p>
                                    <p className="text-gray-800 font-medium">{selectedExam.room || 'TBA'}</p>
                                </div>
                            </div>
                            
                            {new Date(selectedExam.exam_date) >= new Date() && (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                                    <p className="text-amber-700 text-sm flex items-center gap-2">
                                        <Bell className="w-4 h-4" />
                                        {Math.ceil((new Date(selectedExam.exam_date) - new Date()) / (1000 * 60 * 60 * 24))} days until this exam. Stay prepared!
                                    </p>
                                </div>
                            )}
                            
                            <button
                                onClick={() => setSelectedExam(null)}
                                className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 font-medium transition"
                            >
                                Close
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default StudentExams;