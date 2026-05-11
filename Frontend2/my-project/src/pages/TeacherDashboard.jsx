import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { motion } from "framer-motion";
import { 
  Users, BookOpen, Calendar as CalendarIcon, Bell, Clock, CheckCircle2, TrendingUp,
  Search, GraduationCap, Target, ChevronRight, UserCheck, FileText, AlertCircle,
  LogOut, Settings, Sparkles, Coffee, Award, Star, Heart, MessageCircle, Video,
  Mic, Activity, Zap, Crown, User, Shield, Home, LayoutDashboard, Layers
} from "lucide-react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useTeacher } from "../context/TeacherContext"; // 🆕 Import TeacherContext

function TeacherDashboard() {
  // 🆕 Use TeacherContext
  const { 
    teacher, 
    dashboardData, 
    loading: contextLoading, 
    fetchDashboard,
    classes,
    fetchClasses
  } = useTeacher();
  
  const [data, setData] = useState([]);
  const [formStatus, setFormStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalClasses: 0,
    totalStudents: 0,
    assignments: 0,
    attendance: 0
  });
  const [teacherName, setTeacherName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [greeting, setGreeting] = useState("");
  
  const [showProfile, setShowProfile] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  
  const [notifications, setNotifications] = useState([]);
  const [user, setUser] = useState(null);

  const user_id = localStorage.getItem("user_id");
  const teacher_id = localStorage.getItem("teacher_id") || user_id; // 🆕 Get teacher_id
  const token = localStorage.getItem("token");
  const userData = JSON.parse(localStorage.getItem("user") || "{}");

  const navigate = useNavigate();

  const audioRef = useRef(null);
  
  useEffect(() => {
    audioRef.current = new Audio("/mixkit-positive-notification-951.wav");
    audioRef.current.preload = "auto";
    audioRef.current.volume = 0.5;
  }, []);

  const playSound = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(err => console.log("Audio blocked"));
  };

  useEffect(() => {
    const socket = io("http://localhost:3001");
    
    socket.on("connect", () => {
      console.log("✅ Teacher socket connected");
    });
    
    socket.on("new_notification", (data) => {
      console.log("🔔 New notification:", data);
      setNotifications(prev => [data, ...prev]);
      playSound();
      toast.success(data?.message || "New notification!");
    });
    
    socket.on("profile_updated", (data) => {
      console.log("📝 Profile update:", data);
      playSound();
      toast.success(data?.message || "Profile updated!");
    });
    
    return () => socket.disconnect();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3001/api/teacher/notifications/${teacher_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications(res.data || []);
    } catch (err) {
      console.log("Notifications fetch error:", err);
      setNotifications([]);
    }
  };

  const markRead = async (id) => {
    try {
      await axios.put(
        `http://localhost:3001/api/users/notifications/read/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications();
      toast.success("Marked as read");
    } catch (err) {
      console.log("Mark read error:", err);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3001/api/users/${user_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(res.data);
    } catch (err) {
      console.log("User fetch error:", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
    toast.success("Logged out successfully");
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const formRes = await axios.get(
          `http://localhost:3001/api/teachers/form/${user_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (
          !formRes.data ||
          formRes.data === null ||
          formRes.data === undefined ||
          !formRes.data.name ||
          !formRes.data.subject ||
          formRes.data.status === null
        ) {
          setFormStatus("not_filled");
          navigate("/teacher-form");
        } else {
          setFormStatus(formRes.data.status);
          setTeacherName(formRes.data.name || userData?.username || "Teacher");
        }
      } catch {
        setFormStatus("not_filled");
        navigate("/teacher-form");
      }

      // 🆕 Fetch data from new APIs
      try {
        // Fetch complete dashboard data
        const dashRes = await axios.get(
          `http://localhost:3001/api/teacher/complete-dashboard/${teacher_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        const dashData = dashRes.data;
        
        // Update summary with real data
        setSummary({
          totalClasses: dashData.teacher?.total_classes || 0,
          totalStudents: dashData.teacher?.total_students || 0,
          assignments: dashData.pending_grading || 0,
          attendance: dashData.attendance_overview?.[0]?.avg_attendance || 85
        });
        
        // Set teacher name
        setTeacherName(dashData.teacher?.name || userData?.username || "Teacher");
        
        // Set today's classes
        if (dashData.today_classes) {
          setData(dashData.today_classes.map(c => ({
            class_name: c.class_name,
            subject_name: c.subject_name,
            time_slot: c.time_slot
          })));
        }
        
      } catch (err) {
        console.log("New API error, falling back to old:", err);
        
        // Fallback to old APIs
        try {
          const res = await axios.get(
            `http://localhost:3001/api/teachers/dashboard/${user_id}`
          );
          setData(res.data);
        } catch (e) {
          console.log(e);
        }

        try {
          const summaryRes = await axios.get(
            `http://localhost:3001/api/teachers/summary/${user_id}`
          );
          setSummary({
            totalClasses: summaryRes.data.totalClasses || 0,
            totalStudents: summaryRes.data.totalStudents || 0,
            assignments: summaryRes.data.assignments || 0,
            attendance: summaryRes.data.attendance || 0
          });
        } catch (e) {
          console.log("Summary not available");
        }
      }

      setLoading(false);
    };

    fetchAll();
    fetchUser();
    fetchNotifications();
    fetchClasses(); // 🆕 Fetch classes from context
  }, []);

  const [date, setDate] = useState(new Date());

  // 🆕 Dynamic chart data based on real attendance
  const chartData = dashboardData?.attendance_overview?.map(item => ({
    name: item.class_name?.substring(0, 3) || "Class",
    attendance: item.avg_attendance || 0
  })) || [
    { name: "Mon", attendance: 80 },
    { name: "Tue", attendance: 85 },
    { name: "Wed", attendance: 78 },
    { name: "Thu", attendance: 90 },
    { name: "Fri", attendance: 88 }
  ];

  // 🆕 Dynamic class distribution
  const classDistribution = classes?.map((cls, i) => ({
    name: `Class ${cls.class_name}`,
    value: cls.student_count || 0,
    color: ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"][i % 6]
  })) || [
    { name: "Class 9", value: 25, color: "#10b981" },
    { name: "Class 10", value: 30, color: "#3b82f6" },
    { name: "Class 11", value: 20, color: "#f59e0b" },
    { name: "Class 12", value: 25, color: "#8b5cf6" }
  ];

  // 🆕 Today's classes from real data
  const upcomingClasses = dashboardData?.today_classes?.map(cls => ({
    subject: cls.subject_name,
    class: cls.class_name,
    time: cls.time_slot,
    room: "Room TBD"
  })) || [
    { subject: "Mathematics", class: "Class 9", time: "09:30 AM", room: "Room 101" },
    { subject: "Physics", class: "Class 11", time: "11:00 AM", room: "Lab 3" },
    { subject: "Chemistry", class: "Class 12", time: "01:30 PM", room: "Lab 2" }
  ];

  const recentActivities = [
    { icon: FileText, title: "Assignment graded", desc: "Math - Class 9", time: "10 min ago", color: "text-blue-500", bg: "bg-blue-50" },
    { icon: UserCheck, title: "Attendance taken", desc: "Physics - Class 11", time: "1 hour ago", color: "text-emerald-500", bg: "bg-emerald-50" },
    { icon: MessageCircle, title: "Parent message", desc: "Riya's parent", time: "3 hours ago", color: "text-purple-500", bg: "bg-purple-50" }
  ];

  const totalClasses = classes?.length || data.length;
  const totalSubjects = [...new Set(classes?.map(c => c.subject_count) || [])].length || 3;
  const unreadCount = notifications.filter(n => n.is_read === 0 || n.is_new === 1).length;

  // Use context loading or local loading
  if (loading || contextLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin shadow-lg"></div>
          <p className="text-gray-600 font-medium text-lg">Loading your dashboard...</p>
          <p className="text-gray-400 text-sm">Preparing your teaching studio ✨</p>
        </div>
      </div>
    );
  }

  if (formStatus === "not_filled") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/20 flex justify-center items-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-md border border-gray-100"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <FileText className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Complete Your Profile</h2>
          <p className="text-gray-500 mb-6">Please fill your details to access the teacher dashboard</p>
          <button
            onClick={() => navigate("/teacher-form")}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Fill Form
          </button>
        </motion.div>
      </div>
    );
  }

  if (formStatus === "pending") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/20 flex justify-center items-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-md border border-gray-100"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Clock className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Approval Pending</h2>
          <p className="text-gray-500 mb-4">Your account is under review</p>
          <div className="bg-amber-50 p-4 rounded-xl mb-4">
            <p className="text-sm text-amber-700">The principal will review your application shortly</p>
          </div>
          <div className="flex justify-center">
            <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (formStatus === "rejected") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/20 flex justify-center items-center p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-md border border-gray-100"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-rose-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <AlertCircle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Request Rejected</h2>
          <p className="text-gray-500 mb-4">Your application was not approved</p>
          <div className="bg-rose-50 p-4 rounded-xl">
            <p className="text-sm text-rose-700">Please contact administration for more information</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-amber-50/20">
      {/* Premium Navbar - Same as before */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/90 backdrop-blur-xl border-b border-gray-100 px-6 lg:px-8 py-4 sticky top-0 z-30 shadow-sm"
      >
        {/* ... Navbar content same as original ... */}
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Learnify</span>
                <span className="text-[10px] text-emerald-600 font-medium ml-2 bg-emerald-50 px-2 py-0.5 rounded-full">TEACHER</span>
              </div>
            </div>
            <span className="text-gray-300 text-2xl font-thin">|</span>
            <div>
              <p className="text-sm text-gray-500">{greeting}</p>
              <p className="text-sm font-semibold text-gray-800">{teacherName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-emerald-200 focus:border-transparent w-56 transition"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative" ref={notifRef}>
                <button 
                  onClick={() => setShowNotif(!showNotif)} 
                  className="p-2.5 hover:bg-gray-100 rounded-xl transition relative"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotif && (
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl p-4 shadow-xl z-50 border border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <Bell size={16} className="text-emerald-500" />
                      Notifications
                    </h3>
                    <ul className="space-y-2 max-h-72 overflow-y-auto">
                      {notifications.length === 0 && (
                        <li className="text-gray-400 text-center py-8">All caught up! 🎉</li>
                      )}
                      {notifications.slice(0, 5).map((n) => (
                        <li key={n.id} className={`p-3 rounded-xl border transition-all ${n.is_read ? "bg-gray-50 border-gray-100" : "bg-emerald-50/50 border-emerald-200 shadow-sm"}`}>
                          <p className="text-sm text-gray-700">{n.message}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-[10px] text-gray-400">{new Date(n.created_at).toLocaleString()}</p>
                            {(n.is_read === 0 || n.is_new === 1) && (
                              <button onClick={() => markRead(n.id)} className="text-[10px] text-emerald-600 font-medium hover:underline">
                                Mark read
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                    {notifications.length > 5 && (
                      <button className="w-full mt-2 text-xs text-emerald-600 font-medium hover:underline">
                        View all notifications
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button className="p-2.5 hover:bg-gray-100 rounded-xl transition">
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
              
              <div className="relative" ref={profileRef}>
                <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
                  <img
                    src={user?.photo ? `http://localhost:3001/uploads/${user.photo}?t=${Date.now()}` : `https://ui-avatars.com/api/?name=${teacherName}&background=10b981&color=fff&bold=true`}
                    className="w-9 h-9 rounded-full border-2 border-white shadow-md cursor-pointer object-cover ring-2 ring-emerald-100"
                    alt="Profile"
                    onClick={() => setShowProfile(!showProfile)}
                  />
                </div>

                {showProfile && (
                  <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl p-5 z-50 border border-gray-100">
                    <div className="flex flex-col items-center">
                      <img
                        src={user?.photo ? `http://localhost:3001/uploads/${user.photo}?t=${Date.now()}` : `https://ui-avatars.com/api/?name=${teacherName}&background=10b981&color=fff&bold=true&size=100`}
                        className="w-20 h-20 rounded-full border-3 border-emerald-100 shadow-md mb-3 object-cover"
                        alt="Profile"
                      />
                      <h3 className="font-semibold text-gray-800 text-lg">{user?.username || teacherName}</h3>
                      <p className="text-sm text-gray-500">{user?.useremail || "teacher@learnify.com"}</p>
                      <div className="mt-2 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full flex items-center gap-1">
                        <Shield size={10} />
                        Verified Teacher
                      </div>
                    </div>

                    <div className="mt-5 space-y-2">
                      <button
                        onClick={() => {
                          setShowProfile(false);
                          navigate("/teacher-profile");
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-sm font-medium transition"
                      >
                        <User size={16} />
                        View Profile
                      </button>
                      <button
                        onClick={() => {
                          setShowProfile(false);
                          setTimeout(() => {
                            handleLogout();
                          }, 100);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-sm font-medium transition"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Hero Card - 🆕 Dynamic data */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 rounded-2xl flex justify-between items-center shadow-xl mb-6 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Crown className="w-7 h-7 text-yellow-300" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-1">
                Student progress is <span className="text-2xl font-bold">{summary.attendance}%</span>
              </h2>
              <p className="text-emerald-100 text-sm">
                Track and improve performance easily
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 relative z-10">
            <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
            <span className="text-sm font-medium">Teaching Excellence</span>
          </div>
        </motion.div>

        {/* Stats Cards - 🆕 Dynamic data */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
          {[
            { icon: BookOpen, label: "Total Classes", value: totalClasses, color: "from-blue-500 to-blue-600", bg: "bg-blue-50", iconColor: "text-blue-600" },
            { icon: Target, label: "Subjects", value: totalSubjects, color: "from-purple-500 to-purple-600", bg: "bg-purple-50", iconColor: "text-purple-600" },
            { icon: Users, label: "Students", value: summary.totalStudents, color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-50", iconColor: "text-emerald-600" },
            { icon: CheckCircle2, label: "Attendance", value: `${summary.attendance}%`, color: "from-amber-500 to-orange-600", bg: "bg-amber-50", iconColor: "text-amber-600" }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 + (i * 0.05) }}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                <h2 className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</h2>
              </motion.div>
            );
          })}
        </div>

        {/* Chart & Calendar - 🆕 Dynamic chart data */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                </div>
                Class Attendance Overview
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: 'none', 
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }}
                />
                <Bar dataKey="attendance" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                <CalendarIcon className="w-4 h-4 text-amber-600" />
              </div>
              Schedule
            </h3>
            <Calendar 
              value={date}
              onChange={setDate}
              className="border-none w-full text-sm"
              tileClassName="rounded-lg hover:bg-amber-50 transition"
            />
          </motion.div>
        </div>

        {/* Notifications & Class Distribution - 🆕 Dynamic pie chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center">
                <Bell className="w-4 h-4 text-rose-600" />
              </div>
              Recent Notifications
            </h3>
            <div className="space-y-1">
              {notifications.slice(0, 3).length === 0 ? (
                <p className="text-gray-400 text-center py-4">No notifications yet</p>
              ) : (
                notifications.slice(0, 3).map((n, i) => (
                  <div key={i} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${(n.is_read === 0 || n.is_new === 1) ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
                      <span className="text-sm text-gray-700">{n.message}</span>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(n.created_at).toLocaleTimeString()}</span>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                <Target className="w-4 h-4 text-purple-600" />
              </div>
              Class Distribution
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={classDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {classDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {classDistribution.slice(0, 4).map((cls, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cls.color }}></div>
                  <span className="text-xs text-gray-600">{cls.name}: {cls.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Assigned Classes - 🆕 Dynamic from context */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mt-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                <Layers className="w-4 h-4 text-emerald-600" />
              </div>
              My Assigned Classes
            </h3>
            <button 
              onClick={() => navigate("/teacher/my-classes")}
              className="text-sm text-emerald-600 font-medium hover:text-emerald-700"
            >
              View All →
            </button>
          </div>

          {classes?.length === 0 && data.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No classes assigned yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(classes?.length > 0 ? classes : data).slice(0, 6).map((c, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center group-hover:bg-emerald-200 transition">
                      <BookOpen className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">Class {c.class_name}</p>
                      <p className="text-xs text-emerald-600">{c.subject_name || "Multiple Subjects"}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Upcoming Classes & Quick Actions - 🆕 Dynamic today's classes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                <Video className="w-4 h-4 text-blue-600" />
              </div>
              Today's Classes
            </h3>
            <div className="space-y-3">
              {upcomingClasses.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No classes scheduled today</p>
              ) : (
                upcomingClasses.map((cls, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{cls.subject}</p>
                        <p className="text-xs text-gray-500">{cls.class} • {cls.room}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-emerald-600">{cls.time}</p>
                      <button className="text-xs text-blue-600 hover:underline mt-1">Join</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-emerald-600" />
              </div>
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Video, label: "Start Class", desc: "Begin online session", color: "blue", path: "/teacher/my-classes" },
                { icon: FileText, label: "Assignment", desc: "Create new task", color: "emerald", path: "/teacher/my-assignments" },
                { icon: Mic, label: "Attendance", desc: "Mark attendance", color: "amber", path: "/teacher/my-attendance" },
                { icon: MessageCircle, label: "Message", desc: "Contact parents", color: "purple", path: "/teacher/notifications" }
              ].map((action, i) => {
                const Icon = action.icon;
                return (
                  <button 
                    key={i} 
                    onClick={() => navigate(action.path)}
                    className={`p-4 bg-gradient-to-br from-${action.color}-50 to-${action.color}-100/50 rounded-xl border border-${action.color}-100 hover:shadow-md transition group`}
                  >
                    <Icon className={`w-6 h-6 text-${action.color}-600 mb-2`} />
                    <p className="font-medium text-gray-800 text-sm">{action.label}</p>
                    <p className="text-xs text-gray-500">{action.desc}</p>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-5 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-500"></div>
              <span className="text-sm text-gray-600">Online Now</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="text-sm text-gray-600">4.8 Rating</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-400">© 2025 Learnify • Teacher Portal</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default TeacherDashboard;