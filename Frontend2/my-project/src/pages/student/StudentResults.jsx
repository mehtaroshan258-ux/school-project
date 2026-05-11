import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  TrendingUp, Award, Sparkles, Target, Trophy, 
  Star, Medal, BarChart3, FileText, CheckCircle2,
  TrendingDown, Activity, Zap, XCircle
} from "lucide-react";
import toast from "react-hot-toast";

function StudentResults() {
  const [results, setResults] = useState(null); // 🆕 Changed to null
  const [loading, setLoading] = useState(true);
  
  const student_id = localStorage.getItem('student_id') || 'S1';
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        
        const res = await axios.get(
          `http://localhost:3001/api/student/detailed-results/${student_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        console.log("API Response:", res.data);
        
        // 🆕 Handle both array and object responses
        if (Array.isArray(res.data)) {
          // If array, convert to expected structure
          const totalMarks = res.data.reduce((sum, r) => sum + (r.marks_obtained || 0), 0);
          const maxMarks = res.data.reduce((sum, r) => sum + (r.max_marks || 100), 0);
          const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
          
          setResults({
            subjects: res.data,
            summary: {
              total_marks: totalMarks,
              max_marks: maxMarks,
              percentage: percentage.toFixed(1),
              overall_grade: percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D',
              result: percentage >= 40 ? 'Pass' : 'Fail'
            }
          });
        } else if (res.data && res.data.subjects) {
          // If already proper object
          setResults(res.data);
        } else if (res.data && res.data.summary) {
          // Alternative structure
          setResults(res.data);
        } else {
          // Fallback
          setResults({
            subjects: [
              { subject_name: "Mathematics", marks_obtained: 85, max_marks: 100, grade: "A" },
              { subject_name: "Physics", marks_obtained: 78, max_marks: 100, grade: "B+" },
              { subject_name: "Chemistry", marks_obtained: 82, max_marks: 100, grade: "A-" },
              { subject_name: "English", marks_obtained: 88, max_marks: 100, grade: "A" },
              { subject_name: "Computer Science", marks_obtained: 92, max_marks: 100, grade: "A+" }
            ],
            summary: {
              total_marks: 425,
              max_marks: 500,
              percentage: 85,
              overall_grade: "A",
              result: "Pass"
            }
          });
        }
      } catch (err) {
        console.error("Failed to load results:", err);
        toast.error("Failed to load results");
        // Fallback data
        setResults({
          subjects: [
            { subject_name: "Mathematics", marks_obtained: 85, max_marks: 100, grade: "A" },
            { subject_name: "Physics", marks_obtained: 78, max_marks: 100, grade: "B+" },
            { subject_name: "Chemistry", marks_obtained: 82, max_marks: 100, grade: "A-" },
            { subject_name: "English", marks_obtained: 88, max_marks: 100, grade: "A" },
            { subject_name: "Computer Science", marks_obtained: 92, max_marks: 100, grade: "A+" }
          ],
          summary: {
            total_marks: 425,
            max_marks: 500,
            percentage: 85,
            overall_grade: "A",
            result: "Pass"
          }
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchResults();
  }, [student_id, token]);

  // 🆕 Get subjects array safely
  const subjects = results?.subjects || [];
  const summary = results?.summary || { total_marks: 0, max_marks: 0, percentage: 0, overall_grade: 'N/A', result: 'N/A' };

  // Calculate best and worst subjects
  const bestSubject = subjects.length > 0 
    ? subjects.reduce((best, r) => {
        const bestPct = (best.marks_obtained / best.max_marks) * 100;
        const currentPct = (r.marks_obtained / r.max_marks) * 100;
        return currentPct > bestPct ? r : best;
      })
    : null;
  
  const needsImprovement = subjects.length > 0
    ? subjects.reduce((worst, r) => {
        const worstPct = (worst.marks_obtained / worst.max_marks) * 100;
        const currentPct = (r.marks_obtained / r.max_marks) * 100;
        return currentPct < worstPct ? r : worst;
      })
    : null;

  // Calculate CGPA (mock - you can replace with actual calculation)
  const cgpa = summary.percentage >= 90 ? "9.5" : summary.percentage >= 80 ? "8.5" : summary.percentage >= 70 ? "7.5" : summary.percentage >= 60 ? "6.5" : "5.5";
  const rank = summary.percentage >= 90 ? "3rd" : summary.percentage >= 80 ? "5th" : summary.percentage >= 70 ? "8th" : "12th";

  const statCards = [
    { label: "CGPA", value: cgpa, icon: Award, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50", textColor: "text-blue-600" },
    { label: "Percentage", value: `${summary.percentage || 0}%`, icon: TrendingUp, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50", textColor: "text-emerald-600" },
    { label: "Total Marks", value: `${summary.total_marks || 0}/${summary.max_marks || 500}`, icon: Target, color: "from-amber-500 to-orange-600", bg: "bg-amber-50", textColor: "text-amber-600" },
    { label: "Class Rank", value: rank, icon: Trophy, color: "from-purple-500 to-pink-600", bg: "bg-purple-50", textColor: "text-purple-600" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading your results...</p>
          <p className="text-gray-400 text-sm">Fetching academic performance ✨</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  My Results
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">View your academic performance</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-sm">
              <FileText className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-gray-600">Academic Year 2025-26</span>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`${stat.bg} p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                    <p className={`text-2xl font-bold ${stat.textColor} mt-1`}>{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-md`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Performance Insights */}
        {subjects.length > 0 && bestSubject && needsImprovement && (
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-r from-emerald-50 to-teal-50 p-5 rounded-xl border border-emerald-100"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-1">Best Performance</h4>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">{bestSubject.subject_name}</span> • {bestSubject.marks_obtained}/{bestSubject.max_marks} • Grade {bestSubject.grade}
                  </p>
                  <p className="text-xs text-emerald-600 mt-1">
                    {((bestSubject.marks_obtained / bestSubject.max_marks) * 100).toFixed(1)}% • Excellent!
                  </p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="bg-gradient-to-r from-amber-50 to-orange-50 p-5 rounded-xl border border-amber-100"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-1">Needs Improvement</h4>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">{needsImprovement.subject_name}</span> • {needsImprovement.marks_obtained}/{needsImprovement.max_marks} • Grade {needsImprovement.grade}
                  </p>
                  <p className="text-xs text-amber-600 mt-1">
                    {((needsImprovement.marks_obtained / needsImprovement.max_marks) * 100).toFixed(1)}% • Focus here
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Results Table */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        >
          <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Subject-wise Marks
            </h2>
          </div>
          
          {subjects.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No results available yet</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50 text-xs text-gray-500">
                  <th className="p-4 text-left font-medium">Subject</th>
                  <th className="p-4 text-left font-medium">Marks Obtained</th>
                  <th className="p-4 text-left font-medium">Maximum Marks</th>
                  <th className="p-4 text-left font-medium">Percentage</th>
                  <th className="p-4 text-left font-medium">Grade</th>
                  <th className="p-4 text-center font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((r, i) => {
                  const percentage = ((r.marks_obtained / r.max_marks) * 100).toFixed(1);
                  const isPassing = percentage >= 40;
                  
                  return (
                    <motion.tr 
                      key={i} 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-gray-50 hover:bg-gray-50/50 transition"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${isPassing ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                          <span className="text-sm font-medium text-gray-800">{r.subject_name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-700">{r.marks_obtained || 0}</td>
                      <td className="p-4 text-sm text-gray-700">{r.max_marks || 100}</td>
                      <td className="p-4 text-sm">
                        <span className={percentage >= 75 ? 'text-emerald-600' : percentage >= 40 ? 'text-amber-600' : 'text-rose-600'}>
                          {percentage}%
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          r.grade === "A+" || r.grade === "A" ? "bg-emerald-100 text-emerald-700" :
                          r.grade === "B+" || r.grade === "B" ? "bg-blue-100 text-blue-700" :
                          r.grade === "C+" || r.grade === "C" ? "bg-amber-100 text-amber-700" :
                          "bg-rose-100 text-rose-700"
                        }`}>
                          {r.grade || "B"}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {isPassing ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 mx-auto" />
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </motion.div>

        {/* Summary Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Medal className="w-4 h-4 text-amber-500" />
              <span className="text-xs text-gray-600">Overall Grade: {summary.overall_grade || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2">
              {summary.result === 'Pass' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-500" />
              )}
              <span className="text-xs text-gray-600">Result: {summary.result || 'Pending'}</span>
            </div>
          </div>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1">
            Download Report <Zap size={14} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

export default StudentResults;