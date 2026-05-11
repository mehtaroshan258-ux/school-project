import { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";
import { 
    PlusCircle, Search, FileDown, Users, Trash2, ChevronLeft, ChevronRight,
    Mail, BookOpen, Phone, MapPin, Calendar, Award, Briefcase, X, Upload,
    Eye, UserCheck, GraduationCap, Clock, TrendingUp, Pencil, Sparkles,
    CheckCircle2, Layers, Filter, Download
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

function TeachersList() {
    const navigate = useNavigate();

    const [teachers, setTeachers] = useState([]);
    const [editData, setEditData] = useState(null);
    const [search, setSearch] = useState("");
    const [filterSubject, setFilterSubject] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [activeTab, setActiveTab] = useState("profile");
    const [teacherDetails, setTeacherDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState("table");
    const teachersPerPage = 6;

    const [form, setForm] = useState({
        teacher_id: "", name: "", email: "", phone: "",
        subject: "", salary: "", gender: "",
        joining_date: "", qualification: "", experience: "", address: ""
    });

    useEffect(() => {
        if (selectedTeacher) {
            axios.get(`http://localhost:3001/api/teachers/${selectedTeacher}`)
                .then(res => setTeacherDetails(res.data))
                .catch(err => console.log(err));
        }
        setPreview(null);
    }, [selectedTeacher]);

    const fetchTeachers = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:3001/api/teachers");
            setTeachers(res.data.data || []);
        } catch (err) {
            toast.error("Failed to fetch teachers");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeachers();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this teacher?")) return;
        try {
            await axios.delete(`http://localhost:3001/api/teachers/${id}`);
            toast.success("Teacher deleted successfully");
            fetchTeachers();
        } catch (err) {
            toast.error("Failed to delete teacher");
        }
    };

    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [assignData, setAssignData] = useState({
        class_id: "",
        subject_id: "",
        teacher_id: ""
    });

    useEffect(() => {
        axios.get("http://localhost:3001/api/classes")
            .then(res => setClasses(res.data))
            .catch(err => console.log(err));
    }, []);

    const fetchSubjects = (class_id) => {
        axios.get(`http://localhost:3001/api/subjects/${class_id}`)
            .then(res => setSubjects(res.data))
            .catch(err => console.log(err));
    };

    const handleEdit = (teacher) => {
        setEditData({ ...teacher });
        setShowEditModal(true);
    };

    const handleUpdate = async () => {
        try {
            await axios.put(
                `http://localhost:3001/api/teachers/${editData.teacher_id}`,
                {
                    name: editData.name,
                    email: editData.email,
                    subject: editData.subject,
                    phone: editData.phone,
                    qualification: editData.qualification,
                    experience: editData.experience,
                    salary: editData.salary,
                    address: editData.address
                }
            );
            toast.success("Updated Successfully");
            setShowEditModal(false);
            setEditData(null);
            fetchTeachers();
        } catch (err) {
            toast.error("Failed to update teacher");
        }
    };

    const [assignedTeacher, setAssignedTeacher] = useState(null);
    const checkAssignedTeacher = (class_id, subject_id) => {
        axios.get(`http://localhost:3001/api/teachers/assigned/${class_id}/${subject_id}`)
            .then(res => setAssignedTeacher(res.data))
            .catch(() => setAssignedTeacher(null));
    };

    const [assignedList, setAssignedList] = useState([]);
    const fetchAssignedList = (class_id, subject_id) => {
        axios.get(`http://localhost:3001/api/teachers/assigned-list/${class_id}/${subject_id}`)
            .then(res => setAssignedList(res.data))
            .catch(() => setAssignedList([]));
    };

    const exportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredTeachers);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Teachers");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, `teachers_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success("Excel exported successfully");
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.teacher_id || !form.name || !form.email || !form.subject) {
            toast.error("Teacher ID, Name, Email, Subject required");
            return;
        }

        try {
            await axios.post("http://localhost:3001/api/teachers/add", {
                ...form,
                salary: form.salary ? Number(form.salary) : null,
                experience: form.experience ? Number(form.experience) : null
            });

            toast.success("Teacher Added Successfully");
            setShowAddModal(false);
            setForm({
                teacher_id: "", name: "", email: "", phone: "",
                subject: "", salary: "", gender: "",
                joining_date: "", qualification: "", experience: "", address: ""
            });
            fetchTeachers();
        } catch (err) {
            toast.error(err.response?.data?.message || "Server Error");
        }
    };

    const subjects_list = [...new Set(teachers.map(t => t.subject).filter(Boolean))];

    const filteredTeachers = teachers.filter((t) => {
        const matchesSearch = t.name?.toLowerCase().includes(search.toLowerCase()) ||
                             t.email?.toLowerCase().includes(search.toLowerCase()) ||
                             t.subject?.toLowerCase().includes(search.toLowerCase());
        const matchesSubject = filterSubject === "all" || t.subject === filterSubject;
        return matchesSearch && matchesSubject;
    });

    const indexOfLast = currentPage * teachersPerPage;
    const indexOfFirst = indexOfLast - teachersPerPage;
    const currentTeachers = filteredTeachers.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredTeachers.length / teachersPerPage);

    const [openDrawer, setOpenDrawer] = useState(false);
    const [preview, setPreview] = useState(null);

    const handleFile = async (file) => {
        if (!file) return;

        setPreview(URL.createObjectURL(file));

        const formData = new FormData();
        formData.append("photo", file);

        try {
            await axios.post(
                `http://localhost:3001/api/teachers/upload/${selectedTeacher}`,
                formData
            );
            toast.success("Photo Uploaded");
            
            const res = await axios.get(
                `http://localhost:3001/api/teachers/${selectedTeacher}`
            );
            setTeacherDetails(res.data);
        } catch (err) {
            toast.error("Failed to upload photo");
        }
    };

    const [students, setStudents] = useState([]);

    useEffect(() => {
        if (activeTab === "students" && selectedTeacher) {
            axios.get(`http://localhost:3001/api/teachers/students/${selectedTeacher}`)
                .then(res => setStudents(res.data))
                .catch(() => setStudents([]));
        }
    }, [activeTab, selectedTeacher]);

    const [details, setDetails] = useState([]);

    useEffect(() => {
        if (activeTab === "details" && selectedTeacher) {
            axios.get(`http://localhost:3001/api/teachers/details/${selectedTeacher}`)
                .then(res => setDetails(res.data))
                .catch(() => setDetails([]));
        }
    }, [activeTab, selectedTeacher]);

    const [data, setData] = useState([]);

    useEffect(() => {
        const id = localStorage.getItem("user_id");
        axios.get(`http://localhost:3001/api/teachers/dashboard/${id}`)
            .then(res => setData(res.data))
            .catch(err => console.log(err));
    }, []);

    const totalTeachers = teachers.length;
    const activeTeachers = teachers.filter(t => t.status === "Active").length;
    const totalSubjects = subjects_list.length;

    const statCards = [
        { label: "Total Teachers", value: totalTeachers, icon: Users, color: "from-blue-500 to-indigo-600", bg: "bg-blue-50" },
        { label: "Active Teachers", value: activeTeachers, icon: CheckCircle2, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
        { label: "Total Subjects", value: totalSubjects, icon: BookOpen, color: "from-purple-500 to-pink-600", bg: "bg-purple-50" },
        { label: "Avg Experience", value: "5+ yrs", icon: Award, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" }
    ];

    return (
        <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                        <Users className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Teachers Management</h1>
                    <Sparkles className="w-5 h-5 text-amber-400 ml-2" />
                </div>
                <p className="text-gray-500 text-sm ml-13">Manage faculty members and their assignments</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`${card.bg} p-5 rounded-xl border border-gray-100 shadow-sm`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-xs font-medium uppercase">{card.label}</p>
                                    <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
                                </div>
                                <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center`}>
                                    <Icon className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email or subject..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                className="pl-10 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm w-72 focus:ring-2 focus:ring-blue-200 outline-none"
                            />
                        </div>
                        <select
                            value={filterSubject}
                            onChange={(e) => { setFilterSubject(e.target.value); setCurrentPage(1); }}
                            className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm"
                        >
                            <option value="all">All Subjects</option>
                            {subjects_list.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                            <button onClick={() => setViewMode("table")} className={`p-1.5 rounded-md transition ${viewMode === "table" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}><Layers size={14} /></button>
                            <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md transition ${viewMode === "grid" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}><Users size={14} /></button>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button onClick={exportExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                            <FileDown size={16} /> Export
                        </button>
                        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg text-sm font-medium shadow-md hover:shadow-lg">
                            <PlusCircle size={16} /> Add Teacher
                        </button>
                    </div>
                </div>
            </div>

            {/* Teachers Table/Grid */}
            {viewMode === "table" ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Teacher</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Contact</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Subject</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="text-right p-4 text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan="5" className="text-center py-12"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div></td></tr>
                                ) : currentTeachers.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center py-12"><Users size={32} className="text-gray-300 mx-auto mb-2" /><p className="text-gray-500">No teachers found</p></td></tr>
                                ) : (
                                    currentTeachers.map((t) => (
                                        <tr key={t.teacher_id} className="hover:bg-gray-50/50 transition">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
                                                        {t.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <button onClick={() => { setSelectedTeacher(t.teacher_id); setActiveTab("profile"); setOpenDrawer(true); }} className="font-medium text-gray-800 text-sm hover:text-blue-600 hover:underline">
                                                            {t.name}
                                                        </button>
                                                        <p className="text-[10px] text-gray-400">{t.teacher_id}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="p-4">
                                                <div className="flex items-center gap-1 text-sm text-gray-600"><Mail size={12} /><span className="text-xs">{t.email}</span></div>
                                                {t.phone && <div className="flex items-center gap-1 text-xs text-gray-500 mt-1"><Phone size={12} /><span>{t.phone}</span></div>}
                                            </td>

                                            <td className="p-4">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">
                                                    <BookOpen size={12} /> {t.subject}
                                                </span>
                                            </td>

                                            <td className="p-4">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${t.status === "Active" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-gray-50 text-gray-600 border border-gray-200"}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${t.status === "Active" ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                                                    {t.status || "Active"}
                                                </span>
                                            </td>

                                            <td className="p-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button onClick={() => handleEdit(t)} className="p-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100" title="Edit">
                                                        <Pencil size={14} />
                                                    </button>
                                                    <button onClick={() => { setSelectedTeacher(t.teacher_id); setActiveTab("profile"); setOpenDrawer(true); }} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="View">
                                                        <Eye size={14} />
                                                    </button>
                                                    <button onClick={() => handleDelete(t.teacher_id)} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100" title="Delete">
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                            <p className="text-xs text-gray-500">Showing {indexOfFirst + 1}-{Math.min(indexOfLast, filteredTeachers.length)} of {filteredTeachers.length}</p>
                            <div className="flex items-center gap-2">
                                <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (totalPages <= 5) pageNum = i + 1;
                                    else if (currentPage <= 3) pageNum = i + 1;
                                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                    else pageNum = currentPage - 2 + i;
                                    return <button key={i} onClick={() => setCurrentPage(pageNum)} className={`w-8 h-8 rounded-lg text-sm font-medium ${currentPage === pageNum ? "bg-blue-500 text-white" : "text-gray-600 hover:bg-gray-100"}`}>{pageNum}</button>;
                                })}
                                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} /></button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {loading ? <div className="col-span-full text-center py-12"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div> :
                     currentTeachers.length === 0 ? <div className="col-span-full text-center py-12"><Users size={32} className="text-gray-300 mx-auto mb-2" /><p className="text-gray-500">No teachers found</p></div> :
                     currentTeachers.map((t) => (
                        <motion.div key={t.teacher_id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-xl font-bold">{t.name?.charAt(0).toUpperCase()}</div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-800">{t.name}</h3>
                                    <p className="text-sm text-indigo-600">{t.subject}</p>
                                    <p className="text-xs text-gray-400">{t.email}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => handleEdit(t)} className="flex-1 py-2 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-100"><Pencil size={14} className="inline mr-1" />Edit</button>
                                <button onClick={() => { setSelectedTeacher(t.teacher_id); setActiveTab("profile"); setOpenDrawer(true); }} className="flex-1 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100"><Eye size={14} className="inline mr-1" />View</button>
                                <button onClick={() => handleDelete(t.teacher_id)} className="flex-1 py-2 bg-rose-50 text-rose-700 rounded-lg text-sm font-medium hover:bg-rose-100"><Trash2 size={14} className="inline mr-1" />Delete</button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Add Teacher Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
                            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                                <h2 className="font-semibold text-gray-800 flex items-center gap-2"><PlusCircle size={18} className="text-blue-500" />Add New Teacher</h2>
                                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="text-xs text-gray-500 mb-1 block">Teacher ID *</label><input name="teacher_id" placeholder="e.g., T001" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Full Name *</label><input name="name" placeholder="Enter full name" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Email *</label><input name="email" type="email" placeholder="teacher@example.com" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Phone</label><input name="phone" placeholder="Phone number" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Subject *</label><input name="subject" placeholder="e.g., Mathematics" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Salary</label><input name="salary" type="number" placeholder="Amount" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Gender</label><select name="gender" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Joining Date</label><input type="date" name="joining_date" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Qualification</label><input name="qualification" placeholder="e.g., M.Sc, B.Ed" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Experience (Years)</label><input name="experience" type="number" placeholder="Years of experience" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                    <div className="col-span-2"><label className="text-xs text-gray-500 mb-1 block">Address</label><textarea name="address" placeholder="Enter address" onChange={handleChange} rows={2} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 rounded-xl border text-gray-600">Cancel</button>
                                    <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium">Add Teacher</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Teacher Modal */}
            <AnimatePresence>
                {showEditModal && editData && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowEditModal(false)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
                            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                                <h2 className="font-semibold text-gray-800 flex items-center gap-2"><Pencil size={18} className="text-amber-500" />Edit Teacher</h2>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                            </div>

                            <div className="p-6 space-y-4">
                                <div><label className="text-xs text-gray-500 mb-1 block">Full Name *</label><input value={editData.name || ''} onChange={e => setEditData({...editData, name: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Email *</label><input value={editData.email || ''} onChange={e => setEditData({...editData, email: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Subject *</label><input value={editData.subject || ''} onChange={e => setEditData({...editData, subject: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Phone</label><input value={editData.phone || ''} onChange={e => setEditData({...editData, phone: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Qualification</label><input value={editData.qualification || ''} onChange={e => setEditData({...editData, qualification: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Experience (Years)</label><input type="number" value={editData.experience || ''} onChange={e => setEditData({...editData, experience: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Salary</label><input type="number" value={editData.salary || ''} onChange={e => setEditData({...editData, salary: e.target.value})} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                                <div><label className="text-xs text-gray-500 mb-1 block">Address</label><textarea value={editData.address || ''} onChange={e => setEditData({...editData, address: e.target.value})} rows={2} className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" /></div>
                            </div>

                            <div className="flex gap-3 p-6 pt-0">
                                <button onClick={() => setShowEditModal(false)} className="flex-1 py-2.5 rounded-xl border text-gray-600">Cancel</button>
                                <button onClick={handleUpdate} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium">Update Teacher</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Teacher Details Drawer */}
            <AnimatePresence>
                {openDrawer && (
                    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25 }} className="fixed top-0 right-0 w-full max-w-[450px] h-full bg-white shadow-2xl z-50 overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="font-semibold text-gray-800">Teacher Details</h2>
                            <button onClick={() => { setOpenDrawer(false); setSelectedTeacher(null); setPreview(null); }} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
                        </div>

                        <div className="flex gap-1 px-4 py-3 border-b border-gray-100">
                            {[{ id: "profile", label: "Profile", icon: UserCheck }, { id: "assign", label: "Assign", icon: BookOpen }, { id: "students", label: "Students", icon: Users }, { id: "details", label: "Details", icon: TrendingUp }].map(tab => { const Icon = tab.icon; return <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === tab.id ? "bg-blue-500 text-white" : "text-gray-600 hover:bg-gray-100"}`}><Icon size={14} />{tab.label}</button>; })}
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {activeTab === "profile" && teacherDetails && (
                                <div className="space-y-6">
                                    <div className="flex flex-col items-center">
                                        <div className="relative group">
                                            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-blue-100 shadow-md">
                                                {preview ? <img src={preview} className="w-full h-full object-cover" /> : teacherDetails?.photo ? <img src={`http://localhost:3001/uploads/${teacherDetails.photo}`} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-3xl font-medium">{teacherDetails?.name?.charAt(0).toUpperCase()}</div>}
                                            </div>
                                            <button onClick={() => document.getElementById("fileInput").click()} className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full text-white shadow-md hover:bg-blue-600"><Upload size={14} /></button>
                                            <input id="fileInput" type="file" hidden accept="image/*" onChange={(e) => handleFile(e.target.files[0])} />
                                        </div>
                                        <h3 className="font-semibold text-gray-800 mt-3">{teacherDetails?.name}</h3>
                                        <p className="text-sm text-gray-500">{teacherDetails?.email}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><span className="text-xs text-gray-500">Teacher ID</span><span className="text-sm font-medium">{teacherDetails.teacher_id}</span></div>
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><span className="text-xs text-gray-500">Subject</span><span className="text-sm font-medium">{teacherDetails.subject}</span></div>
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><span className="text-xs text-gray-500">Phone</span><span className="text-sm font-medium">{teacherDetails.phone || "—"}</span></div>
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><span className="text-xs text-gray-500">Salary</span><span className="text-sm font-medium">₹ {teacherDetails.salary || "—"}</span></div>
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><span className="text-xs text-gray-500">Qualification</span><span className="text-sm font-medium">{teacherDetails.qualification || "—"}</span></div>
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"><span className="text-xs text-gray-500">Experience</span><span className="text-sm font-medium">{teacherDetails.experience ? `${teacherDetails.experience} years` : "—"}</span></div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "assign" && (
                                <div className="space-y-4">
                                    <h3 className="font-medium text-gray-800">Assign Class & Subject</h3>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Select Class</label><select className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" onChange={(e) => { setAssignData({ ...assignData, class_id: e.target.value }); fetchSubjects(e.target.value); }}><option value="">Select Class</option>{classes.map(c => <option key={c.class_id} value={c.class_id}>Class {c.class_name}</option>)}</select></div>
                                    <div><label className="text-xs text-gray-500 mb-1 block">Select Subject</label><select className="w-full p-2.5 rounded-xl bg-gray-50 border text-sm" onChange={(e) => setAssignData({ ...assignData, subject_id: e.target.value })}><option value="">Select Subject</option>{subjects.map(s => <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>)}</select></div>
                                    <button onClick={async () => { if (!assignData.class_id || !assignData.subject_id) { toast.error("Please select class and subject"); return; } try { await axios.post("http://localhost:3001/api/teachers/assign-class", { ...assignData, teacher_id: selectedTeacher }); toast.success("Assigned Successfully"); } catch (err) { toast.error("Failed to assign"); } }} className="w-full py-2.5 bg-emerald-500 text-white rounded-xl font-medium text-sm hover:bg-emerald-600">Assign</button>
                                </div>
                            )}

                            {activeTab === "students" && (
                                <div><h3 className="font-medium text-gray-800 mb-4">Assigned Students</h3>{students.length === 0 ? <p className="text-gray-500 text-center py-8">No students assigned</p> : <div className="grid gap-3">{students.map(s => <div key={s.student_id} className="p-3 bg-gray-50 rounded-xl"><p className="font-medium text-gray-800">{s.name}</p><p className="text-xs text-gray-500">{s.email}</p></div>)}</div>}</div>
                            )}

                            {activeTab === "details" && (
                                <div className="space-y-4"><h3 className="font-medium text-gray-800 mb-2">Dashboard Overview</h3>{details.length === 0 ? <p className="text-gray-500 text-center py-8">No data available</p> : <><div className="p-4 bg-blue-50 rounded-xl"><h4 className="font-medium text-gray-800 mb-2">Assigned Classes</h4>{details.map((d, i) => <div key={i} className="flex justify-between py-1 text-sm"><span>Class {d.class_name}</span><span className="text-blue-600">{d.subject_name}</span></div>)}</div><div className="p-4 bg-emerald-50 rounded-xl"><h4 className="font-medium text-gray-800 mb-2">Attendance</h4><div className="flex justify-between text-sm"><span>Present</span><span className="text-emerald-600">85%</span></div><div className="flex justify-between text-sm"><span>Absent</span><span className="text-rose-600">15%</span></div></div><div className="p-4 bg-amber-50 rounded-xl"><h4 className="font-medium text-gray-800 mb-2">Progress</h4><div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-amber-500 h-2.5 rounded-full w-[70%]"></div></div><p className="text-sm mt-2">70% syllabus completed</p></div></>}</div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default TeachersList;