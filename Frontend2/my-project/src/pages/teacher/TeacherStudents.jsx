import React, { useEffect, useState } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { 
  Users, Search, Mail, Phone, MapPin, Filter, ChevronDown,
  GraduationCap, User, Calendar, Sparkles, Download, Eye
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

function TeacherStudents() {
  const { teacher_id } = useTeacher();
  const token = localStorage.getItem('token');
  const [searchParams] = useSearchParams();
  const classFilter = searchParams.get('class');
  
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState(classFilter || 'all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({ total: 0, male: 0, female: 0 });

  // Fetch all classes for filter
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/teachers/classes/${teacher_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Remove duplicates
        const uniqueClasses = res.data.filter((c, i, arr) => 
          arr.findIndex(x => x.class_id === c.class_id) === i
        );
        setClasses(uniqueClasses || []);
      } catch (err) {
        console.error("Failed to fetch classes:", err);
      }
    };
    
    if (teacher_id) fetchClasses();
  }, [teacher_id, token]);

  // Fetch students
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        let url = `http://localhost:3001/api/teacher/detailed-students/${teacher_id}`;
        if (selectedClass !== 'all') {
          url += `?class_id=${selectedClass}`;
        }
        
        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const studentData = res.data || [];
        setStudents(studentData);
        
        // Calculate stats
        const male = studentData.filter(s => s.gender?.toLowerCase() === 'male').length;
        const female = studentData.filter(s => s.gender?.toLowerCase() === 'female').length;
        setStats({ total: studentData.length, male, female });
        
      } catch (err) {
        console.error("Failed to fetch students:", err);
        // Fallback to old API
        try {
          const fallbackRes = await axios.get(`http://localhost:3001/api/teachers/students/${teacher_id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const studentData = fallbackRes.data || [];
          setStudents(studentData);
          setStats({ total: studentData.length, male: 0, female: 0 });
        } catch (fallbackErr) {
          toast.error("Failed to load students");
          setStudents([]);
        }
      } finally {
        setLoading(false);
      }
    };
    
    if (teacher_id) fetchStudents();
  }, [teacher_id, selectedClass, token]);

  // Filter by search
  const filteredStudents = students.filter(s => 
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.student_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50/30">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading students...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                  <Users className="w-6 h-6 text-white" />
                </div>
                My Students
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-600 mt-2 ml-14">
                {stats.total} students enrolled in your classes
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition flex items-center gap-2 shadow-sm">
                <Download size={16} />
                Export List
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {[
            { label: "Total Students", value: stats.total, icon: Users, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
            { label: "Male", value: stats.male, icon: User, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
            { label: "Female", value: stats.female, icon: User, color: "from-purple-500 to-pink-600", bg: "bg-purple-50" }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`${stat.bg} p-5 rounded-2xl border border-gray-100 shadow-sm`}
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

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filter by Class:</span>
            </div>
            
            <div className="relative">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 cursor-pointer focus:ring-2 focus:ring-emerald-200 outline-none"
              >
                <option value="all">All Classes</option>
                {classes.map(c => (
                  <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-200 outline-none"
              />
            </div>
            
            <div className="text-xs text-gray-400">
              {filteredStudents.length} students found
            </div>
          </div>
        </div>

        {/* Students Grid */}
        {filteredStudents.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Students Found</h3>
            <p className="text-gray-500">
              {selectedClass !== 'all' 
                ? "No students in this class yet." 
                : "You don't have any students assigned."}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStudents.map((student, i) => (
              <motion.div
                key={student.student_id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all group cursor-pointer"
                onClick={() => handleViewStudent(student)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:scale-105 transition">
                    {student.name?.charAt(0).toUpperCase() || 'S'}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-lg">{student.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full">
                        {student.class_name || `Class ${student.class_id}`}
                      </span>
                      <span className="text-xs text-gray-400">{student.student_id}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="truncate">{student.email || 'Email not available'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{student.phone || 'Phone not available'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="truncate">{student.address || 'Address not available'}</span>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">
                      {student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <button className="text-emerald-600 text-sm font-medium flex items-center gap-1 hover:text-emerald-700">
                    <Eye size={14} /> View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Student Detail Modal */}
      {showModal && selectedStudent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                {selectedStudent.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">{selectedStudent.name}</h3>
                <p className="text-emerald-600 font-medium">{selectedStudent.class_name || `Class ${selectedStudent.class_id}`}</p>
              </div>
            </div>
            
            <div className="space-y-3 bg-gray-50 p-4 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2"><Mail size={14} /> Email</span>
                <span className="font-medium">{selectedStudent.email || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2"><Phone size={14} /> Phone</span>
                <span className="font-medium">{selectedStudent.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2"><MapPin size={14} /> Address</span>
                <span className="font-medium">{selectedStudent.address || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2"><Calendar size={14} /> DOB</span>
                <span className="font-medium">{selectedStudent.dob ? new Date(selectedStudent.dob).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2"><GraduationCap size={14} /> Student ID</span>
                <span className="font-medium">{selectedStudent.student_id}</span>
              </div>
            </div>
            
            <button
              onClick={() => setShowModal(false)}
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

export default TeacherStudents;