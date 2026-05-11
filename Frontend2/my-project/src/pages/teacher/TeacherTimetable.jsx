import React, { useEffect, useState } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { Calendar, Clock, BookOpen, Users, Sparkles, Download, Printer } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function TeacherTimetable() {
  const { teacher_id } = useTeacher();
  const token = localStorage.getItem('token');
  
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayColors = {
    Monday: 'from-blue-500 to-cyan-600',
    Tuesday: 'from-emerald-500 to-teal-600',
    Wednesday: 'from-purple-500 to-pink-600',
    Thursday: 'from-amber-500 to-orange-600',
    Friday: 'from-rose-500 to-red-600',
    Saturday: 'from-indigo-500 to-blue-600'
  };

  useEffect(() => {
    const fetchTimetable = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3001/api/teacher/detailed-timetable/${teacher_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTimetable(res.data);
      } catch (err) {
        console.error("Failed to fetch timetable:", err);
        // Fallback to empty structure
        setTimetable({ timetable: [], grouped: {} });
      } finally {
        setLoading(false);
      }
    };
    
    if (teacher_id) fetchTimetable();
  }, [teacher_id, token]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    toast.success("Timetable download started");
    // PDF generation logic can be added here
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50/30">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading timetable...</p>
        </div>
      </div>
    );
  }

  const hasClasses = timetable?.timetable?.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                My Timetable
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-600 mt-2 ml-14">Weekly class schedule</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={handleDownload}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition flex items-center gap-2 shadow-sm"
              >
                <Download size={16} />
                Download
              </button>
              <button 
                onClick={handlePrint}
                className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 transition flex items-center gap-2 shadow-sm"
              >
                <Printer size={16} />
                Print
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {[
            { label: "Teaching Days", value: Object.keys(timetable?.grouped || {}).length, icon: Calendar, color: "from-blue-500 to-indigo-600" },
            { label: "Total Classes", value: timetable?.timetable?.length || 0, icon: BookOpen, color: "from-emerald-500 to-teal-600" },
            { label: "Today's Classes", value: timetable?.grouped?.[new Date().toLocaleDateString('en-US', { weekday: 'long' })]?.length || 0, icon: Clock, color: "from-amber-500 to-orange-600" }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase">{stat.label}</p>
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

        {/* Timetable Grid */}
        {!hasClasses ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Classes Scheduled</h3>
            <p className="text-gray-500">Your timetable is empty. Contact administrator to assign classes.</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {days.map(day => {
              const dayClasses = timetable?.grouped?.[day] || [];
              const hasClasses = dayClasses.length > 0;
              
              return (
                <motion.div
                  key={day}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${
                    hasClasses ? 'border-gray-100' : 'border-gray-100 opacity-60'
                  }`}
                >
                  <div className={`bg-gradient-to-r ${dayColors[day]} px-5 py-4`}>
                    <h3 className="font-bold text-white text-lg">{day}</h3>
                    <p className="text-white/80 text-xs">{dayClasses.length} classes</p>
                  </div>
                  
                  <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
                    {!hasClasses ? (
                      <p className="text-gray-400 text-sm text-center py-4">No classes scheduled</p>
                    ) : (
                      dayClasses.map((cls, i) => (
                        <div 
                          key={i} 
                          className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition cursor-pointer"
                          onClick={() => setSelectedDay({ day, classes: dayClasses })}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                              <BookOpen className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-gray-800">{cls.subject_name}</p>
                              <p className="text-xs text-emerald-600 mt-0.5">{cls.class_name}</p>
                              <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                <span>{cls.time_slot}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Quick Summary */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-5 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-emerald-600" />
              <span className="text-sm text-gray-600">
                {hasClasses 
                  ? `You have ${timetable?.timetable?.length || 0} classes this week` 
                  : 'No classes scheduled for this week'}
              </span>
            </div>
            <span className="text-xs text-gray-400">
              Academic Year 2025-26
            </span>
          </div>
        </motion.div>
      </div>

      {/* Day Detail Modal */}
      {selectedDay && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedDay(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`bg-gradient-to-r ${dayColors[selectedDay.day]} -m-6 mb-4 p-6 rounded-t-2xl`}>
              <h3 className="text-xl font-bold text-white">{selectedDay.day}'s Schedule</h3>
              <p className="text-white/80 text-sm">{selectedDay.classes.length} classes</p>
            </div>
            
            <div className="space-y-3 mt-2">
              {selectedDay.classes.map((cls, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-gray-800">{cls.subject_name}</p>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                      {cls.time_slot}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {cls.class_name}
                  </p>
                </div>
              ))}
            </div>
            
            <button
              onClick={() => setSelectedDay(null)}
              className="w-full mt-6 py-2.5 bg-gray-100 rounded-xl text-gray-700 font-medium hover:bg-gray-200 transition"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default TeacherTimetable;