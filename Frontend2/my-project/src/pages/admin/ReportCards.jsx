import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Printer, Search, Sparkles, Award, TrendingUp } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function ReportCards() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchClasses();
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

  const fetchStudents = async (classId) => {
    try {
      const res = await axios.get(`http://localhost:3001/api/students/class/${classId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(res.data || []);
    } catch (err) {
      toast.error('Failed to load students');
    }
  };

  const generateReport = async () => {
    if (!selectedStudent) {
      toast.error('Please select a student');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:3001/api/student/detailed-results/${selectedStudent}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReportData(res.data);
    } catch (err) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30 p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                Report Cards
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-600 mt-2 ml-14">Generate and print student report cards</p>
            </div>
          </div>
        </motion.div>

        {/* Selection Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Class</label>
              <select 
                value={selectedClass} 
                onChange={(e) => { setSelectedClass(e.target.value); fetchStudents(e.target.value); setSelectedStudent(''); }}
                className="w-full p-3 border border-gray-200 rounded-xl"
              >
                <option value="">Select Class</option>
                {classes.map(c => (
                  <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Student</label>
              <select 
                value={selectedStudent} 
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl"
                disabled={!selectedClass}
              >
                <option value="">Select Student</option>
                {students.map(s => (
                  <option key={s.student_id} value={s.student_id}>{s.name} ({s.student_id})</option>
                ))}
              </select>
            </div>
          </div>
          
          <button 
            onClick={generateReport}
            disabled={!selectedStudent || loading}
            className="mt-4 w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
          >
            {loading ? (
              <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Generating...</>
            ) : (
              <><FileText size={18} /> Generate Report Card</>
            )}
          </button>
        </div>

        {/* Report Card Display */}
        {reportData && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 print:p-4">
            <div className="flex items-center justify-between mb-6 print:hidden">
              <h2 className="text-xl font-bold text-gray-800">Report Card</h2>
              <div className="flex gap-2">
                <button onClick={handlePrint} className="px-4 py-2 bg-blue-500 text-white rounded-lg flex items-center gap-2">
                  <Printer size={16} /> Print
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg flex items-center gap-2">
                  <Download size={16} /> Download PDF
                </button>
              </div>
            </div>

            {/* Student Info */}
            <div className="border-b pb-4 mb-4">
              <h3 className="text-2xl font-bold text-gray-800">{reportData.student?.name || 'Student Name'}</h3>
              <p className="text-gray-600">Class: {reportData.student?.class_name} | Roll No: {reportData.student?.student_id}</p>
            </div>

            {/* Marks Table */}
            <table className="w-full mb-4">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Subject</th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Marks</th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Grade</th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reportData.subjects?.map((subject, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3 text-gray-800">{subject.subject_name}</td>
                    <td className="px-4 py-3 text-center font-medium">{subject.marks || 0}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        subject.grade === 'A+' || subject.grade === 'A' ? 'bg-emerald-100 text-emerald-700' :
                        subject.grade?.includes('B') ? 'bg-blue-100 text-blue-700' :
                        subject.grade?.includes('C') ? 'bg-amber-100 text-amber-700' :
                        'bg-rose-100 text-rose-700'
                      }`}>
                        {subject.grade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        subject.result === 'Pass' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {subject.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary */}
            <div className="border-t pt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-gray-500 text-sm">Total Marks</p>
                <p className="text-2xl font-bold text-gray-800">{reportData.summary?.total_marks || 0}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-500 text-sm">Percentage</p>
                <p className="text-2xl font-bold text-emerald-600">{reportData.summary?.percentage || 0}%</p>
              </div>
              <div className="text-center">
                <p className="text-gray-500 text-sm">Overall Grade</p>
                <p className="text-2xl font-bold text-purple-600">{reportData.summary?.overall_grade || 'N/A'}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-500 text-sm">Result</p>
                <p className={`text-2xl font-bold ${reportData.summary?.result === 'Pass' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {reportData.summary?.result || 'N/A'}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default ReportCards;