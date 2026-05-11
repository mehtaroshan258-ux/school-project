import { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";
import {
    PlusCircle,
    Search,
    Users,
    FileDown,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Mail,
    Phone,
    GraduationCap,
    Eye,
    X,
    Calendar,
    MapPin,
    User,
    BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

function StudentList() {
    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [classes, setClasses] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [form, setForm] = useState({
        student_id: "", name: "", email: "", phone: "",
        gender: "", dob: "", class_id: "",
        address: "", guardian_name: "", guardian_phone: ""
    });

    const studentsPerPage = 8;

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:3001/api/students");
            setStudents(res.data.data || []);
        } catch (err) {
            toast.error("Failed to fetch students");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();

        axios.get("http://localhost:3001/api/classes")
            .then(res => setClasses(res.data))
            .catch(err => console.log(err));
    }, []);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:3001/api/students/${id}`);
            toast.success("Student deleted successfully");
            setShowDeleteConfirm(null);
            fetchStudents();
        } catch (err) {
            toast.error("Failed to delete student");
        }
    };

    const exportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(students);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, `students_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success("Excel exported successfully");
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.student_id || !form.name || !form.email || !form.class_id) {
            toast.error("Student ID, Name, Email, Class required");
            return;
        }

        try {
            await axios.post("http://localhost:3001/api/students/add", form);
            toast.success("Student Added Successfully");
            setShowAddModal(false);
            setForm({
                student_id: "", name: "", email: "", phone: "",
                gender: "", dob: "", class_id: "",
                address: "", guardian_name: "", guardian_phone: ""
            });
            fetchStudents();
        } catch (err) {
            toast.error(err.response?.data?.message || "Error adding student");
        }
    };

    const filteredStudents = students.filter((s) =>
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase()) ||
        s.student_id?.toLowerCase().includes(search.toLowerCase())
    );

    const indexOfLast = currentPage * studentsPerPage;
    const indexOfFirst = indexOfLast - studentsPerPage;
    const currentStudents = filteredStudents.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

    const totalStudents = students.length;
    const maleStudents = students.filter(s => s.gender === "Male").length;
    const femaleStudents = students.filter(s => s.gender === "Female").length;

    return (
        <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                        <Users className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Students Management</h1>
                </div>
                <p className="text-gray-500 text-sm ml-13">Manage enrolled students and their information</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Total Students</p>
                            <p className="text-2xl font-bold text-gray-800 mt-1">{totalStudents}</p>
                        </div>
                        <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-emerald-600" />
                        </div>
                    </div>
                </motion.div>
                
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Male Students</p>
                            <p className="text-2xl font-bold text-blue-600 mt-1">{maleStudents}</p>
                        </div>
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                        </div>
                    </div>
                </motion.div>
                
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Female Students</p>
                            <p className="text-2xl font-bold text-pink-600 mt-1">{femaleStudents}</p>
                        </div>
                        <div className="w-10 h-10 bg-pink-50 rounded-lg flex items-center justify-center">
                            <User className="w-5 h-5 text-pink-600" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, email or ID..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="pl-10 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm w-72 focus:ring-2 focus:ring-emerald-200 outline-none transition"
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={exportExcel}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                        >
                            <FileDown size={16} />
                            Export Excel
                        </button>

                        <button
                            onClick={() => setShowAddModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition"
                        >
                            <PlusCircle size={16} />
                            Add Student
                        </button>
                    </div>
                </div>
            </div>

            {/* Students Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                                <th className="text-right p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-12">
                                        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                                    </td>
                                </tr>
                            ) : currentStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-12">
                                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Users size={24} className="text-gray-400" />
                                        </div>
                                        <p className="text-gray-500">No students found</p>
                                    </td>
                                </tr>
                            ) : (
                                currentStudents.map((s) => (
                                    <tr key={s.student_id} className="hover:bg-gray-50/50 transition">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-medium">
                                                    {s.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <button
                                                        onClick={() => navigate(`/student/${s.student_id}`)}
                                                        className="font-medium text-gray-800 text-sm hover:text-emerald-600 hover:underline transition"
                                                    >
                                                        {s.name}
                                                    </button>
                                                    <p className="text-[10px] text-gray-400">{s.student_id}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="p-4">
                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                <Mail size={12} />
                                                <span className="text-xs">{s.email}</span>
                                            </div>
                                            {s.phone && (
                                                <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                                    <Phone size={12} />
                                                    <span>{s.phone}</span>
                                                </div>
                                            )}
                                        </td>

                                        <td className="p-4">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
                                                <BookOpen size={12} />
                                                {s.class_id || "Not Assigned"}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                                s.gender === "Male" 
                                                    ? "bg-blue-50 text-blue-700" 
                                                    : s.gender === "Female"
                                                        ? "bg-pink-50 text-pink-700"
                                                        : "bg-gray-50 text-gray-600"
                                            }`}>
                                                {s.gender || "—"}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => navigate(`/student/${s.student_id}`)}
                                                    className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition"
                                                    title="View Details"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setShowDeleteConfirm(s)}
                                                    className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition"
                                                    title="Delete"
                                                >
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
                        <p className="text-xs text-gray-500">
                            Showing {indexOfFirst + 1}-{Math.min(indexOfLast, filteredStudents.length)} of {filteredStudents.length} students
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(p => p - 1)}
                                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                            >
                                <ChevronLeft size={16} className="text-gray-600" />
                            </button>
                            
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) {
                                    pageNum = i + 1;
                                } else if (currentPage <= 3) {
                                    pageNum = i + 1;
                                } else if (currentPage >= totalPages - 2) {
                                    pageNum = totalPages - 4 + i;
                                } else {
                                    pageNum = currentPage - 2 + i;
                                }
                                
                                return (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                                            currentPage === pageNum
                                                ? "bg-emerald-500 text-white"
                                                : "text-gray-600 hover:bg-gray-100"
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(p => p + 1)}
                                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                            >
                                <ChevronRight size={16} className="text-gray-600" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Add Student Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setShowAddModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                                    <PlusCircle size={18} className="text-emerald-500" />
                                    Add New Student
                                </h2>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <X size={18} className="text-gray-500" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Student ID *</label>
                                        <input name="student_id" placeholder="e.g., S001" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Full Name *</label>
                                        <input name="name" placeholder="Enter full name" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Email *</label>
                                        <input name="email" type="email" placeholder="student@example.com" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                                        <input name="phone" placeholder="Phone number" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Gender</label>
                                        <select name="gender" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm">
                                            <option value="">Select Gender</option>
                                            <option>Male</option>
                                            <option>Female</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Date of Birth</label>
                                        <input type="date" name="dob" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Class *</label>
                                        <select name="class_id" onChange={handleChange} required className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm">
                                            <option value="">Select Class</option>
                                            {classes.map(c => (
                                                <option key={c.class_id} value={c.class_id}>
                                                    Class {c.class_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Guardian Name</label>
                                        <input name="guardian_name" placeholder="Parent/Guardian name" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 mb-1 block">Guardian Phone</label>
                                        <input name="guardian_phone" placeholder="Guardian contact" onChange={handleChange} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-xs text-gray-500 mb-1 block">Address</label>
                                        <textarea name="address" placeholder="Enter address" onChange={handleChange} rows={2} className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-emerald-200 outline-none text-sm" />
                                    </div>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium text-sm shadow-md hover:shadow-lg transition"
                                    >
                                        Add Student
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {showDeleteConfirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setShowDeleteConfirm(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Trash2 size={24} className="text-rose-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800 text-center mb-2">Delete Student</h3>
                            <p className="text-gray-500 text-sm text-center mb-6">
                                Are you sure you want to delete "{showDeleteConfirm.name}"? This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteConfirm(null)}
                                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(showDeleteConfirm.student_id)}
                                    className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-medium text-sm hover:bg-rose-600 transition"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default StudentList;