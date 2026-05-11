import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, Search, Filter, Download, Plus, Eye, 
  CheckCircle2, Clock, AlertCircle, IndianRupee,
  Sparkles
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function FeeManagement() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ total: 0, collected: 0, pending: 0, overdue: 0 });
  
  const token = localStorage.getItem('token');

  const [feeForm, setFeeForm] = useState({
    student_id: '',
    fee_type: 'Tuition Fee',
    amount: '',
    due_date: '',
    academic_year: '2025-26'
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [feesRes, studentsRes] = await Promise.all([
        axios.get('http://localhost:3001/api/fees/all', { headers }).catch(() => ({ data: [] })),
        axios.get('http://localhost:3001/api/students', { headers }).catch(() => ({ data: { data: [] } }))
      ]);
      
      const feeData = feesRes.data || [];
      setFees(feeData);
      setStudents(studentsRes.data?.data || []);
      
      const total = feeData.reduce((sum, f) => sum + (f.amount || 0), 0);
      const collected = feeData.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.amount, 0);
      const pending = feeData.filter(f => f.status === 'Pending' && new Date(f.due_date) >= new Date()).reduce((sum, f) => sum + f.amount, 0);
      const overdue = feeData.filter(f => f.status === 'Pending' && new Date(f.due_date) < new Date()).reduce((sum, f) => sum + f.amount, 0);
      
      setStats({ total, collected, pending, overdue });
    } catch (err) {
      toast.error("Failed to load fee data");
      setFees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFee = async () => {
    if (!feeForm.student_id || !feeForm.amount || !feeForm.due_date) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      await axios.post('http://localhost:3001/api/fees/create', feeForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Fee record created!");
      setShowAddModal(false);
      setFeeForm({ student_id: '', fee_type: 'Tuition Fee', amount: '', due_date: '', academic_year: '2025-26' });
      fetchAllData();
    } catch (err) {
      toast.error("Failed to create fee record");
    }
  };

  const handleMarkAsPaid = async (feeId) => {
    try {
      await axios.put(`http://localhost:3001/api/fees/pay/${feeId}`, {
        payment_method: 'Cash',
        transaction_id: 'TXN' + Date.now()
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Payment recorded!");
      fetchAllData();
    } catch (err) {
      toast.error("Failed to record payment");
    }
  };

  const getStatusBadge = (fee) => {
    if (fee.status === 'Paid') {
      return { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700', label: 'Paid' };
    } else if (new Date(fee.due_date) < new Date()) {
      return { icon: AlertCircle, color: 'bg-rose-100 text-rose-700', label: 'Overdue' };
    } else {
      return { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'Pending' };
    }
  };

  const filteredFees = fees.filter(f => {
    const student = students.find(s => s.student_id === f.student_id);
    return student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           f.student_id?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const statCards = [
    { label: "Total Fees", value: stats.total, icon: IndianRupee, color: "from-blue-500 to-indigo-600" },
    { label: "Collected", value: stats.collected, icon: CheckCircle2, color: "from-emerald-500 to-teal-600" },
    { label: "Pending", value: stats.pending, icon: Clock, color: "from-amber-500 to-orange-600" },
    { label: "Overdue", value: stats.overdue, icon: AlertCircle, color: "from-rose-500 to-red-600" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                Fee Management
                <Sparkles className="w-5 h-5 text-amber-400" />
              </h1>
              <p className="text-gray-600 mt-2 ml-14">Manage student fees and payments</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition flex items-center gap-2">
                <Download size={16} /> Export
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium flex items-center gap-2 hover:shadow-lg transition"
              >
                <Plus size={16} /> Add Fee
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-6">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      <IndianRupee className="w-4 h-4 inline mr-0.5" />
                      {stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-md`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by student name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Student</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Fee Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredFees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-500">No fee records found</td>
                </tr>
              ) : (
                filteredFees.map((fee) => {
                  const statusBadge = getStatusBadge(fee);
                  const StatusIcon = statusBadge.icon;
                  const student = students.find(s => s.student_id === fee.student_id);
                  return (
                    <tr key={fee.fee_id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-800">{student?.name || 'N/A'}</p>
                          <p className="text-xs text-gray-500">{fee.student_id}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{fee.fee_type}</td>
                      <td className="px-6 py-4 font-medium text-gray-800">
                        <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                        {fee.amount?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {fee.due_date ? new Date(fee.due_date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge.color}`}>
                          <StatusIcon className="w-3 h-3" /> {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {fee.status !== 'Paid' && (
                          <button
                            onClick={() => handleMarkAsPaid(fee.fee_id)}
                            className="px-3 py-1.5 bg-emerald-500 text-white text-xs rounded-lg hover:bg-emerald-600 transition"
                          >
                            Mark Paid
                          </button>
                        )}
                        {fee.status === 'Paid' && (
                          <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition">
                            <Eye size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-2xl max-w-md w-full p-6" 
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Fee</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
                <select
                  value={feeForm.student_id}
                  onChange={(e) => setFeeForm({...feeForm, student_id: e.target.value})}
                  className="w-full p-2.5 border border-gray-200 rounded-xl"
                  required
                >
                  <option value="">Select Student</option>
                  {students.map(s => (
                    <option key={s.student_id} value={s.student_id}>{s.name} ({s.student_id})</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fee Type</label>
                <select
                  value={feeForm.fee_type}
                  onChange={(e) => setFeeForm({...feeForm, fee_type: e.target.value})}
                  className="w-full p-2.5 border border-gray-200 rounded-xl"
                >
                  <option>Tuition Fee</option>
                  <option>Lab Fee</option>
                  <option>Library Fee</option>
                  <option>Sports Fee</option>
                  <option>Exam Fee</option>
                  <option>Transport Fee</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={feeForm.amount}
                  onChange={(e) => setFeeForm({...feeForm, amount: e.target.value})}
                  className="w-full p-2.5 border border-gray-200 rounded-xl"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
                <input
                  type="date"
                  value={feeForm.due_date}
                  onChange={(e) => setFeeForm({...feeForm, due_date: e.target.value})}
                  className="w-full p-2.5 border border-gray-200 rounded-xl"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
                <select
                  value={feeForm.academic_year}
                  onChange={(e) => setFeeForm({...feeForm, academic_year: e.target.value})}
                  className="w-full p-2.5 border border-gray-200 rounded-xl"
                >
                  <option>2024-25</option>
                  <option>2025-26</option>
                  <option>2026-27</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleAddFee} className="flex-1 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium">
                Add Fee
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default FeeManagement;