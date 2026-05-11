import React, { useEffect } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { IndianRupee, Calendar, Award, TrendingUp } from 'lucide-react';

function TeacherSalary() {
  const { salary, fetchSalary, feeCollection, fetchFeeCollection, teacher } = useTeacher();

  useEffect(() => {
    fetchSalary();
    fetchFeeCollection();
  }, []);

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <IndianRupee className="w-8 h-8 text-emerald-600" />
            Salary Details
          </h1>
          <p className="text-gray-600 mt-2">Your compensation information</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Salary Information</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Monthly Salary</span>
                <span className="text-2xl font-bold text-emerald-600">₹{salary?.salary || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 flex items-center gap-1"><Calendar size={14} /> Joining Date</span>
                <span>{salary?.joining_date ? new Date(salary.joining_date).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 flex items-center gap-1"><Award size={14} /> Experience</span>
                <span>{salary?.years_of_service || 0} years</span>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Fee Collection Summary</h3>
            <div className="space-y-3">
              {feeCollection?.map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="text-gray-600">{item.class_name}</span>
                  <span className="font-medium text-emerald-600">₹{item.total_collected}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default TeacherSalary;