import React, { useEffect } from 'react';
import { useTeacher } from '../../context/TeacherContext';
import { motion } from 'framer-motion';
import { Bell, Megaphone, Calendar, Award, FileText } from 'lucide-react';

function TeacherNotifications() {
  const { notifications, fetchNotifications, loading } = useTeacher();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getIcon = (type) => {
    const icons = { announcement: Megaphone, event: Calendar, academic: Award, fee: FileText };
    const Icon = icons[type] || Bell;
    return <Icon size={18} />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Bell className="w-8 h-8 text-emerald-600" />
            Notifications
          </h1>
          <p className="text-gray-600 mt-2">Stay updated with announcements</p>
        </motion.div>

        <div className="space-y-3">
          {notifications?.map((notif) => (
            <motion.div key={notif.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="bg-white rounded-xl p-4 shadow-sm border">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1">
                  <p className="text-gray-800">{notif.message}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(notif.created_at).toLocaleString()}</p>
                </div>
                {notif.is_new && <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TeacherNotifications;