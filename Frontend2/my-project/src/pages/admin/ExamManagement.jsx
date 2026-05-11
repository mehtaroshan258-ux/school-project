import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Award, Plus, Search, Edit, Trash2, Calendar, BookOpen, 
  Users, Download, Sparkles, Target, CheckCircle2, Clock
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function ExamManagement() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMarksModal, setShowMarksModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [students, setStudents] = useState([]);
  const [marksData, setMarksData] = useState({});
  
  const token = localStorage.getItem('token');

  const [examForm, setExamForm] = useState({
    exam_name: '', class_id: '', subject_id: '', exam_date: '', max_marks: 100
  });

  useEffect(() => {
    fetchExams();
    fetchClasses();
  }, []);

 const fetchExams = async () => {
    try {
        const res = await axios.get('http://localhost:3001/api/exams', {
            headers: { Authorization: `Bearer ${token}` }
        });
        setExams(res.data || []);
    } catch (err) {
        console.log("Exams fetch error, using fallback");
        // Fallback empty array
        setExams([]);
        // Only show toast if not 404 (optional)
        if (err.response?.status !== 404) {
            toast.error('Failed to load exams');
        }
    } finally {
        setLoading(false);
    }
};

  const fetchClasses = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/classes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(res.data || []);
    } catch (err) {
      console.log('Failed to load classes');
    }
  };

  const handleAddExam = async () => {
    if (!examForm.exam_name || !examForm.class_id || !examForm.exam_date) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      await axios.post('http://localhost:3001/api/exams/create', examForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Exam created successfully!');
      setShowAddModal(false);
      setExamForm({ exam_name: '', class_id: '', subject_id: '', exam_date: '', max_marks: 100 });
      fetchExams();
    } catch (err) {
      toast.error('Failed to create exam');
    }
  };

  const handleEnterMarks = async (exam) => {
    setSelectedExam(exam);
    try {
      const res = await axios.get(`http://localhost:3001/api/students/class/${exam.class_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(res.data || []);
    } catch (err) {
      toast.error('Failed to load students');
    }
    setShowMarksModal(true);
  };

  const handleSaveMarks = async () => {
    try {
      const marks = Object.entries(marksData).map(([student_id, marks_obtained]) => ({
        student_id,
        exam_id: selectedExam.exam_id,
        subject_id: selectedExam.subject_id,
        marks_obtained: parseInt(marks_obtained) || 0
      }));

      await axios.post('http://localhost:3001/api/exams/marks', { marks }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Marks saved successfully!');
      setShowMarksModal(false);
      setMarksData({});
    } catch (err) {
      toast.error('Failed to save marks');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md">
                  <Award className="w-6 h-6 text-white" />
                </div>
                Exam Management
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-600 mt-2 ml-14">Create exams and enter student marks</p>
            </div>
            
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-medium flex items-center gap-2 hover:shadow-lg transition"
            >
              <Plus size={16} /> Create Exam
            </button>
          </div>
        </motion.div>

        {/* Exams List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exams.map((exam) => (
            <motion.div
              key={exam.exam_id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{exam.exam_name}</h3>
                  <p className="text-sm text-gray-500">{exam.subject_name || 'All Subjects'}</p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2 text-gray-600">
                  <BookOpen size={14} /> Class {exam.class_name}
                </p>
                <p className="flex items-center gap-2 text-gray-600">
                  <Calendar size={14} /> {new Date(exam.exam_date).toLocaleDateString()}
                </p>
                <p className="flex items-center gap-2 text-gray-600">
                  <Target size={14} /> Max Marks: {exam.max_marks || 100}
                </p>
              </div>
              
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button 
                  onClick={() => handleEnterMarks(exam)}
                  className="flex-1 py-2 bg-purple-500 text-white rounded-lg text-sm font-medium hover:bg-purple-600 transition flex items-center justify-center gap-1"
                >
                  <Edit size={14} /> Enter Marks
                </button>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition">
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add Exam Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Create New Exam</h2>
              <div className="space-y-3">
                <input type="text" placeholder="Exam Name" value={examForm.exam_name} onChange={e => setExamForm({...examForm, exam_name: e.target.value})} className="w-full p-2.5 border rounded-xl" />
                <select value={examForm.class_id} onChange={e => setExamForm({...examForm, class_id: e.target.value})} className="w-full p-2.5 border rounded-xl">
                  <option value="">Select Class</option>
                  {classes.map(c => <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>)}
                </select>
                <input type="date" value={examForm.exam_date} onChange={e => setExamForm({...examForm, exam_date: e.target.value})} className="w-full p-2.5 border rounded-xl" />
                <input type="number" placeholder="Max Marks" value={examForm.max_marks} onChange={e => setExamForm({...examForm, max_marks: e.target.value})} className="w-full p-2.5 border rounded-xl" />
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border rounded-xl">Cancel</button>
                <button onClick={handleAddExam} className="flex-1 py-2.5 bg-purple-500 text-white rounded-xl">Create</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enter Marks Modal */}
      <AnimatePresence>
        {showMarksModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowMarksModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Enter Marks - {selectedExam?.exam_name}</h2>
              <div className="space-y-3">
                {students.map((student) => (
                  <div key={student.student_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-800">{student.name}</p>
                      <p className="text-xs text-gray-500">{student.student_id}</p>
                    </div>
                    <input 
                      type="number" 
                      placeholder="Marks" 
                      max={selectedExam?.max_marks || 100}
                      value={marksData[student.student_id] || ''}
                      onChange={(e) => setMarksData({...marksData, [student.student_id]: e.target.value})}
                      className="w-24 p-2 border rounded-lg text-center"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowMarksModal(false)} className="flex-1 py-2.5 border rounded-xl">Cancel</button>
                <button onClick={handleSaveMarks} className="flex-1 py-2.5 bg-purple-500 text-white rounded-xl">Save Marks</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ExamManagement;