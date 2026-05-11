import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  BookOpen, Clock, CheckCircle2, AlertCircle, 
  FileText, Calendar, Download, Upload, Eye,
  ChevronRight, Filter, Search
} from "lucide-react";
import toast from "react-hot-toast";

function StudentAssignments() {
  const [assignments, setAssignments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const student_id = localStorage.getItem('student_id') || 'S1';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchAssignments();
  }, [student_id]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:3001/api/student/detailed-assignments/${student_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Assignments data:", res.data);
      setAssignments(res.data);
    } catch (err) {
      console.error("Error fetching assignments:", err);
      toast.error("Failed to load assignments");
      // Empty state ke liye
      setAssignments({ all: [], grouped: { pending: [], submitted: [], graded: [], overdue: [] }, summary: { total: 0 } });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'Pending' },
      submitted: { icon: CheckCircle2, color: 'bg-blue-100 text-blue-700', label: 'Submitted' },
      graded: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700', label: 'Graded' },
      overdue: { icon: AlertCircle, color: 'bg-rose-100 text-rose-700', label: 'Overdue' }
    };
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon className="w-3 h-3" /> {badge.label}
      </span>
    );
  };

  const filteredAssignments = assignments?.all?.filter(a => {
    const matchesSearch = a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.subject_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === "all" || a.overall_status === filterStatus;
    return matchesSearch && matchesFilter;
  }) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading assignments...</p>
          <p className="text-gray-400 text-sm">Fetching your homework 📚</p>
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
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">My Assignments</h1>
                <p className="text-gray-500 text-sm mt-1">
                  {assignments?.summary?.total || 0} total • {assignments?.summary?.pending || 0} pending
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total", value: assignments?.summary?.total || 0, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
            { label: "Pending", value: assignments?.summary?.pending || 0, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" },
            { label: "Submitted", value: assignments?.summary?.submitted || 0, color: "from-blue-500 to-cyan-600", bg: "bg-blue-50" },
            { label: "Graded", value: assignments?.summary?.graded || 0, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`${stat.bg} p-4 rounded-xl border border-gray-100 shadow-sm`}
            >
              <p className="text-gray-500 text-xs font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filter:</span>
            </div>
            <div className="flex gap-2">
              {["all", "pending", "submitted", "graded", "overdue"].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition capitalize ${
                    filterStatus === status
                      ? "bg-blue-500 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <div className="ml-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 rounded-lg text-sm w-56 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Assignments List */}
        {filteredAssignments.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">No Assignments Found</h3>
            <p className="text-gray-500">
              {filterStatus === "all" 
                ? "You don't have any assignments yet." 
                : `No ${filterStatus} assignments.`}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filteredAssignments.map((assignment, i) => (
              <motion.div
                key={assignment.id || i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="font-semibold text-gray-800 text-lg">{assignment.title}</h3>
                      {getStatusBadge(assignment.overall_status)}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        {assignment.subject_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Due: {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : 'N/A'}
                      </span>
                      {assignment.days_left > 0 && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          assignment.days_left <= 2 ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {assignment.days_left} days left
                        </span>
                      )}
                    </div>
                    
                    <p className="text-gray-500 text-sm mb-3">{assignment.description}</p>
                    
                    {assignment.marks && (
                      <div className="bg-gray-50 p-3 rounded-xl inline-block">
                        <p className="text-sm">
                          <span className="font-medium">Marks:</span> {assignment.marks}
                          {assignment.feedback && (
                            <span className="ml-3 text-gray-500">Feedback: {assignment.feedback}</span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    {assignment.overall_status === 'pending' || assignment.overall_status === 'overdue' ? (
                      <button className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:shadow-md transition flex items-center gap-2">
                        <Upload size={14} />
                        Submit
                      </button>
                    ) : (
                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-200 transition flex items-center gap-2">
                        <Eye size={14} />
                        View
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentAssignments;