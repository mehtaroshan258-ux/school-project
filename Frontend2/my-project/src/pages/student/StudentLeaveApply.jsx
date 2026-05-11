import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Calendar, Clock, FileText, Send, CheckCircle, XCircle, 
  AlertCircle, Plus, History, ChevronRight
} from "lucide-react";
import { toast } from "react-hot-toast";

function StudentLeaveApply() {
  // 🆕 FIX: Direct from localStorage (no context dependency)
  const student_id = localStorage.getItem('student_id') || 'S1';
  const token = localStorage.getItem('token');
  
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    from_date: '',
    to_date: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaveHistory();
  }, [student_id]);

  const fetchLeaveHistory = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3001/api/student/leave/history/${student_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLeaveHistory(res.data || []);
    } catch (err) {
      console.error("Failed to fetch leave history:", err);
      // Fallback empty array
      setLeaveHistory([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post(
        'http://localhost:3001/api/student/leave/apply',
        { 
          student_id, 
          from_date: formData.from_date, 
          to_date: formData.to_date, 
          reason: formData.reason 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success("Leave application submitted successfully!");
      setShowForm(false);
      setFormData({ from_date: '', to_date: '', reason: '' });
      fetchLeaveHistory();
    } catch (err) {
      console.error("Failed to submit leave:", err);
      toast.error(err.response?.data?.message || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, color: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Pending' },
      approved: { icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'Approved' },
      rejected: { icon: XCircle, color: 'bg-rose-100 text-rose-700 border-rose-200', label: 'Rejected' }
    };
    const badge = badges[status?.toLowerCase()] || badges.pending;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
        <Icon className="w-3 h-3" /> {badge.label}
      </span>
    );
  };

  const handleCancelRequest = async (leaveId) => {
    try {
      await axios.delete(
        `http://localhost:3001/api/student/leave/cancel/${leaveId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Leave request cancelled");
      fetchLeaveHistory();
    } catch (err) {
      toast.error("Failed to cancel request");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              Leave Management
            </h1>
            <p className="text-gray-600 mt-2 ml-14">Apply for leave and track your requests</p>
          </div>
          
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" />
            New Request
          </button>
        </motion.div>

        {/* Application Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6 mb-8"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-purple-600" />
              Apply for Leave
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">From Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.from_date}
                    onChange={(e) => setFormData({...formData, from_date: e.target.value})}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">To Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.to_date}
                    onChange={(e) => setFormData({...formData, to_date: e.target.value})}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-200 outline-none transition"
                    min={formData.from_date || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  placeholder="Explain the reason for leave..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-200 outline-none resize-none transition"
                />
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ from_date: '', to_date: '', reason: '' });
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Application
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Leave History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        >
          <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <History className="w-5 h-5 text-purple-600" />
              Leave History
            </h2>
          </div>
          
          <div className="divide-y divide-gray-100">
            {leaveHistory.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-purple-400" />
                </div>
                <p className="text-gray-500 font-medium">No leave applications yet</p>
                <p className="text-gray-400 text-sm mt-1">Your leave requests will appear here</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-4 text-purple-600 font-medium text-sm hover:text-purple-700 transition"
                >
                  Apply for your first leave →
                </button>
              </div>
            ) : (
              leaveHistory.map((leave, idx) => (
                <motion.div 
                  key={leave.id || idx} 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="p-5 hover:bg-gray-50 transition group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        {getStatusBadge(leave.status)}
                        <span className="text-sm text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(leave.from_date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric' 
                          })} - {new Date(leave.to_date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span className="text-xs text-gray-400">
                          ({Math.ceil((new Date(leave.to_date) - new Date(leave.from_date)) / (1000 * 60 * 60 * 24)) + 1} days)
                        </span>
                      </div>
                      <p className="text-gray-700">{leave.reason}</p>
                      {leave.teacher_remark && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">📝 Teacher's Remark:</p>
                          <p className="text-sm text-gray-700">{leave.teacher_remark}</p>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Applied: {new Date(leave.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {leave.status?.toLowerCase() === 'pending' && (
                        <button
                          onClick={() => handleCancelRequest(leave.id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                          title="Cancel Request"
                        >
                          <XCircle size={18} />
                        </button>
                      )}
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-purple-500 transition" />
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
        
        {/* Footer Note */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-gray-500">
              Leave requests require teacher approval. You'll be notified once reviewed.
            </span>
          </div>
          <span className="text-xs text-gray-400">
            Total Requests: {leaveHistory.length}
          </span>
        </motion.div>
      </div>
    </div>
  );
}

export default StudentLeaveApply;