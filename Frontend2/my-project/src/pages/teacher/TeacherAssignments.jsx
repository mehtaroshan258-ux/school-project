import React, { useEffect, useState, useRef } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Calendar, Users, CheckCircle2, Clock, Plus, Upload, X, 
  Send, Download, Eye, BookOpen, Target, Sparkles, Layers, ChevronRight,
  GraduationCap, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function TeacherAssignments() {
  const { assignments, fetchAssignments, loading, teacher_id } = useTeacher();
  const token = localStorage.getItem('token');
  
  // Original logic states
  const [stats, setStats] = useState({ totalClasses: 0, totalSubjects: 0, totalAssignments: 0 });
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assignmentForm, setAssignmentForm] = useState({ title: "", description: "", due_date: "", file: null });
  const fileInputRef = useRef(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [classAssignments, setClassAssignments] = useState([]);
  const [selectedClassForView, setSelectedClassForView] = useState(null);
  const [uniqueAssignments, setUniqueAssignments] = useState([]);

  // Get unique assignments
  const getUniqueAssignments = (data) => {
    const seen = new Set();
    return data.filter(item => {
      const key = `${item.class_id}-${item.subject_id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  // Fetch classes
  const fetchClasses = async () => {
    try {
      const res = await axios.get(`http://localhost:3001/api/teachers/classes/${teacher_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const uniqueClasses = res.data.filter((c, i, arr) => arr.findIndex(x => x.class_id === c.class_id) === i);
      setClasses(uniqueClasses || []);
    } catch (err) {
      setClasses([]);
    }
  };

  // Fetch subjects for class
  const fetchSubjects = async (class_id) => {
    try {
      const res = await axios.get(`http://localhost:3001/api/subjects/class/${class_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(res.data || []);
    } catch (err) {
      setSubjects([]);
    }
  };

  // Fetch assignment stats
  const fetchAssignmentStats = async () => {
    try {
      const res = await axios.get(`http://localhost:3001/api/assignments/teacher/${teacher_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(prev => ({ ...prev, totalAssignments: res.data.length || 0 }));
    } catch (err) {}
  };

  // Fetch class assignments
  const fetchClassAssignments = async (class_id, subject_id = null) => {
    try {
      let url = `http://localhost:3001/api/assignments/class/${class_id}`;
      if (subject_id) url += `?subject_id=${subject_id}`;
      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setClassAssignments(res.data || []);
    } catch (err) {
      setClassAssignments([]);
    }
  };

  // Create assignment
  const handleCreateAssignment = async () => {
    if (!selectedClass || !selectedSubject || !assignmentForm.title) {
      toast.error("Please fill all required fields");
      return;
    }

    const formData = new FormData();
    formData.append("class_id", selectedClass);
    formData.append("subject_id", selectedSubject);
    formData.append("teacher_id", teacher_id);
    formData.append("title", assignmentForm.title);
    formData.append("description", assignmentForm.description || "");
    if (assignmentForm.due_date) formData.append("due_date", assignmentForm.due_date);
    if (assignmentForm.file) formData.append("file", assignmentForm.file);

    try {
      await axios.post("http://localhost:3001/api/assignments/create", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Assignment created!");
      setShowAddModal(false);
      resetForm();
      fetchAssignments();
      fetchAssignmentStats();
    } catch (err) {
      toast.error("Failed to create assignment");
    }
  };

  const resetForm = () => {
    setAssignmentForm({ title: "", description: "", due_date: "", file: null });
    setSelectedClass("");
    setSelectedSubject("");
    setSubjects([]);
  };

  // Process assignments
  useEffect(() => {
    if (assignments?.all) {
      const unique = getUniqueAssignments(assignments.all);
      setUniqueAssignments(unique);
      const uniqueClasses = new Set(unique.map(item => item.class_id));
      const uniqueSubjects = new Set(unique.map(item => item.subject_id));
      setStats(prev => ({
        ...prev,
        totalClasses: uniqueClasses.size,
        totalSubjects: uniqueSubjects.size
      }));
    }
  }, [assignments]);

  useEffect(() => {
    if (teacher_id) {
      fetchAssignments();
      fetchClasses();
      fetchAssignmentStats();
    }
  }, [teacher_id]);

  const hasNoClasses = classes.length === 0 && uniqueAssignments.length === 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                Assignments
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-500 text-sm mt-1 ml-13">Create and manage class assignments</p>
            </div>
            
            <button
              onClick={() => setShowAddModal(true)}
              disabled={classes.length === 0}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={16} />
              Create Assignment
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {[
            { label: "Total Classes", value: stats.totalClasses, icon: Layers, color: "from-blue-500 to-blue-600", bg: "bg-blue-50", iconColor: "text-blue-600" },
            { label: "Total Subjects", value: stats.totalSubjects, icon: BookOpen, color: "from-purple-500 to-purple-600", bg: "bg-purple-50", iconColor: "text-purple-600" },
            { label: "Total Assignments", value: stats.totalAssignments, icon: FileText, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50", iconColor: "text-emerald-600" }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* No Classes Alert */}
        {hasNoClasses && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-5 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-800">No Classes Assigned Yet</h3>
                <p className="text-sm text-amber-700 mt-1">You haven't been assigned to any classes. Please contact the administrator.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Classes & Subjects List */}
        {!hasNoClasses && uniqueAssignments.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
              <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <Target size={18} className="text-emerald-500" />
                Your Classes & Subjects
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full ml-2">{uniqueAssignments.length}</span>
              </h2>
            </div>
            <div className="divide-y divide-gray-100">
              {uniqueAssignments.map((item, index) => (
                <motion.div 
                  key={`${item.class_id}-${item.subject_id}-${index}`}
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  transition={{ delay: index * 0.03 }}
                  className="p-5 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-transparent transition-all duration-200 group cursor-pointer"
                  onClick={() => { 
                    setSelectedClassForView(item); 
                    fetchClassAssignments(item.class_id, item.subject_id); 
                    setShowViewModal(true); 
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition">
                        <BookOpen className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-emerald-600 transition">{item.subject_name}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <GraduationCap className="w-4 h-4" />Class {item.class_name}
                          </span>
                          <span className="text-sm text-gray-400">•</span>
                          <span className="text-sm text-emerald-600 flex items-center gap-1">
                            <Clock className="w-4 h-4" />Active
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setSelectedClass(item.class_id); 
                          setSelectedSubject(item.subject_id); 
                          fetchSubjects(item.class_id); 
                          setShowAddModal(true); 
                        }}
                        className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-all hover:bg-emerald-100"
                      >
                        <Plus size={14} className="inline mr-1" />Add
                      </button>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
            onClick={() => { setShowAddModal(false); resetForm(); }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white rounded-2xl w-full max-w-lg shadow-xl" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Plus size={18} className="text-emerald-500" />Create New Assignment
                </h2>
                <button onClick={() => { setShowAddModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Select Class *</label>
                  <select 
                    value={selectedClass} 
                    onChange={(e) => { setSelectedClass(e.target.value); fetchSubjects(e.target.value); }} 
                    className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-200 outline-none"
                  >
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Select Subject *</label>
                  <select 
                    value={selectedSubject} 
                    onChange={(e) => setSelectedSubject(e.target.value)} 
                    disabled={!selectedClass} 
                    className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-200 outline-none disabled:opacity-50"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Assignment Title *</label>
                  <input 
                    type="text" placeholder="e.g., Chapter 1 Homework" 
                    value={assignmentForm.title} 
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} 
                    className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-200 outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
                  <textarea 
                    placeholder="Assignment details..." 
                    value={assignmentForm.description} 
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })} 
                    rows={3} 
                    className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-200 outline-none resize-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Due Date</label>
                  <input 
                    type="date" 
                    value={assignmentForm.due_date} 
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, due_date: e.target.value })} 
                    min={new Date().toISOString().split('T')[0]} 
                    className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-200 outline-none" 
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Attachment (Optional)</label>
                  <div 
                    onClick={() => fileInputRef.current?.click()} 
                    className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-emerald-300 transition"
                  >
                    <input type="file" ref={fileInputRef} onChange={(e) => setAssignmentForm({ ...assignmentForm, file: e.target.files[0] })} className="hidden" />
                    {assignmentForm.file ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-600">
                        <FileText size={20} /><span className="text-sm">{assignmentForm.file.name}</span>
                      </div>
                    ) : (
                      <div className="text-gray-500">
                        <Upload size={24} className="mx-auto mb-2" />
                        <p className="text-sm">Click to upload file</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => { setShowAddModal(false); resetForm(); }} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition">Cancel</button>
                  <button onClick={handleCreateAssignment} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2">
                    <Send size={16} />Create Assignment
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Assignments Modal */}
      <AnimatePresence>
        {showViewModal && selectedClassForView && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
            onClick={() => setShowViewModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} 
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-xl" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800">
                  Assignments - Class {selectedClassForView.class_name} ({selectedClassForView.subject_name})
                </h2>
                <button onClick={() => setShowViewModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>
              <div className="p-6">
                {classAssignments.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No assignments yet</p>
                    <button 
                      onClick={() => { 
                        setShowViewModal(false); 
                        setSelectedClass(selectedClassForView.class_id); 
                        setSelectedSubject(selectedClassForView.subject_id); 
                        setShowAddModal(true); 
                      }} 
                      className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm"
                    >
                      Create First Assignment
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {classAssignments.map((assignment, i) => (
                      <div key={i} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-800">{assignment.title}</h4>
                            <p className="text-sm text-gray-500 mt-1">{assignment.description}</p>
                            {assignment.due_date && (
                              <p className="text-xs text-rose-500 mt-2 flex items-center gap-1">
                                <Calendar size={12} />Due: {new Date(assignment.due_date).toLocaleDateString('en-IN')}
                              </p>
                            )}
                          </div>
                          {assignment.file_path && (
                            <a 
                              href={`http://localhost:3001/uploads/${assignment.file_path}`} 
                              target="_blank" rel="noopener noreferrer" 
                              className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition ml-3" 
                              download
                            >
                              <Download size={16} />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TeacherAssignments;