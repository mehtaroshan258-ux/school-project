import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  BookOpen, Sparkles, TrendingUp, CheckCircle2, Clock, 
  Target, Award, ChevronRight, BookMarked, GraduationCap,
  BarChart3, PieChart, Calendar, Download, Filter
} from "lucide-react";
import toast from "react-hot-toast";

function StudentSyllabus() {
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [filterSubject, setFilterSubject] = useState("all");
  
  const student_id = localStorage.getItem("student_id") || "S1";
  const token = localStorage.getItem("token");
  const userName = localStorage.getItem("username") || "Student";

  useEffect(() => {
    const fetchSyllabus = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3001/api/student/syllabus-progress/${student_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSyllabus(res.data || []);
      } catch (err) {
        console.log(err);
        // Fallback dummy data for testing
        setSyllabus([
          { subject_id: 1, subject_name: "Mathematics", total_chapters: 12, total_topics: 48, completed_topics: 35, progress_percentage: 73 },
          { subject_id: 2, subject_name: "Physics", total_chapters: 10, total_topics: 35, completed_topics: 22, progress_percentage: 63 },
          { subject_id: 3, subject_name: "Chemistry", total_chapters: 8, total_topics: 30, completed_topics: 18, progress_percentage: 60 },
          { subject_id: 4, subject_name: "English", total_chapters: 6, total_topics: 24, completed_topics: 20, progress_percentage: 83 },
          { subject_id: 5, subject_name: "Computer Science", total_chapters: 9, total_topics: 36, completed_topics: 28, progress_percentage: 78 }
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSyllabus();
  }, [student_id]);

  const filteredSyllabus = syllabus.filter(s => {
    if (filterSubject === "all") return true;
    return s.subject_name === filterSubject;
  });

  const overallProgress = syllabus.length > 0 
    ? Math.round(syllabus.reduce((sum, s) => sum + (s.progress_percentage || 0), 0) / syllabus.length)
    : 0;

  const totalTopics = syllabus.reduce((sum, s) => sum + (s.total_topics || 0), 0);
  const completedTopics = syllabus.reduce((sum, s) => sum + (s.completed_topics || 0), 0);

  const stats = [
    { label: "Overall Progress", value: `${overallProgress}%`, icon: TrendingUp, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
    { label: "Total Topics", value: totalTopics, icon: BookMarked, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
    { label: "Completed", value: completedTopics, icon: CheckCircle2, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" },
    { label: "Remaining", value: totalTopics - completedTopics, icon: Clock, color: "from-purple-500 to-pink-600", bg: "bg-purple-50" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading syllabus...</p>
          <p className="text-gray-400 text-sm">Fetching your curriculum 📚</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  Syllabus Progress
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">Track your curriculum completion</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="bg-white px-4 py-2 rounded-xl border border-gray-200 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">{userName}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`${stat.bg} p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center shadow-sm`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Overall Progress Bar */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6"
        >
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            Overall Syllabus Completion
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600">Progress</span>
                <span className="text-sm font-semibold text-gray-800">{overallProgress}%</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> 
                Completed: {completedTopics} topics
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-500" /> 
                Remaining: {totalTopics - completedTopics} topics
              </span>
            </div>
          </div>
        </motion.div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filter Subject:</span>
            </div>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm font-medium text-gray-700 border-none outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="all">All Subjects</option>
              {syllabus.map(s => (
                <option key={s.subject_id} value={s.subject_name}>{s.subject_name}</option>
              ))}
            </select>
            <div className="ml-auto text-xs text-gray-400">
              {filteredSyllabus.length} subjects
            </div>
          </div>
        </div>

        {/* Subject Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          {filteredSyllabus.map((subject, i) => (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition cursor-pointer"
              onClick={() => setSelectedSubject(subject)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    i === 0 ? 'bg-blue-100' : 
                    i === 1 ? 'bg-emerald-100' : 
                    i === 2 ? 'bg-amber-100' : 
                    i === 3 ? 'bg-purple-100' : 'bg-cyan-100'
                  }`}>
                    <BookOpen className={`w-6 h-6 ${
                      i === 0 ? 'text-blue-600' : 
                      i === 1 ? 'text-emerald-600' : 
                      i === 2 ? 'text-amber-600' : 
                      i === 3 ? 'text-purple-600' : 'text-cyan-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{subject.subject_name}</h3>
                    <p className="text-xs text-gray-500">{subject.total_chapters} Chapters • {subject.total_topics} Topics</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Progress</span>
                  <span className="text-sm font-semibold text-gray-800">{subject.progress_percentage || 0}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      i === 0 ? 'bg-blue-500' : 
                      i === 1 ? 'bg-emerald-500' : 
                      i === 2 ? 'bg-amber-500' : 
                      i === 3 ? 'bg-purple-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${subject.progress_percentage || 0}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{subject.completed_topics || 0} completed</span>
                  <span>{(subject.total_topics || 0) - (subject.completed_topics || 0)} remaining</span>
                </div>
              </div>
              
              <div className="mt-4 flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span className="text-xs text-gray-600">
                    {subject.progress_percentage >= 80 ? 'On Track' : 
                     subject.progress_percentage >= 60 ? 'Good Pace' : 'Need Focus'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-500" />
            <span className="text-sm text-gray-600">
              {overallProgress >= 75 ? 'Excellent progress! Keep it up! 🎉' : 
               overallProgress >= 50 ? 'Good progress! Stay consistent! 💪' : 
               'Keep working hard! You can do it! 🌟'}
            </span>
          </div>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1">
            <Download size={14} />
            Download Report
          </button>
        </motion.div>

        {/* Subject Detail Modal */}
        {selectedSubject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedSubject(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{selectedSubject.subject_name}</h3>
                  <p className="text-sm text-gray-500">Detailed Progress</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-xl">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Total Chapters</p>
                      <p className="text-2xl font-bold text-gray-800">{selectedSubject.total_chapters}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Topics</p>
                      <p className="text-2xl font-bold text-gray-800">{selectedSubject.total_topics}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Completed</p>
                      <p className="text-2xl font-bold text-emerald-600">{selectedSubject.completed_topics}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Remaining</p>
                      <p className="text-2xl font-bold text-amber-600">
                        {(selectedSubject.total_topics || 0) - (selectedSubject.completed_topics || 0)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">Completion</span>
                    <span className="text-sm font-bold text-gray-800">{selectedSubject.progress_percentage}%</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full"
                      style={{ width: `${selectedSubject.progress_percentage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className={`p-3 rounded-xl ${
                  selectedSubject.progress_percentage >= 80 ? 'bg-emerald-50 border border-emerald-200' : 
                  selectedSubject.progress_percentage >= 60 ? 'bg-amber-50 border border-amber-200' : 
                  'bg-rose-50 border border-rose-200'
                }`}>
                  <p className={`text-sm ${
                    selectedSubject.progress_percentage >= 80 ? 'text-emerald-700' : 
                    selectedSubject.progress_percentage >= 60 ? 'text-amber-700' : 
                    'text-rose-700'
                  }`}>
                    {selectedSubject.progress_percentage >= 80 ? '🎉 Excellent! You\'re ahead of schedule!' : 
                     selectedSubject.progress_percentage >= 60 ? '👍 Good progress! Keep up the pace!' : 
                     '📚 Need to catch up. Focus on this subject!'}
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setSelectedSubject(null)}
                className="w-full mt-6 py-2.5 bg-gray-100 rounded-xl text-gray-700 font-medium hover:bg-gray-200 transition"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default StudentSyllabus;