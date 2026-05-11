import React, { useEffect } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { BookOpen, TrendingUp } from 'lucide-react';

function TeacherSyllabus() {
  const { syllabus, fetchSyllabus, loading } = useTeacher();

  useEffect(() => {
    fetchSyllabus();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-emerald-600" />
            Syllabus Progress
          </h1>
          <p className="text-gray-600 mt-2">Track curriculum completion</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {syllabus?.map((item, i) => (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-800">{item.subject_name}</h3>
                <span className="text-sm text-gray-500">{item.class_name}</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Topics Completed</span>
                  <span className="font-medium">{item.completed_topics} / {item.total_topics}</span>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-600">Progress</span>
                    <span className="text-sm font-bold text-emerald-600">{item.progress_percentage}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${item.progress_percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TeacherSyllabus;