import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { 
  Bell, Sparkles, CheckCircle2, AlertCircle, Info, 
  Megaphone, Calendar, Clock, Filter, CheckCheck, Trash2,
  Mail, Award, FileText, Users
} from "lucide-react";
import toast from "react-hot-toast";

function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [selectedNotification, setSelectedNotification] = useState(null);
  
  const student_id = localStorage.getItem("student_id") || "S1";
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get(
          `http://localhost:3001/api/student/my-notifications/${student_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setNotifications(res.data || []);
      } catch (err) {
        console.log(err);
        // Fallback dummy data
        setNotifications([
          { id: 1, message: "School will remain closed on 25th April for Holiday", created_at: "2026-04-20T10:00:00", is_read: 0, is_new: 1, type: "announcement" },
          { id: 2, message: "Parent-Teacher Meeting scheduled on 30th April", created_at: "2026-04-19T14:30:00", is_read: 0, is_new: 1, type: "event" },
          { id: 3, message: "Your Math assignment has been graded", created_at: "2026-04-18T09:15:00", is_read: 1, is_new: 0, type: "academic" },
          { id: 4, message: "Fee payment due date extended to 5th May", created_at: "2026-04-17T11:00:00", is_read: 1, is_new: 0, type: "fee" },
          { id: 5, message: "Annual Sports Day registration open", created_at: "2026-04-16T08:00:00", is_read: 0, is_new: 1, type: "event" }
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchNotifications();
  }, [student_id]);

  const getNotificationIcon = (type) => {
    const icons = {
      announcement: Megaphone,
      event: Calendar,
      academic: Award,
      fee: FileText,
      general: Bell
    };
    return icons[type] || Bell;
  };

  const getNotificationColor = (type) => {
    const colors = {
      announcement: "from-blue-500 to-cyan-600",
      event: "from-purple-500 to-pink-600",
      academic: "from-emerald-500 to-teal-600",
      fee: "from-amber-500 to-orange-600",
      general: "from-gray-500 to-slate-600"
    };
    return colors[type] || colors.general;
  };

  const filteredNotifications = notifications.filter(n => {
    if (filterType === "all") return true;
    if (filterType === "unread") return n.is_new === 1 || n.is_read === 0;
    if (filterType === "read") return n.is_read === 1;
    return n.type === filterType;
  });

  const unreadCount = notifications.filter(n => n.is_new === 1 || n.is_read === 0).length;

  const markAsRead = async (id) => {
    try {
      // Update locally
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, is_read: 1, is_new: 0 } : n
      ));
      toast.success("Marked as read");
      
      // API call (if you have endpoint)
      // await axios.put(`http://localhost:3001/api/notifications/${id}/read`);
    } catch (err) {
      toast.error("Failed to update");
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: 1, is_new: 0 })));
    toast.success("All notifications marked as read");
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success("Notification deleted");
  };

  const stats = [
    { label: "Total", value: notifications.length, icon: Bell, color: "from-blue-500 to-indigo-600" },
    { label: "Unread", value: unreadCount, icon: AlertCircle, color: "from-rose-500 to-red-600" },
    { label: "Announcements", value: notifications.filter(n => n.type === "announcement").length, icon: Megaphone, color: "from-purple-500 to-pink-600" },
    { label: "Events", value: notifications.filter(n => n.type === "event").length, icon: Calendar, color: "from-emerald-500 to-teal-600" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading notifications...</p>
          <p className="text-gray-400 text-sm">Fetching your updates 🔔</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  Notifications
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h1>
                <p className="text-gray-500 text-sm mt-1">Stay updated with school announcements</p>
              </div>
            </div>
            
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                <CheckCheck size={16} />
                Mark All as Read
              </button>
            )}
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Filter:</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {["all", "unread", "read", "announcement", "event", "academic", "fee"].map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition capitalize ${
                    filterType === type ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="ml-auto text-xs text-gray-400">
              {filteredNotifications.length} notifications
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="space-y-3"
        >
          {filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No notifications</p>
              <p className="text-gray-400 text-sm mt-1">You're all caught up! 🎉</p>
            </div>
          ) : (
            filteredNotifications.map((notif, i) => {
              const Icon = getNotificationIcon(notif.type);
              const colorClass = getNotificationColor(notif.type);
              const isUnread = notif.is_new === 1 || notif.is_read === 0;
              
              return (
                <motion.div
                  key={notif.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={`bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition cursor-pointer ${
                    isUnread ? 'border-l-4 border-l-blue-500' : 'border-gray-100'
                  }`}
                  onClick={() => {
                    setSelectedNotification(notif);
                    if (isUnread) markAsRead(notif.id);
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 bg-gradient-to-br ${colorClass} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <p className={`${isUnread ? 'font-semibold text-gray-800' : 'text-gray-700'}`}>
                          {notif.message}
                        </p>
                        {isUnread && (
                          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(notif.created_at).toLocaleString()}
                        </span>
                        {notif.type && (
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">
                            {notif.type}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {isUnread && (
                        <button
                          onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition"
                          title="Mark as read"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                        className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>

        {/* Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-gray-500">
              Notifications are automatically cleared after 30 days
            </span>
          </div>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
            View All →
          </button>
        </motion.div>

        {/* Notification Detail Modal */}
        {selectedNotification && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedNotification(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${getNotificationColor(selectedNotification.type)} rounded-xl flex items-center justify-center`}>
                  {(() => {
                    const Icon = getNotificationIcon(selectedNotification.type);
                    return <Icon className="w-6 h-6 text-white" />;
                  })()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 capitalize">{selectedNotification.type || "Notification"}</h3>
                  <p className="text-xs text-gray-500">
                    {new Date(selectedNotification.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              
              <p className="text-gray-700 text-lg mb-4">{selectedNotification.message}</p>
              
              <button
                onClick={() => setSelectedNotification(null)}
                className="w-full py-2.5 bg-gray-100 rounded-xl text-gray-700 font-medium hover:bg-gray-200 transition"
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

export default StudentNotifications;