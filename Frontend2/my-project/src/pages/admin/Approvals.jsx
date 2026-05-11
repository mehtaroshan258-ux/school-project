import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  UserCheck, Users, GraduationCap, CheckCircle2, XCircle, 
  Clock, Sparkles, Eye, Mail, Phone, MapPin, Calendar, Award
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function Approvals() {
  const [activeTab, setActiveTab] = useState('teachers');
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchAllPending();
  }, []);

  const fetchAllPending = async () => {
    setLoading(true);
    try {
        const headers = { Authorization: `Bearer ${token}` };
        
        const [teachersRes, studentsRes] = await Promise.all([
            axios.get('http://localhost:3001/api/users/pending-teachers', { headers }).catch(() => ({ data: [] })), // 🆕 FIXED
            axios.get('http://localhost:3001/api/users/pending-students', { headers }).catch(() => ({ data: [] })) // 🆕 FIXED
        ]);
        
        setPendingTeachers(teachersRes.data || []);
        setPendingStudents(studentsRes.data || []);
    } catch (err) {
        toast.error("Failed to load pending approvals");
    } finally {
        setLoading(false);
    }
};

  const handleApprove = async (type, userId) => {
    try {
        const url = type === 'teacher' 
            ? `http://localhost:3001/api/users/approve-teacher/${userId}`  // 🆕 FIXED
            : `http://localhost:3001/api/users/approve-student/${userId}`; // 🆕 FIXED
        
        await axios.put(url, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        toast.success(`${type === 'teacher' ? 'Teacher' : 'Student'} approved!`);
        fetchAllPending();
    } catch (err) {
        toast.error("Failed to approve");
    }
};

const handleReject = async (type, userId) => {
    try {
        await axios.put(`http://localhost:3001/api/users/reject-form/${userId}`, 
            { type },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        
        toast.success(`${type === 'teacher' ? 'Teacher' : 'Student'} rejected!`);
        fetchAllPending();
    } catch (err) {
        toast.error("Failed to reject");
    }
};

  const renderTeacherCard = (teacher) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition"
    >
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
          {teacher.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 text-lg">{teacher.name}</h3>
          <p className="text-emerald-600 font-medium">{teacher.subject}</p>
          
          <div className="mt-3 space-y-1 text-sm">
            <p className="flex items-center gap-2 text-gray-600">
              <Mail className="w-4 h-4" /> {teacher.email}
            </p>
            <p className="flex items-center gap-2 text-gray-600">
              <Phone className="w-4 h-4" /> {teacher.phone || 'N/A'}
            </p>
            <p className="flex items-center gap-2 text-gray-600">
              <Award className="w-4 h-4" /> {teacher.qualification || 'N/A'}
            </p>
            <p className="flex items-center gap-2 text-gray-600">
              <Clock className="w-4 h-4" /> {teacher.experience || 0} years experience
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => handleApprove('teacher', teacher.user_id)}
          className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={16} /> Approve
        </button>
        <button
          onClick={() => handleReject('teacher', teacher.user_id)}
          className="flex-1 py-2.5 bg-rose-100 text-rose-700 rounded-xl font-medium hover:bg-rose-200 transition flex items-center justify-center gap-2"
        >
          <XCircle size={16} /> Reject
        </button>
        <button
          onClick={() => setSelectedItem({ type: 'teacher', data: teacher })}
          className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
        >
          <Eye size={16} />
        </button>
      </div>
    </motion.div>
  );

  const renderStudentCard = (student) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition"
    >
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
          {student.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 text-lg">{student.name}</h3>
          <p className="text-blue-600 font-medium">Class {student.class}</p>
          
          <div className="mt-3 space-y-1 text-sm">
            <p className="flex items-center gap-2 text-gray-600">
              <Mail className="w-4 h-4" /> {student.email}
            </p>
            <p className="flex items-center gap-2 text-gray-600">
              <Phone className="w-4 h-4" /> {student.phone || 'N/A'}
            </p>
            <p className="flex items-center gap-2 text-gray-600">
              <Users className="w-4 h-4" /> Parent: {student.parent_name || 'N/A'}
            </p>
            <p className="flex items-center gap-2 text-gray-600">
              <MapPin className="w-4 h-4" /> {student.address || 'N/A'}
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => handleApprove('student', student.user_id)}
          className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={16} /> Approve
        </button>
        <button
          onClick={() => handleReject('student', student.user_id)}
          className="flex-1 py-2.5 bg-rose-100 text-rose-700 rounded-xl font-medium hover:bg-rose-200 transition flex items-center justify-center gap-2"
        >
          <XCircle size={16} /> Reject
        </button>
        <button
          onClick={() => setSelectedItem({ type: 'student', data: student })}
          className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
        >
          <Eye size={16} />
        </button>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            Pending Approvals
            <Sparkles className="w-5 h-5 text-amber-400" />
          </h1>
          <p className="text-gray-600 mt-2 ml-14">Review and manage registration requests</p>
        </motion.div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('teachers')}
            className={`px-6 py-3 rounded-xl font-medium transition flex items-center gap-2 ${
              activeTab === 'teachers'
                ? 'bg-emerald-500 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            <GraduationCap size={18} />
            Teachers ({pendingTeachers.length})
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`px-6 py-3 rounded-xl font-medium transition flex items-center gap-2 ${
              activeTab === 'students'
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Users size={18} />
            Students ({pendingStudents.length})
          </button>
        </div>

        {activeTab === 'teachers' && (
          <div className="space-y-4">
            {pendingTeachers.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800">All Caught Up!</h3>
                <p className="text-gray-500">No pending teacher approvals.</p>
              </div>
            ) : (
              pendingTeachers.map(teacher => renderTeacherCard(teacher))
            )}
          </div>
        )}

        {activeTab === 'students' && (
          <div className="space-y-4">
            {pendingStudents.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800">All Caught Up!</h3>
                <p className="text-gray-500">No pending student approvals.</p>
              </div>
            ) : (
              pendingStudents.map(student => renderStudentCard(student))
            )}
          </div>
        )}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedItem(null)}>
          <motion.div 
            initial={{ scale: 0.9 }} 
            animate={{ scale: 1 }} 
            className="bg-white rounded-2xl max-w-md w-full p-6" 
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold mb-4">Details</h3>
            <div className="space-y-2">
              {Object.entries(selectedItem.data).map(([key, value]) => (
                <p key={key} className="text-sm"><span className="font-medium">{key}:</span> {value || 'N/A'}</p>
              ))}
            </div>
            <button onClick={() => setSelectedItem(null)} className="w-full mt-4 py-2 bg-gray-100 rounded-xl">Close</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default Approvals;