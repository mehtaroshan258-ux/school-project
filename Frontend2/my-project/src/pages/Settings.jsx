import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, School, Calendar, Bell, Shield, Save, Sparkles, Globe, Mail, Phone, MapPin } from "lucide-react";
import toast from "react-hot-toast";

function Settings() {
    const [settings, setSettings] = useState({
        school_name: "Learnify Academy",
        school_code: "LRN2025",
        academic_year: "2025-26",
        principal_name: "Dr. Roshan Mehta",
        email: "info@learnify.com",
        phone: "+91 98765 43210",
        address: "Saket Nagar, Bhopal, MP",
        website: "www.learnify.com",
        timezone: "Asia/Kolkata",
        date_format: "DD/MM/YYYY",
        notification_email: true,
        notification_sms: false,
        allow_registration: true
    });

    const [activeTab, setActiveTab] = useState("general");

    const handleSave = () => {
        toast.success("Settings saved successfully!");
    };

    const tabs = [
        { id: "general", label: "General", icon: School },
        { id: "academic", label: "Academic", icon: Calendar },
        { id: "notifications", label: "Notifications", icon: Bell },
        { id: "security", label: "Security", icon: Shield }
    ];

    return (
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-gray-500 to-gray-700 rounded-xl flex items-center justify-center shadow-md">
                        <Settings className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
                    <Sparkles className="w-5 h-5 text-amber-400 ml-2" />
                </div>
                <p className="text-gray-500 text-sm ml-13">Configure system preferences</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition border-b-2 -mb-[2px] ${
                                activeTab === tab.id
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            <Icon size={16} /> {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                {activeTab === "general" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                        <h3 className="font-semibold text-gray-800 mb-4">General Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div><label className="text-xs text-gray-500 mb-1 block">School Name</label><input value={settings.school_name} onChange={e => setSettings({...settings, school_name: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">School Code</label><input value={settings.school_code} onChange={e => setSettings({...settings, school_code: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">Principal Name</label><input value={settings.principal_name} onChange={e => setSettings({...settings, principal_name: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">Email</label><input type="email" value={settings.email} onChange={e => setSettings({...settings, email: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">Phone</label><input value={settings.phone} onChange={e => setSettings({...settings, phone: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">Website</label><input value={settings.website} onChange={e => setSettings({...settings, website: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            <div className="md:col-span-2"><label className="text-xs text-gray-500 mb-1 block">Address</label><textarea value={settings.address} onChange={e => setSettings({...settings, address: e.target.value})} rows={2} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                        </div>
                    </motion.div>
                )}

                {activeTab === "academic" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                        <h3 className="font-semibold text-gray-800 mb-4">Academic Settings</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div><label className="text-xs text-gray-500 mb-1 block">Academic Year</label><select value={settings.academic_year} onChange={e => setSettings({...settings, academic_year: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm"><option>2024-25</option><option>2025-26</option><option>2026-27</option></select></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">Date Format</label><select value={settings.date_format} onChange={e => setSettings({...settings, date_format: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm"><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></div>
                            <div><label className="text-xs text-gray-500 mb-1 block">Timezone</label><select value={settings.timezone} onChange={e => setSettings({...settings, timezone: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm"><option>Asia/Kolkata</option><option>Asia/Dubai</option><option>Europe/London</option><option>America/New_York</option></select></div>
                        </div>
                    </motion.div>
                )}

                {activeTab === "notifications" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                        <h3 className="font-semibold text-gray-800 mb-4">Notification Preferences</h3>
                        <div className="space-y-3">
                            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer">
                                <span className="text-sm text-gray-700">Email Notifications</span>
                                <input type="checkbox" checked={settings.notification_email} onChange={e => setSettings({...settings, notification_email: e.target.checked})} className="w-5 h-5 text-blue-600 rounded" />
                            </label>
                            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer">
                                <span className="text-sm text-gray-700">SMS Notifications</span>
                                <input type="checkbox" checked={settings.notification_sms} onChange={e => setSettings({...settings, notification_sms: e.target.checked})} className="w-5 h-5 text-blue-600 rounded" />
                            </label>
                        </div>
                    </motion.div>
                )}

                {activeTab === "security" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                        <h3 className="font-semibold text-gray-800 mb-4">Security Settings</h3>
                        <div className="space-y-3">
                            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl cursor-pointer">
                                <span className="text-sm text-gray-700">Allow Public Registration</span>
                                <input type="checkbox" checked={settings.allow_registration} onChange={e => setSettings({...settings, allow_registration: e.target.checked})} className="w-5 h-5 text-blue-600 rounded" />
                            </label>
                            <button className="w-full p-3 bg-amber-50 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-100 transition">Change Password Policy</button>
                            <button className="w-full p-3 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition">Two-Factor Authentication Settings</button>
                        </div>
                    </motion.div>
                )}

                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                    <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition">
                        <Save size={16} /> Save Settings
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;