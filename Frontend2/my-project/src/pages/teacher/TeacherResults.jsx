import React, { useEffect, useState } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Users, BookOpen, Award, BarChart3, CheckCircle2, 
  AlertCircle, Target, Calendar, Sparkles
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function TeacherResults() {
  const { teacher_id } = useTeacher();
  const token = localStorage.getItem('token');
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ totalClasses: 0, totalStudents: 0, assignments: 0, attendance: 0 });

  useEffect(() => {
    const getResults = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/teachers/summary/${teacher_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        setSummary({
          totalClasses: res.data.totalClasses || 0,
          totalStudents: res.data.totalStudents || 0,
          assignments: res.data.assignments || 0,
          attendance: res.data.attendance || 0
        });

        const formatted = [
          { id: 1, name: "Total Classes", value: res.data.totalClasses || 0, icon: BookOpen, color: "from-blue-500 to-blue-600", bgColor: "bg-blue-50", textColor: "text-blue-600" },
          { id: 2, name: "Total Students", value: res.data.totalStudents || 0, icon: Users, color: "from-emerald-500 to-emerald-600", bgColor: "bg-emerald-50", textColor: "text-emerald-600" },
          { id: 3, name: "Assignments", value: res.data.assignments || 0, icon: Award, color: "from-purple-500 to-purple-600", bgColor: "bg-purple-50", textColor: "text-purple-600" },
          { id: 4, name: "Attendance %", value: res.data.attendance || 0, icon: CheckCircle2, color: "from-amber-500 to-orange-600", bgColor: "bg-amber-50", textColor: "text-amber-600" }
        ];

        setResults(formatted);
        setLoading(false);
      } catch (err) {
        toast.error("Failed to load results");
        setLoading(false);
      }
    };
    
    if (teacher_id) getResults();
  }, [teacher_id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-10">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-emerald-600" />
                Results Overview
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-500 mt-1">Track your teaching performance and statistics</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              <span>Academic Year 2025-26</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-8 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {results.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-gray-100 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 ${item.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-6 h-6 ${item.textColor}`} />
                  </div>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-2">{item.name}</p>
                  <p className="text-4xl font-bold text-gray-800">{item.value}</p>
                </div>
                <div className="mt-4">
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${item.color} rounded-full`} style={{ width: `${item.id === 4 ? item.value : Math.min(item.value * 10, 100)}%` }}></div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Performance Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center"><BarChart3 className="w-5 h-5 text-emerald-600" /></div>
              <div><h3 className="font-semibold text-gray-800">Class Performance</h3><p className="text-sm text-gray-500">Average across all classes</p></div>
            </div>
            <div className="space-y-4">
              {summary.totalClasses > 0 ? (
                <>
                  <div className="flex items-center justify-between"><span className="text-sm text-gray-600">Overall Progress</span><span className="text-sm font-semibold text-emerald-600">75%</span></div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full w-3/4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"></div></div>
                </>
              ) : <p className="text-gray-500 text-center py-8">No classes assigned yet</p>}
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center"><Target className="w-5 h-5 text-blue-600" /></div>
              <div><h3 className="font-semibold text-gray-800">Teaching Summary</h3><p className="text-sm text-gray-500">Your impact this semester</p></div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3"><div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center"><CheckCircle2 className="w-4 h-4 text-emerald-600" /></div><span className="text-sm font-medium text-gray-700">Student Engagement</span></div>
                <span className="text-sm font-bold text-emerald-600">{summary.attendance}%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3"><div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center"><Award className="w-4 h-4 text-purple-600" /></div><span className="text-sm font-medium text-gray-700">Assignments Created</span></div>
                <span className="text-sm font-bold text-purple-600">{summary.assignments}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3"><div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center"><AlertCircle className="w-4 h-4 text-amber-600" /></div><span className="text-sm font-medium text-gray-700">Pending Tasks</span></div>
                <span className="text-sm font-bold text-amber-600">0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Achievement Section */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl shadow-xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div><h3 className="text-2xl font-bold mb-2">Teaching Excellence</h3><p className="text-emerald-100">You're making a difference! Keep up the great work.</p></div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center"><Award className="w-8 h-8" /></div>
          </div>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><p className="text-emerald-100 text-sm">Teaching Hours</p><p className="text-2xl font-bold mt-1">120+ hrs</p></div>
            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><p className="text-emerald-100 text-sm">Student Satisfaction</p><p className="text-2xl font-bold mt-1">4.8/5.0</p></div>
            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm"><p className="text-emerald-100 text-sm">Completion Rate</p><p className="text-2xl font-bold mt-1">94%</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeacherResults;