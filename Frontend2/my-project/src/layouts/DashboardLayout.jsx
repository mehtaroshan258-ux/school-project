import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, GraduationCap, UserCheck, LogOut,
  ChevronLeft, ChevronRight, Layers, BookOpen, Calendar,
  FileText, TrendingUp, Settings, Bell, Shield, School, Clock,
  Award, Menu, Home, BookMarked, PieChart, Coffee, Heart,
  ClipboardList, CreditCard, CalendarDays, User, Sparkles,
  Target, Zap, Crown, Star, Globe,
  CalendarCheck, CheckCircle2, DollarSign,
  Send  // 🆕 ADD THIS
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useAuth from "../store/useAuth";

function DashboardLayout() {
  const role = localStorage.getItem("role");
  const userName = localStorage.getItem("username") || (role === "Admin" ? "Admin User" : role === "Teacher" ? "Teacher" : "Student");
  const userEmail = localStorage.getItem("useremail") || (role === "Student" ? "student@learnify.com" : "teacher@learnify.com");
  const userPhoto = localStorage.getItem("userPhoto");

  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sidebar, setSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [greeting, setGreeting] = useState("");

  const [notifications] = useState(0);
  const [pendingApprovals] = useState(0);
  const [unreadMessages] = useState(0);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) setSidebar(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isAdmin = role === "Admin";
  const isTeacher = role === "Teacher";
  const isStudent = role === "Student";

  const getTheme = () => {
    if (isAdmin) return { primary: "blue", bg: "from-blue-400 to-blue-600", light: "blue" };
    if (isTeacher) return { primary: "emerald", bg: "from-emerald-400 to-emerald-600", light: "emerald" };
    return { primary: "blue", bg: "from-blue-500 to-cyan-600", light: "blue" };
  };
  const theme = getTheme();

  return (
    <div className={`bg-gradient-to-br ${isAdmin ? 'from-slate-50 via-white to-blue-50/30' : isTeacher ? 'from-slate-50 via-white to-emerald-50/30' : 'from-slate-50 via-gray-50 to-zinc-50/30'} text-gray-700 h-screen flex overflow-hidden`}>
      {isMobile && sidebar && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" onClick={() => setSidebar(false)} />
      )}

      <motion.div
        initial={false}
        animate={{ width: sidebar ? (isMobile ? 280 : 280) : 80, x: isMobile && !sidebar ? -280 : 0 }}
        className="fixed left-0 top-0 h-screen z-50 flex flex-col bg-white border-r border-gray-200/50 shadow-xl"
        style={{ boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.05)' }}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
          <AnimatePresence>
            {sidebar && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${isAdmin ? 'from-blue-400 to-blue-600' : isTeacher ? 'from-emerald-400 to-emerald-600' : 'from-blue-500 to-cyan-600'} flex items-center justify-center shadow-md`}>
                  <School className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-gray-800 text-lg tracking-tight">Learnify</h1>
                  <p className={`text-[10px] uppercase tracking-wider ${isAdmin ? 'text-blue-500' : isTeacher ? 'text-emerald-500' : 'text-blue-500'}`}>
                    {isAdmin ? 'Admin Portal' : isTeacher ? 'Teacher Portal' : 'Student Portal'}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={() => setSidebar(!sidebar)} className="p-2 rounded-lg hover:bg-gray-100 transition-all text-gray-400 hover:text-gray-600">
            {sidebar ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        </div>

        {/* USER GREETING */}
        <AnimatePresence>
          {sidebar && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={userPhoto ? `http://localhost:3001/uploads/${userPhoto}` : `https://ui-avatars.com/api/?name=${userName}&background=${isAdmin ? '3b82f6' : isTeacher ? '10b981' : '3b82f6'}&color=fff&bold=true&length=2`}
                    className="w-11 h-11 rounded-full border-2 border-white shadow-md object-cover"
                    alt={userName}
                  />
                  {isStudent && (
                    <div className="absolute -bottom-0.5 -right-0.5 bg-emerald-500 rounded-full p-0.5 border-2 border-white">
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    {greeting} 👋
                    {isStudent && <Sparkles className="w-3 h-3 text-amber-400" />}
                  </p>
                  <p className="text-sm font-semibold text-gray-800 truncate">{userName}</p>
                  <p className="text-[10px] text-gray-400 truncate">{userEmail}</p>
                </div>
              </div>

              {/* Student Progress Bar */}
              {isStudent && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[9px] text-gray-500 mb-1">
                    <span>Profile Completion</span>
                    <span>85%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* NAVIGATION */}
        <div className="flex-1 overflow-y-auto px-4 py-4">

          {/* ADMIN MENU - UPGRADED UI with NEW PAGES */}
          {isAdmin && (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">{sidebar ? 'Management Hub' : '—'}</p>

              {[
                { to: "/dashboard", icon: PieChart, label: "Dashboard", badge: null, color: "blue" },
                { to: "/approvals", icon: UserCheck, label: "Approvals", badge: pendingApprovals || null, color: "amber" },
                { to: "/users", icon: Users, label: "Users", badge: null, color: "indigo" },
                { to: "/teachers", icon: GraduationCap, label: "Teachers", badge: null, color: "emerald" },
                { to: "/students", icon: Users, label: "Students", badge: null, color: "sky" },
                { to: "/classes", icon: Layers, label: "Classes", badge: null, color: "purple" },
                { to: "/send-notice", icon: Send, label: "Send Notice", badge: null, color: "blue" }, // 🆕 ADDED
                { to: "/fees", icon: CreditCard, label: "Fees", badge: null, color: "rose" },
                { to: "/attendance-reports", icon: CalendarCheck, label: "Attendance", badge: null, color: "teal" },
                { to: "/exams", icon: Award, label: "Exams", badge: null, color: "orange" },
                { to: "/timetable-creator", icon: Calendar, label: "Timetable", badge: null, color: "cyan" },
                { to: "/report-cards", icon: FileText, label: "Report Cards", badge: null, color: "pink" },
                { to: "/roles", icon: Shield, label: "Roles", badge: null, color: "indigo" }
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={i}
                    to={item.to}
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${isActive
                      ? `bg-gradient-to-r from-${item.color}-50 to-${item.color}-100 text-${item.color}-700 font-medium border-l-2 border-${item.color}-500`
                      : "text-gray-600 hover:bg-gray-50"
                      } ${!sidebar && 'justify-center'}`}
                    title={!sidebar ? item.label : ''}
                  >
                    <Icon size={19} className={`${!sidebar ? 'mx-auto' : ''} group-hover:scale-110 transition`} />
                    {sidebar && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                          <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}

              {sidebar && (
                <>
                  {/* Quick Actions Section */}
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mt-6 mb-3 px-2">Quick Actions</p>

                  <NavLink
                    to="/admin-profile"
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${isActive ? "bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                      }`}
                  >
                    <User size={19} />
                    <span className="flex-1">My Profile</span>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  </NavLink>

                  {/* System Stats Card */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                    <p className="text-xs font-semibold text-blue-700 mb-3 flex items-center gap-2">
                      <Target size={14} />
                      System Overview
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">Total Users</span>
                        <span className="text-xs font-semibold text-blue-600">245</span>
                      </div>
                      <div className="h-1.5 bg-blue-200 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div className="bg-white/60 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-blue-600">12</p>
                        <p className="text-[9px] text-gray-500">Classes</p>
                      </div>
                      <div className="bg-white/60 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-emerald-600">18</p>
                        <p className="text-[9px] text-gray-500">Teachers</p>
                      </div>
                    </div>
                  </div>

                  {/* Pending Approvals Card */}
                  {pendingApprovals > 0 && (
                    <div className="mt-4 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100">
                      <p className="text-xs font-semibold text-amber-700 mb-3 flex items-center gap-2">
                        <Clock size={14} />
                        Pending Approvals
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                          <span className="text-gray-700 text-xs">Teacher Applications</span>
                          <span className="text-xs font-medium text-amber-600">3 pending</span>
                        </div>
                        <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                          <span className="text-gray-700 text-xs">Student Applications</span>
                          <span className="text-xs font-medium text-amber-600">5 pending</span>
                        </div>
                      </div>
                      <NavLink
                        to="/approvals"
                        className="mt-3 w-full py-2 bg-amber-500 text-white text-xs font-medium rounded-lg flex items-center justify-center gap-1 hover:bg-amber-600 transition"
                      >
                        Review Now <ChevronRight size={12} />
                      </NavLink>
                    </div>
                  )}

                  {/* Quick Stats Card */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
                    <p className="text-xs font-semibold text-emerald-700 mb-3 flex items-center gap-2">
                      <TrendingUp size={14} />
                      Today's Stats
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <span className="text-gray-700 text-xs">Present Today</span>
                        <span className="text-xs font-medium text-emerald-600">85%</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <span className="text-gray-700 text-xs">Fee Collected</span>
                        <span className="text-xs font-medium text-emerald-600">₹12,500</span>
                      </div>
                    </div>
                  </div>

                  {/* Admin Badge */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-xl border border-blue-200 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                      <Shield className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-800">Super Admin</p>
                      <p className="text-[9px] text-gray-500">Full System Access</p>
                    </div>
                  </div>

                  {/* Settings Section */}
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mt-6 mb-3 px-2">Settings</p>

                  {[
                    { to: "/settings", icon: Settings, label: "Preferences" },
                    { to: "/notifications", icon: Bell, label: "Notifications", badge: notifications || null }
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={i}
                        to={item.to}
                        className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${isActive ? "bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                          }`}
                      >
                        <Icon size={19} />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                          <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {/* TEACHER MENU - UPGRADED UI with NEW PAGES */}
          {isTeacher && (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">{sidebar ? 'Teaching Hub' : '—'}</p>

              {/* Main Navigation */}
              {[
                { to: "/teacher-dashboard", icon: Home, label: "Dashboard", badge: null, color: "emerald" },
                { to: "/teacher/my-classes", icon: BookOpen, label: "My Classes", badge: null, color: "blue" },
                { to: "/teacher/my-students", icon: Users, label: "Students", badge: null, color: "indigo" },
                { to: "/teacher/my-attendance", icon: UserCheck, label: "Attendance", badge: null, color: "sky" },
                { to: "/teacher/my-assignments", icon: FileText, label: "Assignments", badge: unreadMessages || null, color: "amber" },
                { to: "/teacher/my-results", icon: TrendingUp, label: "Results", badge: null, color: "purple" },
                { to: "/teacher/my-timetable", icon: Calendar, label: "Timetable", badge: null, color: "cyan" },
                { to: "/teacher/syllabus", icon: BookMarked, label: "Syllabus", badge: null, color: "teal" },
                { to: "/teacher/exams", icon: Award, label: "Exams", badge: null, color: "orange" },           // 🆕 ADDED
                { to: "/teacher/report-cards", icon: FileText, label: "Report Cards", badge: null, color: "pink" }, // 🆕 ADDED
                { to: "/teacher/leave", icon: FileText, label: "Leave", badge: null, color: "rose" },
                { to: "/teacher/notifications", icon: Bell, label: "Notices", badge: notifications || null, color: "blue" },
                { to: "/teacher/salary", icon: CreditCard, label: "Salary", badge: null, color: "emerald" }
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={i}
                    to={item.to}
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${isActive
                      ? `bg-gradient-to-r from-${item.color}-50 to-${item.color}-100 text-${item.color}-700 font-medium border-l-2 border-${item.color}-500`
                      : "text-gray-600 hover:bg-gray-50"
                      } ${!sidebar && 'justify-center'}`}
                    title={!sidebar ? item.label : ''}
                  >
                    <Icon size={19} className={`${!sidebar ? 'mx-auto' : ''} group-hover:scale-110 transition`} />
                    {sidebar && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                          <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}

              {sidebar && (
                <>
                  {/* Quick Access Section */}
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mt-6 mb-3 px-2">Quick Access</p>

                  <NavLink
                    to="/teacher-profile"
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${isActive ? "bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                      }`}
                  >
                    <User size={19} />
                    <span className="flex-1">My Profile</span>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  </NavLink>

                  {/* Teaching Stats Card */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
                    <p className="text-xs font-semibold text-emerald-700 mb-3 flex items-center gap-2">
                      <Target size={14} />
                      Teaching Stats
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">Weekly Hours</span>
                        <span className="text-xs font-semibold text-emerald-600">18.5 hrs</span>
                      </div>
                      <div className="h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div className="bg-white/60 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-emerald-600">4</p>
                        <p className="text-[9px] text-gray-500">Classes</p>
                      </div>
                      <div className="bg-white/60 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-blue-600">85</p>
                        <p className="text-[9px] text-gray-500">Students</p>
                      </div>
                    </div>
                  </div>

                  {/* Today's Schedule Card */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100">
                    <p className="text-xs font-semibold text-amber-700 mb-3 flex items-center gap-2">
                      <Coffee size={14} />
                      Today's Schedule
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                          <span className="text-gray-700">Math - Class 9</span>
                        </div>
                        <span className="text-xs text-gray-500">09:30</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                          <span className="text-gray-700">Physics - Class 11</span>
                        </div>
                        <span className="text-xs text-gray-500">11:00</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">Staff Meeting</span>
                        </div>
                        <span className="text-xs text-gray-500">14:30</span>
                      </div>
                    </div>
                  </div>

                  {/* Achievement Badge */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-xl border border-emerald-200 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-800">Senior Educator</p>
                      <p className="text-[9px] text-gray-500">5+ years of excellence</p>
                    </div>
                  </div>

                  {/* Pending Tasks Card */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border border-rose-100">
                    <p className="text-xs font-semibold text-rose-700 mb-3 flex items-center gap-2">
                      <Clock size={14} />
                      Pending Tasks
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <div>
                          <span className="text-gray-700 text-xs">Grade Assignments</span>
                          <p className="text-[9px] text-rose-500">Math - Class 9</p>
                        </div>
                        <span className="text-xs font-medium text-rose-600">8 pending</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/50 p-2 rounded-lg">
                        <div>
                          <span className="text-gray-700 text-xs">Mark Attendance</span>
                          <p className="text-[9px] text-amber-500">Physics - Class 11</p>
                        </div>
                        <span className="text-xs font-medium text-amber-600">Today</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ✅ STUDENT MENU - FRESH PREMIUM UI */}
          {isStudent && (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">{sidebar ? 'Learning Hub' : '—'}</p>

              {/* Main Navigation - Fresh Colors */}
              {[
                { to: "/student-dashboard", icon: Home, label: "Dashboard", badge: null, color: "violet" },
                { to: "/student/classes", icon: BookOpen, label: "My Classes", badge: null, color: "fuchsia" },
                { to: "/student/assignments", icon: ClipboardList, label: "Assignments", badge: unreadMessages || null, color: "orange" },
                { to: "/student/attendance", icon: CalendarDays, label: "Attendance", badge: null, color: "green" },
                { to: "/student/fees", icon: CreditCard, label: "Fees", badge: null, color: "red" },
                { to: "/student/results", icon: TrendingUp, label: "Results", badge: null, color: "blue" },
                { to: "/student/timetable", icon: Calendar, label: "Timetable", badge: null, color: "cyan" },
                { to: "/student/syllabus", icon: BookMarked, label: "Syllabus", badge: null, color: "emerald" },
                { to: "/student/exams", icon: Award, label: "Exam Schedule", badge: null, color: "purple" }, // 🆕 ADDED
                { to: "/student/teachers", icon: Users, label: "My Teachers", badge: null, color: "indigo" },
                { to: "/student/notifications", icon: Bell, label: "Notices", badge: notifications || null, color: "amber" },
                { to: "/student/leave", icon: FileText, label: "Leave", badge: null, color: "rose" }
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={i}
                    to={item.to}
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${isActive
                      ? `bg-gradient-to-r from-${item.color}-100 to-${item.color}-200 text-${item.color}-800 font-medium border-l-2 border-${item.color}-500 shadow-sm`
                      : "text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100"
                      } ${!sidebar && 'justify-center'}`}
                    title={!sidebar ? item.label : ''}
                  >
                    <Icon size={19} className={`${!sidebar ? 'mx-auto' : ''} group-hover:scale-110 transition ${item.color === 'violet' ? 'text-violet-500' :
                      item.color === 'fuchsia' ? 'text-fuchsia-500' :
                        item.color === 'orange' ? 'text-orange-500' :
                          item.color === 'green' ? 'text-green-500' :
                            item.color === 'red' ? 'text-red-500' :
                              item.color === 'blue' ? 'text-blue-500' :
                                item.color === 'cyan' ? 'text-cyan-500' :
                                  item.color === 'emerald' ? 'text-emerald-500' :
                                    item.color === 'indigo' ? 'text-indigo-500' :
                                      item.color === 'amber' ? 'text-amber-500' :
                                        item.color === 'purple' ? 'text-purple-500' : // 🆕 ADDED
                                          'text-rose-500'
                      }`} />
                    {sidebar && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                          <span className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}

              {sidebar && (
                <>
                  {/* Quick Access Section */}
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mt-6 mb-3 px-2">Quick Access</p>

                  <NavLink
                    to="/student/profile"
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${isActive ? "bg-gradient-to-r from-violet-100 to-purple-200 text-violet-800 font-medium shadow-sm" : "text-gray-600 hover:bg-gray-50"
                      }`}
                  >
                    <User size={19} className="text-violet-500" />
                    <span className="flex-1">My Profile</span>
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  </NavLink>

                  {/* Learning Stats Card - Fresh Design */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-violet-50 via-fuchsia-50 to-purple-50 rounded-2xl border border-violet-200 shadow-sm">
                    <p className="text-xs font-semibold text-violet-700 mb-3 flex items-center gap-2">
                      <Target size={14} className="text-violet-500" />
                      Learning Stats
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">Weekly Progress</span>
                        <span className="text-xs font-semibold text-violet-600">78%</span>
                      </div>
                      <div className="h-1.5 bg-violet-200 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div className="bg-white/70 backdrop-blur-sm rounded-lg p-2 text-center shadow-sm">
                        <p className="text-lg font-bold text-violet-600">7</p>
                        <p className="text-[9px] text-gray-500">Day Streak</p>
                      </div>
                      <div className="bg-white/70 backdrop-blur-sm rounded-lg p-2 text-center shadow-sm">
                        <p className="text-lg font-bold text-fuchsia-600">4</p>
                        <p className="text-[9px] text-gray-500">Courses</p>
                      </div>
                    </div>
                  </div>

                  {/* Today's Classes Card - Fresh Design */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-200 shadow-sm">
                    <p className="text-xs font-semibold text-amber-700 mb-3 flex items-center gap-2">
                      <Coffee size={14} className="text-amber-500" />
                      Today's Classes
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white/60 backdrop-blur-sm p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
                          <span className="text-gray-700">Mathematics</span>
                        </div>
                        <span className="text-xs text-gray-500">09:30</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/60 backdrop-blur-sm p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-fuchsia-500 rounded-full"></div>
                          <span className="text-gray-700">Physics</span>
                        </div>
                        <span className="text-xs text-gray-500">11:00</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/60 backdrop-blur-sm p-2 rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          <span className="text-gray-700">Chemistry</span>
                        </div>
                        <span className="text-xs text-gray-500">13:30</span>
                      </div>
                    </div>
                  </div>

                  {/* Achievement Badge - Fresh Design */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-purple-500/10 rounded-xl border border-violet-200 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-sm">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-800">Top Performer</p>
                      <p className="text-[9px] text-gray-500">Keep up the great work! 🌟</p>
                    </div>
                  </div>

                  {/* Upcoming Deadlines Card - Fresh Design */}
                  <div className="mt-4 p-4 bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl border border-rose-200 shadow-sm">
                    <p className="text-xs font-semibold text-rose-700 mb-3 flex items-center gap-2">
                      <Clock size={14} className="text-rose-500" />
                      Upcoming Deadlines
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white/60 backdrop-blur-sm p-2 rounded-lg">
                        <div>
                          <span className="text-gray-700 text-xs">Math Assignment</span>
                          <p className="text-[9px] text-rose-500">Due tomorrow</p>
                        </div>
                        <span className="text-xs font-medium text-rose-600">11:59 PM</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/60 backdrop-blur-sm p-2 rounded-lg">
                        <div>
                          <span className="text-gray-700 text-xs">Fee Payment</span>
                          <p className="text-[9px] text-amber-500">Due in 3 days</p>
                        </div>
                        <span className="text-xs font-medium text-amber-600">₹5,000</span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white/60 backdrop-blur-sm p-2 rounded-lg">
                        <div>
                          <span className="text-gray-700 text-xs">Physics Lab</span>
                          <p className="text-[9px] text-fuchsia-500">Due Friday</p>
                        </div>
                        <span className="text-xs font-medium text-fuchsia-600">Lab 3</span>
                      </div>
                    </div>
                  </div>

                  {/* Motivational Quote Card */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-xl border border-violet-100 text-center">
                    <p className="text-[10px] text-gray-500 italic">
                      "The future belongs to those who believe in the beauty of their dreams."
                    </p>
                    <p className="text-[8px] text-gray-400 mt-1">— Eleanor Roosevelt</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* BOTTOM SECTION */}
        <div className="border-t border-gray-100 p-4">
          <button onClick={() => { logout(); navigate("/"); }} className="flex items-center gap-2 w-full p-3 rounded-xl text-sm font-medium transition-all bg-gray-50 hover:bg-rose-50 text-gray-600 hover:text-rose-600" title={!sidebar ? 'Logout' : ''}>
            <LogOut size={18} />
            {sidebar && <span>Logout</span>}
          </button>
          {sidebar && (
            <div className="mt-3 text-center space-y-1">
              <p className="text-[9px] text-gray-400 flex items-center justify-center gap-1">
                Made with <Heart size={10} className="text-rose-400 fill-rose-400" /> by Learnify
              </p>
              <p className="text-[8px] text-gray-300">
                {isStudent ? 'v3.0.0 • Student Edition' : 'v3.0.0 • Premium'}
              </p>
            </div>
          )}
        </div>
      </motion.div>

      <motion.div animate={{ marginLeft: sidebar ? (isMobile ? 0 : 280) : 80 }} className="flex-1 overflow-y-auto">
        {isMobile && (
          <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-4 py-3 flex items-center gap-3">
            <button onClick={() => setSidebar(true)} className="p-2 rounded-xl bg-gray-100 text-gray-700"><Menu size={20} /></button>
            <span className="font-semibold text-gray-800">Learnify</span>
          </div>
        )}
        <Outlet />
      </motion.div>
    </div>
  );
}

export default DashboardLayout;