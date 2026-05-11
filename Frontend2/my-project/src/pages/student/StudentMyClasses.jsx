import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  BookOpen, Users, GraduationCap, Clock, Sparkles, School, 
  Calendar, MapPin, ChevronRight, Target, Award, TrendingUp,
  UserCheck, Globe, Star
} from "lucide-react";
import toast from "react-hot-toast";

function StudentMyClasses() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState(null);
  const user_id = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");

  useEffect(() => {
  const fetchClasses = async () => {
    try {
      setLoading(true);
      const student_id = localStorage.getItem('student_id') || 'S1';
      const token = localStorage.getItem('token');
      
      const res = await axios.get(
        `http://localhost:3001/api/student/my-classes/${student_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setClasses(res.data);
    } catch (err) {
      toast.error("Failed to load classes");
    } finally {
      setLoading(false);
    }
  };
  
  fetchClasses();
}, []);

  // Calculate total stats
  const totalClasses = classes.length;
  const totalStudents = classes.reduce((sum, c) => sum + (c.student_count || 0), 0);
  const totalSubjects = classes.reduce((sum, c) => sum + (c.subject_count || 0), 0);

  const stats = [
    { label: "Total Classes", value: totalClasses, icon: School, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
    { label: "Total Students", value: totalStudents, icon: Users, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
    { label: "Total Subjects", value: totalSubjects, icon: BookOpen, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading your classes...</p>
          <p className="text-gray-400 text-sm">Fetching enrolled courses ✨</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                <School className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  My Classes
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">Your enrolled classes and subjects</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-sm">
              <Globe className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-gray-600">Academic Year 2025-26</span>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`${stat.bg} p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-md`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Classes Grid */}
        {classes.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Classes Enrolled</h3>
            <p className="text-gray-500">You haven't been enrolled in any classes yet.</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {classes.map((cls, i) => (
              <motion.div 
                key={cls.class_id || i} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer"
                onClick={() => setSelectedClass(cls)}
              >
                <div className="p-5">
                  {/* Class Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition">
                        <GraduationCap className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 text-lg group-hover:text-blue-600 transition">
                          {cls.class_name}
                        </h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          Room {cls.room || "TBD"}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-blue-50/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Users className="w-4 h-4 text-blue-500" />
                        <span className="text-xs text-gray-500">Students</span>
                      </div>
                      <p className="text-xl font-semibold text-gray-800">{cls.student_count || 0}</p>
                    </div>
                    <div className="bg-emerald-50/50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <BookOpen className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs text-gray-500">Subjects</span>
                      </div>
                      <p className="text-xl font-semibold text-gray-800">{cls.subject_count || 0}</p>
                    </div>
                  </div>

                  {/* Teacher Info */}
                  {cls.teacher_name && (
                    <div className="flex items-center gap-2 mb-3 p-2 bg-gray-50 rounded-lg">
                      <UserCheck className="w-4 h-4 text-blue-500" />
                      <span className="text-xs text-gray-600">{cls.teacher_name}</span>
                    </div>
                  )}

                  {/* Schedule */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{cls.schedule || "Mon-Fri"}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{cls.time || "09:00 - 15:00"}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Class Details Modal */}
        {selectedClass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedClass(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-24 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-t-2xl">
                <div className="absolute -bottom-8 left-6 w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-lg">
                  <GraduationCap className="w-8 h-8 text-blue-600" />
                </div>
                <button 
                  onClick={() => setSelectedClass(null)}
                  className="absolute top-4 right-4 p-1.5 bg-white/20 rounded-lg text-white hover:bg-white/30 transition"
                >
                  ✕
                </button>
              </div>
              
              <div className="p-6 pt-10">
                <h3 className="text-xl font-bold text-gray-800">{selectedClass.class_name}</h3>
                <p className="text-sm text-gray-500 mt-1">Class ID: {selectedClass.class_id}</p>
                
                <div className="grid grid-cols-2 gap-3 mt-6">
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <Users className="w-5 h-5 text-blue-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-800">{selectedClass.student_count || 0}</p>
                    <p className="text-xs text-gray-500">Students</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <BookOpen className="w-5 h-5 text-emerald-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-800">{selectedClass.subject_count || 0}</p>
                    <p className="text-xs text-gray-500">Subjects</p>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  {selectedClass.teacher_name && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <UserCheck className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-gray-700">Teacher: {selectedClass.teacher_name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-700">Schedule: {selectedClass.schedule || "Mon-Fri"}</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-700">Room: {selectedClass.room || "TBD"}</span>
                  </div>
                </div>
                
                <button className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition">
                  View Full Timetable
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Quick Insights */}
        {classes.length > 0 && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-100"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Class Insights</h4>
                  <p className="text-sm text-gray-600">
                    You're enrolled in {totalClasses} class{totalClasses !== 1 ? 'es' : ''} with {totalSubjects} subjects
                  </p>
                </div>
              </div>
              <Award className="w-8 h-8 text-amber-500" />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default StudentMyClasses;