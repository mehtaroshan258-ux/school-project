import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Calendar, Clock, Sparkles, BookOpen, MapPin, 
  User, Bell, Coffee, Sun, Printer, Download,
  ChevronLeft, ChevronRight, Users, School
} from "lucide-react";
import toast from "react-hot-toast";

function StudentTimetable() {
  const [timetableData, setTimetableData] = useState(null); // 🆕 Store full response
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);
  const [viewMode, setViewMode] = useState("week");
  
  const student_id = localStorage.getItem('student_id') || 'S1';
  const token = localStorage.getItem('token');

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const timeSlots = ["09:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00", "13:00-14:00", "14:00-15:00", "15:00-16:00"];

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        setLoading(true);
        
        const res = await axios.get(
          `http://localhost:3001/api/student/detailed-timetable/${student_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        console.log("API Response:", res.data);
        
        // 🆕 Handle both array and object responses
        if (Array.isArray(res.data)) {
          // If array, create grouped object
          const grouped = {};
          days.forEach(day => { grouped[day] = []; });
          res.data.forEach(item => {
            if (grouped[item.day]) {
              grouped[item.day].push(item);
            }
          });
          setTimetableData({
            timetable: res.data,
            grouped: grouped
          });
        } else if (res.data && res.data.timetable) {
          // If already proper object with timetable array
          setTimetableData(res.data);
        } else if (res.data && typeof res.data === 'object') {
          // If object but no timetable property - assume it's the grouped object
          const timetableArray = [];
          days.forEach(day => {
            if (res.data[day]) {
              res.data[day].forEach(item => {
                timetableArray.push({ ...item, day });
              });
            }
          });
          setTimetableData({
            timetable: timetableArray,
            grouped: res.data
          });
        } else {
          // Fallback
          setTimetableData({
            timetable: [],
            grouped: {}
          });
        }
      } catch (err) {
        console.error("Failed to load timetable:", err);
        toast.error("Failed to load timetable");
        
        // 🆕 Fallback dummy data
        const dummyTimetable = [
          { day: "Monday", subject_name: "Mathematics", teacher_name: "Prof. Sharma", time_slot: "09:00-10:00", room: "101" },
          { day: "Monday", subject_name: "Physics", teacher_name: "Prof. Singh", time_slot: "10:00-11:00", room: "Lab 3" },
          { day: "Monday", subject_name: "English", teacher_name: "Prof. Mehta", time_slot: "11:00-12:00", room: "102" },
          { day: "Tuesday", subject_name: "Chemistry", teacher_name: "Prof. Gupta", time_slot: "09:00-10:00", room: "Lab 2" },
          { day: "Tuesday", subject_name: "Computer Science", teacher_name: "Prof. Kumar", time_slot: "11:00-12:00", room: "Lab 5" },
          { day: "Wednesday", subject_name: "Mathematics", teacher_name: "Prof. Sharma", time_slot: "10:00-11:00", room: "101" },
          { day: "Wednesday", subject_name: "Physics", teacher_name: "Prof. Singh", time_slot: "12:00-13:00", room: "Lab 3" },
          { day: "Thursday", subject_name: "English", teacher_name: "Prof. Mehta", time_slot: "09:00-10:00", room: "102" },
          { day: "Thursday", subject_name: "Chemistry", teacher_name: "Prof. Gupta", time_slot: "11:00-12:00", room: "Lab 2" },
          { day: "Friday", subject_name: "Computer Science", teacher_name: "Prof. Kumar", time_slot: "10:00-11:00", room: "Lab 5" },
          { day: "Friday", subject_name: "Mathematics", teacher_name: "Prof. Sharma", time_slot: "12:00-13:00", room: "101" }
        ];
        
        const grouped = {};
        days.forEach(day => { grouped[day] = []; });
        dummyTimetable.forEach(item => {
          if (grouped[item.day]) {
            grouped[item.day].push(item);
          }
        });
        
        setTimetableData({
          timetable: dummyTimetable,
          grouped: grouped
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchTimetable();
  }, [student_id, token]);

  // 🆕 Get timetable array safely
  const timetable = timetableData?.timetable || [];
  const grouped = timetableData?.grouped || {};

  // Get today's classes
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayClasses = timetable.filter(t => t.day === today);
  
  // Get current/next class
  const currentTime = new Date();
  const currentHour = currentTime.getHours();
  const currentMinute = currentTime.getMinutes();
  
  const upcomingClasses = timetable
    .filter(t => t.day === today)
    .sort((a, b) => {
      const timeA = parseInt(a.time_slot?.split(':')[0]) || 0;
      const timeB = parseInt(b.time_slot?.split(':')[0]) || 0;
      return timeA - timeB;
    });

  // Stats
  const totalClasses = timetable.length;
  const uniqueSubjects = [...new Set(timetable.map(t => t.subject_name))].length;
  const uniqueTeachers = [...new Set(timetable.map(t => t.teacher_name))].length;

  const stats = [
    { label: "Total Classes", value: totalClasses, icon: BookOpen, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
    { label: "Subjects", value: uniqueSubjects, icon: School, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
    { label: "Teachers", value: uniqueTeachers, icon: Users, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading timetable...</p>
          <p className="text-gray-400 text-sm">Fetching your schedule ✨</p>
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
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  My Timetable
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">Your weekly class schedule</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 p-1">
                <button 
                  onClick={() => setViewMode("week")}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    viewMode === "week" ? "bg-blue-500 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Week
                </button>
                <button 
                  onClick={() => setViewMode("day")}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    viewMode === "day" ? "bg-blue-500 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Day
                </button>
              </div>
              
              <button className="p-2.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition">
                <Printer size={18} className="text-gray-600" />
              </button>
              <button className="p-2.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition">
                <Download size={18} className="text-gray-600" />
              </button>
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
                className={`${stat.bg} p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition`}
              >
                <div className="flex items-center justify-between">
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

        {/* Today's Overview */}
        {todayClasses.length > 0 && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border border-blue-100 mb-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Sun className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Today's Classes • {today}</h3>
                  <p className="text-sm text-gray-600">{todayClasses.length} classes scheduled</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {upcomingClasses.length > 0 && (
                  <span className="px-3 py-1.5 bg-white rounded-lg text-sm text-blue-600 font-medium">
                    Next: {upcomingClasses[0]?.subject_name} at {upcomingClasses[0]?.time_slot?.split('-')[0]}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Timetable Grid */}
        {viewMode === "week" ? (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto"
          >
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                  <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                  {days.map(day => (
                    <th key={day} className="p-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center gap-1">
                        {day}
                        {day === today && <Sun className="w-3 h-3 text-amber-500" />}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map(slot => (
                  <tr key={slot} className="border-b border-gray-50 hover:bg-gray-50/30 transition">
                    <td className="p-4 text-sm font-medium text-gray-600">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        {slot}
                      </div>
                    </td>
                    {days.map(day => {
                      const entry = timetable.find(t => t.day === day && t.time_slot === slot);
                      return (
                        <td key={day} className="p-3">
                          {entry ? (
                            <motion.div 
                              whileHover={{ scale: 1.02 }}
                              className={`p-3 rounded-xl cursor-pointer transition-all ${
                                day === today 
                                  ? 'bg-blue-50 border border-blue-200 shadow-sm' 
                                  : 'bg-gray-50 border border-gray-100 hover:shadow-md'
                              }`}
                              onClick={() => setSelectedDay({ ...entry, day })}
                            >
                              <p className={`text-sm font-semibold ${day === today ? 'text-blue-700' : 'text-gray-800'}`}>
                                {entry.subject_name}
                              </p>
                              <div className="flex items-center gap-1 mt-1 text-gray-500">
                                <User className="w-3 h-3" />
                                <p className="text-xs truncate">{entry.teacher_name}</p>
                              </div>
                              <div className="flex items-center gap-1 mt-0.5 text-gray-400">
                                <MapPin className="w-3 h-3" />
                                <p className="text-xs">{entry.room || "TBD"}</p>
                              </div>
                            </motion.div>
                          ) : (
                            <div className="h-full min-h-[80px] flex items-center justify-center">
                              <span className="text-gray-300 text-xs">—</span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-800">Today's Schedule • {today}</h3>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <ChevronLeft size={18} className="text-gray-500" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <ChevronRight size={18} className="text-gray-500" />
                </button>
              </div>
            </div>
            
            {todayClasses.length === 0 ? (
              <div className="text-center py-12">
                <Coffee className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No classes scheduled for today</p>
                <p className="text-xs text-gray-400 mt-1">Enjoy your day! 🎉</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayClasses.sort((a, b) => {
                  const timeA = parseInt(a.time_slot?.split(':')[0]) || 0;
                  const timeB = parseInt(b.time_slot?.split(':')[0]) || 0;
                  return timeA - timeB;
                }).map((cls, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-white rounded-xl border border-blue-100"
                  >
                    <div className="w-16 text-center">
                      <p className="text-lg font-bold text-blue-600">{cls.time_slot?.split('-')[0]}</p>
                      <p className="text-xs text-gray-400">{cls.time_slot?.split('-')[1]}</p>
                    </div>
                    <div className="w-px h-12 bg-blue-200"></div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{cls.subject_name}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <User className="w-3 h-3" /> {cls.teacher_name}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {cls.room || "Room TBD"}
                        </span>
                      </div>
                    </div>
                    <button className="p-2 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600 transition">
                      Join
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Legend */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-100 border border-blue-200 rounded"></div>
              <span className="text-xs text-gray-600">Today's Classes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-50 border border-gray-100 rounded"></div>
              <span className="text-xs text-gray-600">Regular Classes</span>
            </div>
          </div>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
            Set Reminders <Bell size={14} className="inline ml-1" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default StudentTimetable;