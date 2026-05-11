import React, { useState, useEffect } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { Calendar, Clock, FileText, Send, CheckCircle, XCircle, Plus, History } from 'lucide-react';
import toast from 'react-hot-toast';

function TeacherLeaveApply() {
  const { leaveHistory, fetchLeaveHistory, applyLeave } = useTeacher();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ from_date: '', to_date: '', reason: '' });

  useEffect(() => {
    fetchLeaveHistory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await applyLeave(formData);
      setShowForm(false);
      setFormData({ from_date: '', to_date: '', reason: '' });
    } catch (err) {
      // Error handled in context
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'Pending' },
      approved: { icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700', label: 'Approved' },
      rejected: { icon: XCircle, color: 'bg-rose-100 text-rose-700', label: 'Rejected' }
    };
    const badge = badges[status?.toLowerCase()] || badges.pending;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon className="w-3 h-3" /> {badge.label}
      </span>
    );
  };

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <FileText className="w-8 h-8 text-emerald-600" />
              Leave Management
            </h1>
            <p className="text-gray-600 mt-2">Apply for leave and track requests</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:bg-emerald-600">
            <Plus size={18} /> New Request
          </button>
        </motion.div>

        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-white rounded-2xl p-6 mb-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">From Date</label>
                  <input type="date" required value={formData.from_date} onChange={(e) => setFormData({...formData, from_date: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl" min={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">To Date</label>
                  <input type="date" required value={formData.to_date} onChange={(e) => setFormData({...formData, to_date: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl" min={formData.from_date || new Date().toISOString().split('T')[0]} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Reason</label>
                <textarea required rows={3} value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl resize-none" />
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border rounded-xl">Cancel</button>
                <button type="submit" disabled={loading} className="bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-medium">
                  {loading ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold flex items-center gap-2"><History size={18} /> Leave History</h2>
          </div>
          <div className="divide-y">
            {leaveHistory?.length === 0 ? (
              <p className="text-center py-12 text-gray-500">No leave applications</p>
            ) : (
              leaveHistory?.map((leave) => (
                <div key={leave.id} className="p-5 hover:bg-gray-50">
                  <div className="flex items-center gap-3 mb-2">
                    {getStatusBadge(leave.status)}
                    <span className="text-sm text-gray-500">
                      <Calendar size={14} className="inline mr-1" />
                      {new Date(leave.from_date).toLocaleDateString()} - {new Date(leave.to_date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{leave.reason}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeacherLeaveApply;