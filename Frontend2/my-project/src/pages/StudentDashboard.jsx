import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, Calendar, TrendingUp, Award, Clock, CheckCircle2, 
  FileText, CreditCard, Sparkles, Target, GraduationCap, Activity,
  Zap, Crown, Star, Coffee, Bell, ChevronRight, AlertCircle,
  Heart, ArrowRight, User, LogOut, Settings, Search, Trophy, Flame, Gem,
  Home, BookMarked, Users, PieChart, Briefcase, Globe, Moon, Sun
} from "lucide-react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";

// Custom Flask Icon
const FlaskIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 3h6M9 3v6M15 3v6M5 21h14l-4-10H9L5 21z" />
  </svg>
);

function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formStatus, setFormStatus] = useState(null);
  const [greeting, setGreeting] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const user_id = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  const userName = localStorage.getItem("username") || "Student";
  const userEmail = localStorage.getItem("useremail") || "student@learnify.com";
  const navigate = useNavigate();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  useEffect(() => {
    const socket = io("http://localhost:3001");
    socket.on("connect", () => console.log("✅ Student socket connected"));
    socket.on("new_notification", (data) => {
      if (data.user_id === user_id) {
        setNotifications(prev => [data, ...prev]);
        toast.success(data.message, { icon: "🔔" });
      }
    });
    return () => socket.disconnect();
  }, [user_id]);

 // StudentDashboard.jsx - Updated fetch function

useEffect(() => {
    const fetchData = async () => {
        if (!token) {
            toast.error("Please login again");
            navigate("/");
            return;
        }

        try {
            // Get student_id from localStorage or from user profile
            const student_id = localStorage.getItem('student_id');
            
            if (!student_id) {
                // If no student_id, get from form status first
                const formRes = await axios.get(`http://localhost:3001/api/students/form/status/${user_id}`, { 
                    headers: { Authorization: `Bearer ${token}` } 
                });
                setFormStatus(formRes.data.status);
                
                if (formRes.data.status !== "approved") {
                    setLoading(false);
                    return;
                }
            }

            // 🆕 Fetch COMPLETE dashboard data from new API
            if (student_id) {
                const dashRes = await axios.get(
                    `http://localhost:3001/api/student/complete-dashboard/${student_id}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                
                // Transform API data to match existing structure
                const apiData = dashRes.data;
                
                setData({
                    attendance: apiData.attendance_percentage || 92,
                    homework: [], // Will be populated from assignments API
                    fees: apiData.fee_due || 0,
                    student: apiData.student,
                    today_attendance: apiData.today_attendance,
                    pending_assignments: apiData.pending_assignments,
                    upcoming_exams: apiData.upcoming_exams || []
                });
            }

            // Fetch notifications
            const notifRes = await axios.get(
                `http://localhost:3001/api/users/notifications/${user_id}`, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(notifRes.data || []);
            
        } catch (err) {
            console.log(err);
            if (err.response?.status === 401) {
                toast.error("Session expired. Please login again.");
                localStorage.clear();
                navigate("/");
            }
        } finally {
            setLoading(false);
        }
    };
    
    fetchData();
}, [user_id, token, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
          <p className="text-gray-400 text-sm">Preparing your learning space ✨</p>
        </div>
      </div>
    );
  }

  if (formStatus === "not_filled") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md border border-gray-100"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Complete Your Profile</h2>
          <p className="text-gray-500 mb-6">Fill your details to access the student portal</p>
          <button 
            onClick={() => navigate("/student-form")}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3.5 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            Fill Form <ArrowRight size={18} />
          </button>
        </motion.div>
      </div>
    );
  }

  if (formStatus === "pending") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md border border-gray-100"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Approval Pending</h2>
          <p className="text-gray-500 mb-4">Your profile is under review</p>
          <div className="bg-amber-50 p-4 rounded-xl">
            <p className="text-sm text-amber-700">You'll be notified once approved</p>
          </div>
          <div className="mt-4 flex justify-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (formStatus === "rejected") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md border border-gray-100"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-rose-100 to-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-rose-600" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Request Rejected</h2>
          <p className="text-gray-500">Please contact administration for assistance.</p>
        </motion.div>
      </div>
    );
  }

 // Replace the dummy stats array with dynamic values
const stats = [
    { 
        label: "Attendance", 
        value: `${data?.attendance || 92}%`, 
        icon: CheckCircle2, 
        color: "from-emerald-500 to-teal-600", 
        bg: "bg-emerald-50", 
        trend: data?.today_attendance === 'Present' ? 'Present Today' : 'Not Marked',
        progress: data?.attendance || 92
    },
    { 
        label: "Assignments", 
        value: data?.pending_assignments || 0, 
        icon: FileText, 
        color: "from-blue-500 to-indigo-600", 
        bg: "bg-blue-50", 
        trend: `${data?.pending_assignments || 0} pending`,
        progress: 100 - ((data?.pending_assignments || 0) * 10)
    },
    { 
        label: "Fees Due", 
        value: `₹${data?.fees || 0}`, 
        icon: CreditCard, 
        color: "from-amber-500 to-orange-600", 
        bg: "bg-amber-50", 
        trend: data?.fees > 0 ? 'Payment Required' : 'All Clear ✓',
        progress: data?.fees > 0 ? 45 : 100
    },
    { 
        label: "Class", 
        value: data?.student?.class_name || 'N/A', 
        icon: Trophy, 
        color: "from-sky-500 to-cyan-600", 
        bg: "bg-sky-50", 
        trend: `Roll: ${data?.student?.student_id || ''}`,
        progress: 85
    }
];

  const subjects = [
    { name: "Mathematics", progress: 85, color: "#3b82f6", teacher: "Prof. Sharma", grade: "A" },
    { name: "Physics", progress: 72, color: "#10b981", teacher: "Prof. Singh", grade: "B+" },
    { name: "Chemistry", progress: 68, color: "#f59e0b", teacher: "Prof. Gupta", grade: "B" },
    { name: "English", progress: 90, color: "#06b6d4", teacher: "Prof. Mehta", grade: "A+" },
    { name: "Computer Science", progress: 78, color: "#6366f1", teacher: "Prof. Kumar", grade: "A-" }
  ];

  const upcomingEvents = [
    { title: "Math Test", date: "Tomorrow, 10:30 AM", type: "exam", color: "blue", icon: Target },
    { title: "Physics Lab", date: "Wed, 2:00 PM", type: "lab", color: "emerald", icon: FlaskIcon },
    { title: "Assignment Due", date: "Fri, 11:59 PM", type: "assignment", color: "amber", icon: FileText }
  ];

  const recentActivities = [
    { title: "Submitted Math assignment", time: "2 hours ago", type: "success" },
    { title: "Attended Physics class", time: "5 hours ago", type: "info" },
    { title: "Completed Chemistry quiz", time: "Yesterday", type: "success" }
  ];

  const quickLinks = [
  { icon: BookOpen, label: "My Classes", to: "/student/classes", color: "blue" },
  { icon: FileText, label: "Assignments", to: "/student/assignments", color: "emerald" },
  { icon: Calendar, label: "Timetable", to: "/student/timetable", color: "amber" },
  { icon: User, label: "Profile", to: "/student/profile", color: "sky" },
  // 🆕 New links
  { icon: CreditCard, label: "Fees", to: "/student/fees", color: "rose" },
  { icon: Bell, label: "Notices", to: "/student/notifications", color: "purple" },
  { icon: Users, label: "Teachers", to: "/student/teachers", color: "indigo" },
  { icon: BookMarked, label: "Syllabus", to: "/student/syllabus", color: "teal" },
];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/90 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-30 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">Learnify</h1>
                  <p className="text-[10px] text-blue-500 font-medium uppercase tracking-wider">Student Portal</p>
                </div>
              </div>
              
              <div className="hidden md:flex items-center gap-2 pl-6 border-l border-gray-200">
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="text-sm text-gray-600">{greeting}, <span className="font-semibold">{userName}</span>!</span>
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden lg:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm w-56 focus:ring-2 focus:ring-blue-200 outline-none transition"
                />
              </div>

              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2.5 hover:bg-gray-100 rounded-xl transition relative"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                  {notifications.filter(n => !n.is_read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                    >
                      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-semibold text-gray-800">Notifications</h3>
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                          {notifications.filter(n => !n.is_read).length} new
                        </span>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-center py-8 text-gray-400">All caught up! 🎉</p>
                        ) : (
                          notifications.slice(0, 5).map((n) => (
                            <div key={n.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition ${!n.is_read ? 'bg-blue-50/30' : ''}`}>
                              <p className="text-sm text-gray-800">{n.message}</p>
                              <p className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <button 
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-3 pl-3 border-l border-gray-200"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center text-white font-semibold shadow-md">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                </button>

                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                    >
                      <div className="p-4 border-b border-gray-100">
                        <p className="font-semibold text-gray-800">{userName}</p>
                        <p className="text-xs text-gray-500">{userEmail}</p>
                      </div>
                      <div className="p-2">
                        <button onClick={() => { setShowProfileMenu(false); navigate("/student/profile"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-blue-50 text-gray-700 transition">
                          <User size={16} /><span className="text-sm">My Profile</span>
                        </button>
                        <button onClick={() => { setShowProfileMenu(false); navigate("/student/settings"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-blue-50 text-gray-700 transition">
                          <Settings size={16} /><span className="text-sm">Settings</span>
                        </button>
                        <hr className="my-2 border-gray-100" />
                        <button onClick={() => { localStorage.clear(); navigate("/"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 text-rose-600 transition">
                          <LogOut size={16} /><span className="text-sm">Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Hero Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 p-6 rounded-2xl flex justify-between items-center shadow-lg mb-6 text-white overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Crown className="w-7 h-7 text-yellow-300" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-1">Keep up the great work! 🌟</h2>
              <p className="text-blue-100 text-sm">You're in the top 15% of your class</p>
            </div>
          </div>
          
          <div className="relative z-10 hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-300 fill-orange-300" />
              <div><p className="text-xs text-blue-100">Learning Streak</p><p className="text-lg font-bold">7 days</p></div>
            </div>
            <div className="w-px h-8 bg-white/20"></div>
            <div className="flex items-center gap-2">
              <Gem className="w-5 h-5 text-cyan-200" />
              <div><p className="text-xs text-blue-100">XP Earned</p><p className="text-lg font-bold">2,450</p></div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-500">{stat.trend}</span>
                </div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${stat.color} rounded-full`} style={{ width: `${i === 0 ? 92 : i === 1 ? 65 : i === 2 ? 45 : 85}%` }}></div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Subject Progress & Upcoming */}
        <div className="grid lg:grid-cols-3 gap-5">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                </div>
                Subject Progress
              </h3>
              <button className="text-sm text-blue-600 font-medium hover:text-blue-700">View All →</button>
            </div>
            
            <div className="space-y-4">
              {subjects.map((subject, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: subject.color }} />
                      <span className="text-sm font-medium text-gray-700">{subject.name}</span>
                      <span className="text-xs text-gray-400">({subject.grade})</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{subject.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${subject.progress}%`, backgroundColor: subject.color }} />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">{subject.teacher}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-amber-600" />
              </div>
              Upcoming
            </h3>
            
            <div className="space-y-3">
              {upcomingEvents.map((event, i) => {
                const Icon = event.icon;
                return (
                  <div key={i} className={`p-3 bg-${event.color}-50 rounded-xl border border-${event.color}-100 hover:shadow-md transition cursor-pointer`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 bg-${event.color}-100 rounded-lg flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 text-${event.color}-600`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 text-sm">{event.title}</p>
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Clock className="w-3 h-3" />{event.date}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-4 p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
              <p className="text-sm text-blue-700 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                Next milestone: Complete 5 assignments!
              </p>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions & Recent Activities */}
        <div className="grid lg:grid-cols-3 gap-5 mt-5">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-gray-50 to-slate-50 p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <Zap className="w-4 h-4 text-blue-600" />
              </div>
              Quick Actions
            </h3>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {quickLinks.map((item, i) => {
                const Icon = item.icon;
                return (
                  <button key={i} onClick={() => navigate(item.to)} className={`p-3 bg-white rounded-xl border border-gray-100 hover:shadow-md transition group`}>
                    <Icon className={`w-5 h-5 text-${item.color}-600 mb-1 mx-auto`} />
                    <span className="text-xs font-medium text-gray-700">{item.label}</span>
                  </button>
                );
              })}
            </div>
            
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Activities</h4>
              {recentActivities.map((activity, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-white/60 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${activity.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                  <span className="text-xs text-gray-700 flex-1">{activity.title}</span>
                  <span className="text-[10px] text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                <Activity className="w-4 h-4 text-emerald-600" />
              </div>
              Learning Insights
            </h3>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-800">14.5</p>
                <p className="text-xs text-gray-500">Hours This Week</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-800">85%</p>
                <p className="text-xs text-gray-500">Completion Rate</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-800">4</p>
                <p className="text-xs text-gray-500">Courses Active</p>
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
              <p className="text-sm text-gray-700 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                You're on track to complete all assignments this semester!
              </p>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-5 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="text-xs text-gray-500">"Education is the passport to the future"</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Globe className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-400">© 2025 Learnify • Student Portal</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default StudentDashboard;