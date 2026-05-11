import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FileText, Download, Printer, Search, Sparkles, Award, 
    TrendingUp, Users, ChevronDown, Trophy, Crown, Star,
    GraduationCap, Target, BookOpen, Calendar, Medal, CheckCircle2
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function TeacherReportCards() {
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedStudent, setSelectedStudent] = useState('');
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    
    const teacher_id = localStorage.getItem('teacher_id') || localStorage.getItem('user_id');
    const teacherName = localStorage.getItem('username') || 'Teacher';
    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await axios.get(`http://localhost:3001/api/teachers/classes/${teacher_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClasses(res.data || []);
        } catch (err) {
            toast.error('Failed to load classes');
        }
    };

    const fetchStudents = async (classId) => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:3001/api/students/class/${classId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(res.data || []);
        } catch (err) {
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const generateReport = async () => {
        if (!selectedStudent) {
            toast.error('Please select a student');
            return;
        }

        setGenerating(true);
        try {
            const res = await axios.get(`http://localhost:3001/api/student/detailed-results/${selectedStudent}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReportData(res.data);
            toast.success('Report generated successfully!');
        } catch (err) {
            toast.error('Failed to generate report');
        } finally {
            setGenerating(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const getGradeColor = (grade) => {
        if (grade === 'A+' || grade === 'A') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        if (grade?.includes('B')) return 'bg-blue-100 text-blue-700 border-blue-200';
        if (grade?.includes('C')) return 'bg-amber-100 text-amber-700 border-amber-200';
        if (grade === 'D') return 'bg-orange-100 text-orange-700 border-orange-200';
        return 'bg-rose-100 text-rose-700 border-rose-200';
    };

    const getResultBadge = (result) => {
        return result === 'Pass' 
            ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
            : 'bg-rose-100 text-rose-700 border-rose-200';
    };

    // Calculate stats
    const totalStudents = students.length;
    const reportsGenerated = reportData ? 1 : 0;
    const classCount = classes.length;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 p-6 lg:p-8">
            <div className="max-w-5xl mx-auto">
                {/* Premium Header */}
                <motion.div 
                    initial={{ y: -20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }} 
                    className="mb-8"
                >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                    <Trophy className="w-7 h-7 text-white" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                                    Report Cards
                                    <Crown className="w-6 h-6 text-amber-400" />
                                </h1>
                                <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-amber-400" />
                                    Generate and print student report cards
                                </p>
                            </div>
                        </div>
                        
                        {/* Quick Stats */}
                        <div className="flex items-center gap-3">
                            <div className="bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-100">
                                <p className="text-xs text-gray-500">Classes</p>
                                <p className="text-lg font-bold text-emerald-600">{classCount}</p>
                            </div>
                            <div className="bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-100">
                                <p className="text-xs text-gray-500">Students</p>
                                <p className="text-lg font-bold text-blue-600">{totalStudents}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Selection Card */}
                <motion.div 
                    initial={{ y: 20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-emerald-500/5 p-6 lg:p-8 mb-8"
                >
                    <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
                        <Search className="w-5 h-5 text-emerald-500" />
                        Select Student
                    </h2>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">Class</label>
                            <select 
                                value={selectedClass} 
                                onChange={(e) => { 
                                    setSelectedClass(e.target.value); 
                                    fetchStudents(e.target.value); 
                                    setSelectedStudent(''); 
                                    setReportData(null);
                                }} 
                                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none transition"
                            >
                                <option value="">Select a class</option>
                                {classes.map(c => (
                                    <option key={c.class_id} value={c.class_id}>{c.class_name}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">Student</label>
                            <select 
                                value={selectedStudent} 
                                onChange={(e) => {
                                    setSelectedStudent(e.target.value);
                                    setReportData(null);
                                }} 
                                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-emerald-200 outline-none transition disabled:opacity-50"
                                disabled={!selectedClass || loading}
                            >
                                <option value="">{loading ? 'Loading...' : 'Select a student'}</option>
                                {students.map(s => (
                                    <option key={s.student_id} value={s.student_id}>
                                        {s.name} ({s.student_id})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    
                    <button 
                        onClick={generateReport} 
                        disabled={!selectedStudent || generating} 
                        className="mt-6 w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {generating ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Generating Report...
                            </>
                        ) : (
                            <>
                                <FileText size={18} /> Generate Report Card
                            </>
                        )}
                    </button>
                </motion.div>

                {/* Report Card Display */}
                <AnimatePresence>
                    {reportData && (
                        <motion.div 
                            initial={{ opacity: 0, y: 30 }} 
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                        >
                            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-6 lg:p-8">
                                {/* Report Actions */}
                                <div className="flex items-center justify-between mb-6 print:hidden">
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <Award className="w-5 h-5 text-amber-400" />
                                        Student Report Card
                                    </h2>
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={handlePrint} 
                                            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition flex items-center gap-2 border border-blue-200"
                                        >
                                            <Printer size={16} /> Print
                                        </button>
                                        <button className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition flex items-center gap-2 border border-gray-200">
                                            <Download size={16} /> PDF
                                        </button>
                                    </div>
                                </div>

                                {/* Student Info */}
                                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-5 mb-6 border border-emerald-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                                            <GraduationCap className="w-8 h-8 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold text-gray-800">
                                                {reportData.student?.name || 'Student Name'}
                                            </h3>
                                            <div className="flex items-center gap-4 mt-1">
                                                <p className="text-gray-600 flex items-center gap-1">
                                                    <BookOpen size={14} />
                                                    Class: {reportData.student?.class_name}
                                                </p>
                                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                                <p className="text-gray-600 flex items-center gap-1">
                                                    <Target size={14} />
                                                    Roll No: {reportData.student?.student_id}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Marks Table */}
                                <div className="overflow-hidden rounded-xl border border-gray-100 mb-6">
                                    <table className="w-full">
                                        <thead className="bg-gradient-to-r from-gray-50 to-white">
                                            <tr>
                                                <th className="px-5 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
                                                <th className="px-5 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Marks Obtained</th>
                                                <th className="px-5 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Grade</th>
                                                <th className="px-5 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Result</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {reportData.subjects?.map((subject, i) => (
                                                <tr key={i} className="hover:bg-gray-50/50 transition">
                                                    <td className="px-5 py-4 font-medium text-gray-800">{subject.subject_name}</td>
                                                    <td className="px-5 py-4 text-center">
                                                        <span className="font-semibold text-gray-800">{subject.marks || 0}</span>
                                                    </td>
                                                    <td className="px-5 py-4 text-center">
                                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getGradeColor(subject.grade)}`}>
                                                            {subject.grade || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-center">
                                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getResultBadge(subject.result)}`}>
                                                            {subject.result === 'Pass' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                                            {subject.result || 'N/A'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Summary Cards */}
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Marks</p>
                                        <p className="text-2xl font-bold text-blue-700">{reportData.summary?.total_marks || 0}</p>
                                        <p className="text-xs text-gray-400 mt-1">out of {reportData.summary?.max_marks || 0}</p>
                                    </div>
                                    
                                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Percentage</p>
                                        <p className="text-2xl font-bold text-emerald-700">{reportData.summary?.percentage || 0}%</p>
                                        <div className="mt-2 h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${reportData.summary?.percentage || 0}%` }}></div>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Overall Grade</p>
                                        <p className="text-2xl font-bold text-purple-700">{reportData.summary?.overall_grade || 'N/A'}</p>
                                    </div>
                                    
                                    <div className={`rounded-xl p-4 border ${
                                        reportData.summary?.result === 'Pass' 
                                            ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100' 
                                            : 'bg-gradient-to-br from-rose-50 to-red-50 border-rose-100'
                                    }`}>
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Final Result</p>
                                        <p className={`text-2xl font-bold ${
                                            reportData.summary?.result === 'Pass' ? 'text-emerald-700' : 'text-rose-700'
                                        }`}>
                                            {reportData.summary?.result || 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                {/* Remarks Section */}
                                <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100">
                                    <p className="text-sm text-amber-700 flex items-center gap-2">
                                        <Medal size={16} className="text-amber-500" />
                                        {reportData.summary?.percentage >= 85 ? (
                                            <>Excellent performance! Keep up the outstanding work! 🌟</>
                                        ) : reportData.summary?.percentage >= 70 ? (
                                            <>Good performance! Continue working hard! 👍</>
                                        ) : reportData.summary?.percentage >= 50 ? (
                                            <>Satisfactory performance. Room for improvement. 📚</>
                                        ) : (
                                            <>Needs improvement. Focus on weak areas. 💪</>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Empty State */}
                {!reportData && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center"
                    >
                        <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-3xl flex items-center justify-center mx-auto mb-5">
                            <FileText className="w-12 h-12 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">No Report Generated</h3>
                        <p className="text-gray-500 max-w-md mx-auto">
                            Select a class and student from above, then click "Generate Report Card" to view the student's performance.
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}

// XCircle icon component
const XCircle = ({ size, className }) => (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
);

export default TeacherReportCards;