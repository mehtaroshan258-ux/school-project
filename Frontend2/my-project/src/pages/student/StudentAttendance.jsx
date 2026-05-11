import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  CalendarDays, CheckCircle2, XCircle, Sparkles, TrendingUp, 
  Clock, AlertCircle, ChevronRight, Target, Award, BarChart3 
} from "lucide-react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import toast from "react-hot-toast";

function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, total: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const student_id = localStorage.getItem('student_id') || 'S1';
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const now = new Date();
        
        const res = await axios.get(
          `http://localhost:3001/api/student/detailed-attendance/${student_id}`,
          { 
            params: { month: now.getMonth() + 1, year: now.getFullYear() },
            headers: { Authorization: `Bearer ${token}` } 
          }
        );
        
        console.log("Attendance API Response:", res.data);
        
        // Handle both response structures
        if (res.data) {
          const attendanceData = res.data.attendance || res.data || [];
          const summaryData = res.data.summary || {};
          
          setAttendance(attendanceData);
          setStats({
            present: summaryData.present_days || 0,
            absent: summaryData.absent_days || 0,
            total: summaryData.total_days || 0,
            percentage: summaryData.percentage || 0
          });
        }
      } catch (err) {
        console.error("Attendance fetch error:", err);
        
        // Fallback data for testing
        const fallbackData = [
          { date: new Date().toISOString().split('T')[0], status: "Present" },
          { date: new Date(Date.now() - 86400000).toISOString().split('T')[0], status: "Present" },
          { date: new Date(Date.now() - 172800000).toISOString().split('T')[0], status: "Absent" },
        ];
        setAttendance(fallbackData);
        setStats({
          present: 2,
          absent: 1,
          total: 3,
          percentage: 67
        });
        toast.error("Failed to load attendance, showing sample data");
      } finally {
        setLoading(false);
      }
    };
    
    fetchAttendance();
  }, [student_id, token]);

  // Get monthly stats
  const monthlyAttendance = attendance.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() + 1 === selectedMonth && d.getFullYear() === selectedYear;
  });
  
  const monthlyPresent = monthlyAttendance.filter(a => a.status === "Present").length;
  const monthlyAbsent = monthlyAttendance.filter(a => a.status === "Absent").length;
  const monthlyPercentage = monthlyAttendance.length > 0 
    ? Math.round((monthlyPresent / monthlyAttendance.length) * 100) : 0;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading attendance...</p>
          <p className="text-gray-400 text-sm">Fetching your records ✨</p>
        </div>
      </div>
    );
  }

  // Get attendance status for a specific date
  const getTileContent = ({ date }) => {
    const record = attendance.find(a => {
      const recordDate = new Date(a.date);
      return recordDate.toDateString() === date.toDateString();
    });
    if (!record) return null;
    
    return (
      <div className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${
        record.status === "Present" ? "bg-emerald-500" : "bg-rose-500"
      }`} />
    );
  };

  const getTileClassName = ({ date }) => {
    const record = attendance.find(a => {
      const recordDate = new Date(a.date);
      return recordDate.toDateString() === date.toDateString();
    });
    if (!record) return "";
    return record.status === "Present" 
      ? "bg-emerald-50 hover:bg-emerald-100" 
      : "bg-rose-50 hover:bg-rose-100";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
              <CalendarDays className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                My Attendance
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-500 text-sm mt-1">Track your attendance record</p>
            </div>
          </div>
        </motion.div>

        {/* Overall Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-gradient-to-br from-blue-500 to-cyan-600 p-5 rounded-xl text-white shadow-md"
          >
            <p className="text-blue-100 text-xs font-medium uppercase tracking-wider">Overall</p>
            <p className="text-3xl font-bold mt-1">{stats.percentage}%</p>
            <div className="mt-3 h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: `${stats.percentage}%` }}></div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.05 }}
            className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Total Days</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Present</p>
                <p className="text-2xl font-bold text-emerald-600">{stats.present}</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Absent</p>
                <p className="text-2xl font-bold text-rose-600">{stats.absent}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Monthly Selector */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Monthly View:</span>
            </div>
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-sm"
            >
              {months.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-sm"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <div className="ml-auto flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-xs text-gray-500">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <span className="text-xs text-gray-500">Absent</span>
              </div>
            </div>
          </div>
          
          {/* Monthly Stats Bar */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">
                {months[selectedMonth - 1]} {selectedYear} Attendance
              </span>
              <span className="text-sm font-semibold text-gray-800">{monthlyPercentage}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                style={{ width: `${monthlyPercentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-400">
              <span>Present: {monthlyPresent}</span>
              <span>Absent: {monthlyAbsent}</span>
            </div>
          </div>
        </div>

        {/* Calendar and Recent Records */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-500" />
              Attendance Calendar
            </h3>
            <Calendar 
              value={date} 
              onChange={setDate} 
              className="border-none w-full"
              tileClassName={getTileClassName}
              tileContent={getTileContent}
              navigationLabel={({ date }) => (
                <span className="font-medium text-gray-700">
                  {date.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
              )}
            />
          </motion.div>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Recent Records
            </h3>
            
            {attendance.length === 0 ? (
              <div className="text-center py-12">
                <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No attendance records yet</p>
              </div>
            ) : (
              <div className="space-y-1">
                {attendance.slice(0, 10).map((a, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        a.status === "Present" ? "bg-emerald-500" : "bg-rose-500"
                      }`}></div>
                      <span className="text-sm text-gray-700">
                        {new Date(a.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-medium ${
                        a.status === "Present" ? "text-emerald-600" : "text-rose-600"
                      }`}>
                        {a.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            
            {attendance.length > 10 && (
              <button className="w-full mt-4 py-2 text-sm text-blue-600 font-medium hover:text-blue-700 transition">
                View All Records →
              </button>
            )}
          </motion.div>
        </div>

        {/* Insights Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-2xl border border-blue-100"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-1">Attendance Insights</h4>
              <p className="text-sm text-gray-600">
                {stats.percentage >= 85 ? (
                  <>Excellent! Your attendance is above 85%. Keep it up! 🎉</>
                ) : stats.percentage >= 75 ? (
                  <>Good job! Try to maintain above 85% for better results.</>
                ) : (
                  <>Your attendance needs improvement. Attend classes regularly!</>
                )}
              </p>
            </div>
            <Award className="w-6 h-6 text-amber-500 ml-auto" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default StudentAttendance;