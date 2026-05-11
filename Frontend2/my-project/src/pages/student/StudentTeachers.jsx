import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Users, Sparkles, Mail, Phone, MapPin, Award, 
  BookOpen, Calendar, MessageCircle, Star, GraduationCap,
  Search, Filter, ChevronRight, User, Clock
} from "lucide-react";
import toast from "react-hot-toast";

function StudentTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [filterSubject, setFilterSubject] = useState("all");
  
  const student_id = localStorage.getItem("student_id") || "S1";
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3001/api/student/my-teachers/${student_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setTeachers(res.data || []);
      } catch (err) {
        console.log(err);
        // Fallback dummy data
        setTeachers([
          { teacher_id: "T1", name: "Prof. Sharma", email: "sharma@school.com", phone: "9876543210", subject: "Mathematics", subject_name: "Mathematics", qualification: "M.Sc, B.Ed", photo: null },
          { teacher_id: "T2", name: "Prof. Singh", email: "singh@school.com", phone: "9876543211", subject: "Physics", subject_name: "Physics", qualification: "Ph.D", photo: null },
          { teacher_id: "T3", name: "Prof. Gupta", email: "gupta@school.com", phone: "9876543212", subject: "Chemistry", subject_name: "Chemistry", qualification: "M.Sc, M.Phil", photo: null },
          { teacher_id: "T4", name: "Prof. Mehta", email: "mehta@school.com", phone: "9876543213", subject: "English", subject_name: "English", qualification: "M.A, B.Ed", photo: null },
          { teacher_id: "T5", name: "Prof. Kumar", email: "kumar@school.com", phone: "9876543214", subject: "Computer Science", subject_name: "Computer Science", qualification: "M.Tech", photo: null }
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTeachers();
  }, [student_id]);

  const subjects = [...new Set(teachers.map(t => t.subject_name || t.subject))];
  
  const filteredTeachers = teachers.filter(t => {
    const matchesSearch = (t.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
                          (t.subject_name?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    const matchesFilter = filterSubject === "all" || t.subject_name === filterSubject || t.subject === filterSubject;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    { label: "Total Teachers", value: teachers.length, icon: Users, color: "from-blue-500 to-indigo-600" },
    { label: "Subjects", value: subjects.length, icon: BookOpen, color: "from-emerald-500 to-teal-600" },
    { label: "Avg Experience", value: "8+ years", icon: Award, color: "from-amber-500 to-orange-600" },
    { label: "Available Today", value: teachers.length, icon: Calendar, color: "from-purple-500 to-pink-600" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading teachers...</p>
          <p className="text-gray-400 text-sm">Fetching your educators 👨‍🏫</p>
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
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  My Teachers
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">Your educators and mentors</p>
              </div>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search teacher or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-white rounded-xl border border-gray-200 text-sm w-64 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Filter */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filter by Subject:</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilterSubject("all")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  filterSubject === "all" ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All
              </button>
              {subjects.map((subject, i) => (
                <button
                  key={i}
                  onClick={() => setFilterSubject(subject)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    filterSubject === subject ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
            <div className="ml-auto text-xs text-gray-400">
              {filteredTeachers.length} teachers
            </div>
          </div>
        </div>

        {/* Teacher Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTeachers.map((teacher, i) => (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-lg transition-all group cursor-pointer"
              onClick={() => setSelectedTeacher(teacher)}
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center text-2xl font-bold text-blue-600 shadow-sm group-hover:scale-105 transition">
                  {teacher.photo ? (
                    <img src={teacher.photo} alt={teacher.name} className="w-full h-full rounded-xl object-cover" />
                  ) : (
                    teacher.name?.charAt(0).toUpperCase() || "T"
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-lg">{teacher.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                      {teacher.subject_name || teacher.subject}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span>{teacher.email || "Email not available"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{teacher.phone || "Phone not available"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Award className="w-4 h-4 text-gray-400" />
                  <span>{teacher.qualification || "Qualified Educator"}</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                </div>
                <button className="text-blue-600 text-sm font-medium flex items-center gap-1 hover:text-blue-700">
                  View Profile <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredTeachers.length === 0 && (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No teachers found</p>
          </div>
        )}

        {/* Teacher Detail Modal */}
        {selectedTeacher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedTeacher(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center text-3xl font-bold text-blue-600">
                  {selectedTeacher.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{selectedTeacher.name}</h3>
                  <p className="text-blue-600 font-medium">{selectedTeacher.subject_name || selectedTeacher.subject}</p>
                </div>
              </div>
              
              <div className="space-y-3 bg-gray-50 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center gap-2"><Mail size={14} /> Email</span>
                  <span className="font-medium">{selectedTeacher.email || "N/A"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center gap-2"><Phone size={14} /> Phone</span>
                  <span className="font-medium">{selectedTeacher.phone || "N/A"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 flex items-center gap-2"><Award size={14} /> Qualification</span>
                  <span className="font-medium">{selectedTeacher.qualification || "N/A"}</span>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button className="flex-1 py-2.5 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition flex items-center justify-center gap-2">
                  <MessageCircle size={16} /> Message
                </button>
                <button
                  onClick={() => setSelectedTeacher(null)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default StudentTeachers;