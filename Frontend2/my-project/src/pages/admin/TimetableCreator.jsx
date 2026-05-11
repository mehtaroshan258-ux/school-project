import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, BookOpen, Users, Save, Plus, Trash2, Sparkles, Download } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function TimetableCreator() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [timetable, setTimetable] = useState({});
  const [loading, setLoading] = useState(false);
  
  const token = localStorage.getItem('token');
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00'];

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/classes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(res.data || []);
    } catch (err) {
      toast.error('Failed to load classes');
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(res.data?.data || []);
    } catch (err) {
      toast.error('Failed to load teachers');
    }
  };

  const fetchSubjects = async (classId) => {
    try {
      const res = await axios.get(`http://localhost:3001/api/subjects/class/${classId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(res.data || []);
    } catch (err) {
      toast.error('Failed to load subjects');
    }
  };

  // fetchTimetable function mein
const fetchTimetable = async (classId) => {
    try {
        const res = await axios.get(`http://localhost:3001/api/timetable/class/${classId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        const tt = {};
        days.forEach(day => { tt[day] = {}; });
        
        res.data?.forEach(item => {
            if (!tt[item.day]) tt[item.day] = {};
            tt[item.day][item.time_slot] = {
                subject_id: item.subject_id,
                teacher_id: item.teacher_id
            };
        });
        
        setTimetable(tt);
    } catch (err) {
        console.log("Using empty timetable - no data found");
        // Empty timetable - no fallback needed
        const tt = {};
        days.forEach(day => { tt[day] = {}; });
        setTimetable(tt);
    }
};

  const handleClassChange = (classId) => {
    setSelectedClass(classId);
    fetchSubjects(classId);
    fetchTimetable(classId);
  };

  const handleSlotChange = (day, timeSlot, field, value) => {
    setTimetable(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [timeSlot]: {
          ...prev[day]?.[timeSlot],
          [field]: value
        }
      }
    }));
  };

  const handleSaveTimetable = async () => {
    setLoading(true);
    try {
      const entries = [];
      days.forEach(day => {
        timeSlots.forEach(timeSlot => {
          const slot = timetable[day]?.[timeSlot];
          if (slot?.subject_id && slot?.teacher_id) {
            entries.push({
              class_id: selectedClass,
              day,
              time_slot: timeSlot,
              subject_id: slot.subject_id,
              teacher_id: slot.teacher_id
            });
          }
        });
      });

      await axios.post('http://localhost:3001/api/timetable/save', {
        class_id: selectedClass,
        entries
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      toast.success('Timetable saved successfully!');
    } catch (err) {
      toast.error('Failed to save timetable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 p-6 lg:p-8">
      <div className="max-w-full overflow-x-auto">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                Timetable Creator
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-600 mt-2 ml-14">Create and manage weekly class schedules</p>
            </div>
            
            <div className="flex items-center gap-3">
              <select 
                value={selectedClass} 
                onChange={(e) => handleClassChange(e.target.value)}
                className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium"
              >
                <option value="">Select Class</option>
                {classes.map(c => (
                  <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>
                ))}
              </select>
              
              {selectedClass && (
                <button 
                  onClick={handleSaveTimetable}
                  disabled={loading}
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium flex items-center gap-2 hover:shadow-lg transition"
                >
                  <Save size={16} /> {loading ? 'Saving...' : 'Save Timetable'}
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {selectedClass && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase w-24">Time</th>
                  {days.map(day => (
                    <th key={day} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{day}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {timeSlots.map(timeSlot => (
                  <tr key={timeSlot}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50">
                      <Clock size={14} className="inline mr-1" /> {timeSlot}
                    </td>
                    {days.map(day => (
                      <td key={`${day}-${timeSlot}`} className="px-2 py-2">
                        <div className="space-y-1">
                          <select
                            value={timetable[day]?.[timeSlot]?.subject_id || ''}
                            onChange={(e) => handleSlotChange(day, timeSlot, 'subject_id', e.target.value)}
                            className="w-full p-1.5 text-xs border rounded-lg bg-white"
                          >
                            <option value="">Select Subject</option>
                            {subjects.map(s => (
                              <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>
                            ))}
                          </select>
                          <select
                            value={timetable[day]?.[timeSlot]?.teacher_id || ''}
                            onChange={(e) => handleSlotChange(day, timeSlot, 'teacher_id', e.target.value)}
                            className="w-full p-1.5 text-xs border rounded-lg bg-white"
                          >
                            <option value="">Select Teacher</option>
                            {teachers.map(t => (
                              <option key={t.teacher_id} value={t.teacher_id}>{t.name}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default TimetableCreator;