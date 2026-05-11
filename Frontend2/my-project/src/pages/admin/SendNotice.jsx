import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    Send, Mail, Users, GraduationCap, Sparkles, 
    CheckCircle2, Layers
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function SendNotice() {
    const [form, setForm] = useState({
        subject: '',
        message: '',
        recipientType: 'all_teachers',
        specificEmail: '',
        classId: ''
    });
    const [loading, setLoading] = useState(false);
    const [classes, setClasses] = useState([]);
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
            console.log("Failed to load classes");
        }
    };

    const handleSend = async () => {
        if (!form.subject || !form.message) {
            toast.error('Please fill subject and message');
            return;
        }

        if (form.recipientType === 'specific' && !form.specificEmail) {
            toast.error('Please enter email address');
            return;
        }

        if (form.recipientType === 'class' && !form.classId) {
            toast.error('Please select a class');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                subject: form.subject,
                message: form.message,
                recipientType: form.recipientType,
                specificEmail: form.specificEmail || undefined,
                classId: form.classId || undefined
            };

            const res = await axios.post(
                'http://localhost:3001/api/email/send-notice',
                payload,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success(res.data.message || 'Notice sent successfully! 📧');
            setForm({ subject: '', message: '', recipientType: 'all_teachers', specificEmail: '', classId: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send notice');
        } finally {
            setLoading(false);
        }
    };

    const recipientOptions = [
        { value: 'all_teachers', label: 'All Teachers', icon: GraduationCap, color: 'emerald', desc: 'Send to all teaching staff' },
        { value: 'all_students', label: 'All Students', icon: Users, color: 'blue', desc: 'Send to all students' },
        { value: 'class', label: 'Specific Class', icon: Layers, color: 'amber', desc: 'Send to students of a class' },
        { value: 'specific', label: 'Specific Email', icon: Mail, color: 'purple', desc: 'Send to one email address' }
    ];

    return (
        <div className="p-6 lg:p-8 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                        <Send className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            Send Notice
                            <Sparkles className="w-5 h-5 text-amber-400" />
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">Send email notices to teachers and students</p>
                    </div>
                </div>
            </motion.div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                {/* Recipient Type Selection */}
                <div className="mb-6">
                    <label className="text-sm font-medium text-gray-700 mb-3 block">Send To</label>
                    <div className="grid grid-cols-2 gap-3">
                        {recipientOptions.map(option => {
                            const Icon = option.icon;
                            return (
                                <button
                                    key={option.value}
                                    onClick={() => setForm({ ...form, recipientType: option.value })}
                                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                                        form.recipientType === option.value
                                            ? `border-${option.color}-500 bg-${option.color}-50 shadow-sm`
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 bg-${option.color}-100 rounded-lg flex items-center justify-center`}>
                                            <Icon className={`w-5 h-5 text-${option.color}-600`} />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800">{option.label}</p>
                                            <p className="text-xs text-gray-500">{option.desc}</p>
                                        </div>
                                        {form.recipientType === option.value && (
                                            <CheckCircle2 className={`w-5 h-5 text-${option.color}-500 ml-auto`} />
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Specific Email (if selected) */}
                {form.recipientType === 'specific' && (
                    <div className="mb-4">
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Recipient Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="email"
                                placeholder="teacher@learnify.com"
                                value={form.specificEmail}
                                onChange={e => setForm({ ...form, specificEmail: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 outline-none"
                            />
                        </div>
                    </div>
                )}

                {/* Class Selection (if selected) */}
                {form.recipientType === 'class' && (
                    <div className="mb-4">
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Select Class</label>
                        <select
                            value={form.classId}
                            onChange={e => setForm({ ...form, classId: e.target.value })}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 outline-none"
                        >
                            <option value="">Select Class</option>
                            {classes.map(c => (
                                <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Subject */}
                <div className="mb-4">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Subject</label>
                    <input
                        type="text"
                        placeholder="Enter notice subject..."
                        value={form.subject}
                        onChange={e => setForm({ ...form, subject: e.target.value })}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 outline-none"
                    />
                </div>

                {/* Message */}
                <div className="mb-6">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Message</label>
                    <textarea
                        rows={6}
                        placeholder="Write your notice message here..."
                        value={form.message}
                        onChange={e => setForm({ ...form, message: e.target.value })}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 outline-none resize-none"
                    />
                </div>

                {/* Send Button */}
                <button
                    onClick={handleSend}
                    disabled={loading}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> 
                            Sending...
                        </>
                    ) : (
                        <>
                            <Send size={18} /> Send Notice
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

export default SendNotice;