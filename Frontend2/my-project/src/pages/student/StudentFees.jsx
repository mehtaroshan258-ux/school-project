import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  CreditCard, Sparkles, CheckCircle2, Clock, AlertCircle, 
  TrendingUp, TrendingDown, Download, Eye, Calendar, 
  IndianRupee, Wallet, Receipt, Filter
} from "lucide-react";
import toast from "react-hot-toast";

function StudentFees() {
  const [fees, setFees] = useState([]);
  const [stats, setStats] = useState({ total: 0, paid: 0, pending: 0, overdue: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedFee, setSelectedFee] = useState(null);
  
  const user_id = localStorage.getItem("user_id");
  const student_id = localStorage.getItem("student_id") || "S1"; // 🆕 Get student_id
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchFees = async () => {
      try {
        // 🆕 Use the NEW detailed-fees endpoint
        const res = await axios.get(
          `http://localhost:3001/api/student/detailed-fees/${student_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        const feeData = res.data?.fees || [];
        
        // Transform data to match existing format
        const formattedFees = feeData.map(fee => ({
          fee_id: fee.fee_id,
          amount: fee.amount,
          status: fee.status === 'Paid' ? 'Paid' : 
                  fee.fee_status === 'overdue' ? 'Overdue' : 'Pending',
          created_at: fee.created_at,
          due_date: fee.due_date,
          description: fee.fee_type,
          payment_method: fee.payment_method,
          transaction_id: fee.transaction_id,
          academic_year: fee.academic_year
        }));
        
        setFees(formattedFees);
        
        // Calculate stats
        const paid = formattedFees.filter(f => f.status === "Paid").reduce((sum, f) => sum + (f.amount || 0), 0);
        const pending = formattedFees.filter(f => f.status === "Pending").reduce((sum, f) => sum + (f.amount || 0), 0);
        const overdue = formattedFees.filter(f => f.status === "Overdue").reduce((sum, f) => sum + (f.amount || 0), 0);
        
        setStats({ 
          total: paid + pending + overdue, 
          paid, 
          pending, 
          overdue 
        });
        
        // If no fees found, maybe show a message or keep empty
        if (formattedFees.length === 0) {
          console.log("No fee records found for this student");
        }
        
      } catch (err) {
        console.log(err);
        // Fallback to old endpoint if new one fails
        try {
          const fallbackRes = await axios.get(
            `http://localhost:3001/api/students/fees/${user_id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const data = fallbackRes.data || [];
          setFees(data);
          
          const paid = data.filter(f => f.status === "Paid").reduce((sum, f) => sum + (f.amount || 0), 0);
          const pending = data.filter(f => f.status === "Pending").reduce((sum, f) => sum + (f.amount || 0), 0);
          const overdue = data.filter(f => f.status === "Overdue").reduce((sum, f) => sum + (f.amount || 0), 0);
          
          setStats({ total: paid + pending + overdue, paid, pending, overdue });
        } catch (fallbackErr) {
          toast.error("Failed to load fees");
        }
      } finally {
        setLoading(false);
      }
    };
    
    if (student_id || user_id) {
      fetchFees();
    }
  }, [student_id, user_id, token]);

  // 🆕 Download Receipt Function
  const handleDownloadReceipt = async (feeId) => {
    try {
      const res = await axios.get(
        `http://localhost:3001/api/student/fee-receipt/${feeId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // You can implement PDF download or show receipt modal
      toast.success("Receipt downloaded!");
      console.log("Receipt data:", res.data);
    } catch (err) {
      toast.error("Failed to download receipt");
    }
  };

  // 🆕 Make Payment Function
  const handleMakePayment = async (feeId) => {
    try {
      // This would integrate with Razorpay/Stripe
      toast.success("Redirecting to payment gateway...");
      // await axios.post('http://localhost:3001/api/student/fee/payment', { fee_id: feeId, payment_method: 'online', transaction_id: 'TXN' + Date.now() });
    } catch (err) {
      toast.error("Payment failed");
    }
  };

  const filteredFees = fees.filter(f => {
    if (filterStatus === "all") return true;
    return f.status === filterStatus;
  });

  const statCards = [
    { label: "Total Fees", value: stats.total, icon: Wallet, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50", trend: null },
    { label: "Paid", value: stats.paid, icon: CheckCircle2, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50", trend: stats.total > 0 ? `${Math.round((stats.paid/stats.total)*100)}%` : "0%" },
    { label: "Pending", value: stats.pending, icon: Clock, color: "from-amber-500 to-orange-600", bg: "bg-amber-50", trend: stats.pending > 0 ? "Due soon" : "Clear" },
    { label: "Overdue", value: stats.overdue, icon: AlertCircle, color: "from-rose-500 to-red-600", bg: "bg-rose-50", trend: stats.overdue > 0 ? "Action needed" : "None" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading fee records...</p>
          <p className="text-gray-400 text-sm">Fetching your payment history ✨</p>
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
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  My Fees
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">View and manage your fee payments</p>
              </div>
            </div>
            
            {/* 🆕 Show total paid amount */}
            <div className="flex items-center gap-3">
              <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200">
                <span className="text-xs text-emerald-600 font-medium">Total Paid: </span>
                <span className="text-sm font-bold text-emerald-700">
                  <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                  {stats.paid.toLocaleString()}
                </span>
              </div>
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
                className={`${stat.bg} p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      <IndianRupee className="w-4 h-4 inline mr-0.5" />
                      {stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center shadow-sm`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                {stat.trend && (
                  <p className={`text-xs mt-2 ${
                    i === 1 ? 'text-emerald-600' : 
                    i === 2 ? (stats.pending > 0 ? 'text-amber-600' : 'text-emerald-600') : 
                    'text-rose-600'
                  }`}>
                    {stat.trend}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Payment Progress */}
        {stats.total > 0 && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6"
          >
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              Payment Progress
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Overall Completion</span>
                  <span className="text-sm font-semibold text-gray-800">
                    {stats.total > 0 ? Math.round((stats.paid / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                    style={{ width: `${stats.total > 0 ? (stats.paid / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Paid: ₹{stats.paid.toLocaleString()}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-amber-500" /> Remaining: ₹{(stats.total - stats.paid).toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filter:</span>
            </div>
            <div className="flex gap-2">
              {["all", "Paid", "Pending", "Overdue"].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    filterStatus === status
                      ? "bg-blue-500 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {status === "all" ? "All" : status}
                </button>
              ))}
            </div>
            <div className="ml-auto text-xs text-gray-400">
              {filteredFees.length} records
            </div>
          </div>
        </div>

        {/* Fee History Table */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        >
          <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-blue-500" />
              Fee History
            </h2>
          </div>
          
          {filteredFees.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-2">No fee records found</p>
              <p className="text-xs text-gray-400">Contact administration for fee details</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50 text-xs text-gray-500">
                  <th className="p-4 text-left font-medium">Date</th>
                  <th className="p-4 text-left font-medium">Description</th>
                  <th className="p-4 text-left font-medium">Amount</th>
                  <th className="p-4 text-left font-medium">Due Date</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-center font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredFees.map((fee, i) => (
                  <motion.tr 
                    key={i} 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition"
                  >
                    <td className="p-4 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {fee.created_at ? new Date(fee.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        }) : 'N/A'}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-700">
                      <div>
                        <p className="font-medium">{fee.description || "Tuition Fee"}</p>
                        {fee.academic_year && (
                          <p className="text-xs text-gray-400">{fee.academic_year}</p>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-sm font-semibold text-gray-800">
                      <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />
                      {fee.amount?.toLocaleString() || 0}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {fee.due_date ? new Date(fee.due_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      }) : '—'}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        fee.status === "Paid" 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : fee.status === "Pending"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}>
                        {fee.status === "Paid" && <CheckCircle2 className="w-3 h-3" />}
                        {fee.status === "Pending" && <Clock className="w-3 h-3" />}
                        {fee.status === "Overdue" && <AlertCircle className="w-3 h-3" />}
                        {fee.status || "Pending"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {fee.status === "Paid" ? (
                          <button 
                            onClick={() => handleDownloadReceipt(fee.fee_id)}
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
                            title="Download Receipt"
                          >
                            <Download size={14} />
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleMakePayment(fee.fee_id)}
                            className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-medium rounded-lg hover:shadow-md transition"
                          >
                            Pay Now
                          </button>
                        )}
                        <button 
                          onClick={() => setSelectedFee(fee)}
                          className="p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition"
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>

        {/* Summary Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Paid: ₹{stats.paid.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Pending: ₹{stats.pending.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
              <span className="text-xs text-gray-600">Overdue: ₹{stats.overdue.toLocaleString()}</span>
            </div>
          </div>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
            Contact Finance →
          </button>
        </motion.div>

        {/* 🆕 Fee Detail Modal */}
        {selectedFee && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedFee(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4">Fee Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Description:</span>
                  <span className="font-medium">{selectedFee.description || "Tuition Fee"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Amount:</span>
                  <span className="font-bold">₹{selectedFee.amount?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className={`font-medium ${
                    selectedFee.status === "Paid" ? "text-emerald-600" : 
                    selectedFee.status === "Pending" ? "text-amber-600" : "text-rose-600"
                  }`}>{selectedFee.status}</span>
                </div>
                {selectedFee.due_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Due Date:</span>
                    <span>{new Date(selectedFee.due_date).toLocaleDateString()}</span>
                  </div>
                )}
                {selectedFee.payment_method && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment Method:</span>
                    <span>{selectedFee.payment_method}</span>
                  </div>
                )}
                {selectedFee.transaction_id && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Transaction ID:</span>
                    <span className="text-xs font-mono">{selectedFee.transaction_id}</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => setSelectedFee(null)}
                className="w-full mt-6 py-2 bg-gray-100 rounded-xl text-gray-700 font-medium hover:bg-gray-200 transition"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default StudentFees;