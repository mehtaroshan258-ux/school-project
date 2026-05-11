import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Pencil, 
    Trash2, 
    Save, 
    Shield, 
    Search, 
    Plus,
    X,
    ChevronLeft,
    ChevronRight,
    Users,
    Key,
    AlertCircle,
    Sparkles,
    Crown,
    CheckCircle2,
    Lock,
    Download,
    Filter,
    Eye,
    Grid,
    List,
    Briefcase,
    GraduationCap
} from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function Roles() {
    const [roles, setRoles] = useState([]);
    const [roleid, setRoleId] = useState("");
    const [rolename, setRoleName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null);
    const [viewMode, setViewMode] = useState("grid");
    const rowsPerPage = 6;

    const fetchRoles = async () => {
        try {
            const res = await axios.get("http://localhost:3001/api/roles");
            setRoles(res.data);
        } catch (err) {
            toast.error("Failed to fetch roles");
        }
    };

    useEffect(() => { 
        fetchRoles(); 
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!roleid.trim() || !rolename.trim()) {
            toast.error("Please fill all fields");
            return;
        }
        
        setLoading(true);
        try {
            await axios.post("http://localhost:3001/api/roles/add", { 
                roleid: roleid.trim(), 
                rolename: rolename.trim() 
            });
            setRoleId(""); 
            setRoleName("");
            setShowAddModal(false);
            toast.success("Role added successfully");
            fetchRoles();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to add role");
        } finally {
            setLoading(false);
        }
    };

    const deleteRole = async (id) => {
        try {
            await axios.delete(`http://localhost:3001/api/roles/${id}`);
            toast.success("Role deleted successfully");
            setShowDeleteConfirm(null);
            fetchRoles();
        } catch (err) {
            toast.error("Failed to delete role");
        }
    };

    const startEdit = (role) => {
        setEditingId(role.roleid);
        setEditName(role.rolename);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditName("");
    };

    const saveEdit = async (id) => {
        if (!editName.trim()) {
            toast.error("Role name cannot be empty");
            return;
        }
        
        try {
            await axios.put(`http://localhost:3001/api/roles/${id}`, { 
                rolename: editName.trim() 
            });
            setEditingId(null);
            toast.success("Role updated successfully");
            fetchRoles();
        } catch (err) {
            toast.error("Failed to update role");
        }
    };

    const exportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredRoles);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Roles");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, `roles_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success("Excel exported successfully");
    };

    const handleView = (role) => {
        setSelectedRole(role);
        setShowViewModal(true);
    };

    const filteredRoles = roles.filter(r =>
        r.rolename.toLowerCase().includes(search.toLowerCase()) ||
        r.roleid.toLowerCase().includes(search.toLowerCase())
    );

    const startIndex = (page - 1) * rowsPerPage;
    const paginatedRoles = filteredRoles.slice(startIndex, startIndex + rowsPerPage);
    const totalPages = Math.ceil(filteredRoles.length / rowsPerPage);

    // Stats
    const totalRoles = roles.length;
    const uniqueRoles = [...new Set(roles.map(r => r.roleid))].length;
    const systemRoles = roles.filter(r => ['Admin', 'Teacher', 'Student', 'Parent'].includes(r.rolename)).length;

    const roleColors = {
        Admin: "from-red-500 to-rose-600",
        Teacher: "from-emerald-500 to-teal-600",
        Student: "from-blue-500 to-indigo-600",
        Parent: "from-purple-500 to-pink-600",
        Employee: "from-amber-500 to-orange-600",
        Principal: "from-cyan-500 to-blue-600"
    };

    const roleIcons = {
        Admin: Crown,
        Teacher: Users,
        Student: GraduationCap,
        Parent: Users,
        Employee: Briefcase,
        Principal: Shield
    };

    const statCards = [
        { label: "Total Roles", value: totalRoles, icon: Shield, color: "from-indigo-500 to-purple-600", bg: "bg-indigo-50" },
        { label: "Unique IDs", value: uniqueRoles, icon: Key, color: "from-emerald-500 to-teal-600", bg: "bg-emerald-50" },
        { label: "System Roles", value: systemRoles, icon: Lock, color: "from-amber-500 to-orange-600", bg: "bg-amber-50" }
    ];

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Roles & Permissions</h1>
                    <Sparkles className="w-5 h-5 text-amber-400 ml-2" />
                </div>
                <p className="text-gray-500 text-sm ml-13">Manage system roles and access levels</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {statCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`${card.bg} p-5 rounded-xl border border-gray-100 shadow-sm`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{card.label}</p>
                                    <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
                                </div>
                                <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center shadow-md`}>
                                    <Icon className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                placeholder="Search by name or ID..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                className="pl-10 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm w-64 focus:ring-2 focus:ring-indigo-200 outline-none"
                            />
                        </div>
                        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                            <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md transition ${viewMode === "grid" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}>
                                <Grid size={14} className="text-gray-600" />
                            </button>
                            <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-md transition ${viewMode === "list" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}>
                                <List size={14} className="text-gray-600" />
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={exportExcel}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                        >
                            <Download size={16} />
                            Export
                        </button>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition"
                        >
                            <Plus size={16} />
                            Add Role
                        </button>
                    </div>
                </div>
            </div>

            {/* Roles Grid/List */}
            {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {paginatedRoles.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Shield size={24} className="text-gray-400" />
                            </div>
                            <p className="text-gray-500 text-sm">No roles found</p>
                        </div>
                    ) : (
                        paginatedRoles.map((r) => {
                            const IconComponent = roleIcons[r.rolename] || Shield;
                            return (
                                <motion.div 
                                    key={r.roleid} 
                                    initial={{ y: 20, opacity: 0 }} 
                                    animate={{ y: 0, opacity: 1 }} 
                                    className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition group"
                                >
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className={`w-12 h-12 bg-gradient-to-br ${roleColors[r.rolename] || 'from-gray-500 to-gray-600'} rounded-xl flex items-center justify-center shadow-md`}>
                                            <IconComponent className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            {editingId === r.roleid ? (
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        value={editName}
                                                        onChange={(e) => setEditName(e.target.value)}
                                                        className="px-2 py-1 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
                                                        autoFocus
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') saveEdit(r.roleid);
                                                            if (e.key === 'Escape') cancelEdit();
                                                        }}
                                                    />
                                                </div>
                                            ) : (
                                                <>
                                                    <h3 className="font-bold text-gray-800 text-lg">{r.rolename}</h3>
                                                    <p className="text-xs text-gray-500">{r.roleid}</p>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        {editingId === r.roleid ? (
                                            <>
                                                <button
                                                    onClick={() => saveEdit(r.roleid)}
                                                    className="flex-1 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-100 transition flex items-center justify-center gap-1"
                                                >
                                                    <Save size={14} /> Save
                                                </button>
                                                <button
                                                    onClick={cancelEdit}
                                                    className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center justify-center gap-1"
                                                >
                                                    <X size={14} /> Cancel
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => handleView(r)}
                                                    className="flex-1 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition flex items-center justify-center gap-1"
                                                >
                                                    <Eye size={14} /> View
                                                </button>
                                                <button
                                                    onClick={() => startEdit(r)}
                                                    className="flex-1 py-2 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium hover:bg-amber-100 transition flex items-center justify-center gap-1"
                                                >
                                                    <Pencil size={14} /> Edit
                                                </button>
                                                <button
                                                    onClick={() => setShowDeleteConfirm(r)}
                                                    className="flex-1 py-2 bg-rose-50 text-rose-700 rounded-lg text-sm font-medium hover:bg-rose-100 transition flex items-center justify-center gap-1"
                                                >
                                                    <Trash2 size={14} /> Delete
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Role ID</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Permissions</th>
                                <th className="text-right p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedRoles.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-12">
                                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Shield size={24} className="text-gray-400" />
                                        </div>
                                        <p className="text-gray-500 text-sm">No roles found</p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedRoles.map((r) => {
                                    const IconComponent = roleIcons[r.rolename] || Shield;
                                    return (
                                        <tr key={r.roleid} className="hover:bg-gray-50/50 transition">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 bg-gradient-to-br ${roleColors[r.rolename] || 'from-gray-400 to-gray-500'} rounded-full flex items-center justify-center text-white font-medium`}>
                                                        {r.rolename?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        {editingId === r.roleid ? (
                                                            <input
                                                                value={editName}
                                                                onChange={(e) => setEditName(e.target.value)}
                                                                className="px-2 py-1 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
                                                                autoFocus
                                                            />
                                                        ) : (
                                                            <span className="font-medium text-gray-800">{r.rolename}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-sm text-gray-600">{r.roleid}</span>
                                            </td>
                                            <td className="p-4">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                                                    <Lock size={10} /> Full Access
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    {editingId === r.roleid ? (
                                                        <>
                                                            <button
                                                                onClick={() => saveEdit(r.roleid)}
                                                                className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition"
                                                                title="Save"
                                                            >
                                                                <Save size={14} />
                                                            </button>
                                                            <button
                                                                onClick={cancelEdit}
                                                                className="p-2 bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200 transition"
                                                                title="Cancel"
                                                            >
                                                                <X size={14} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => handleView(r)}
                                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
                                                                title="View"
                                                            >
                                                                <Eye size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => startEdit(r)}
                                                                className="p-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition"
                                                                title="Edit"
                                                            >
                                                                <Pencil size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => setShowDeleteConfirm(r)}
                                                                className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                        <ChevronLeft size={16} className="text-gray-600" />
                    </button>
                    
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                            pageNum = i + 1;
                        } else if (page <= 3) {
                            pageNum = i + 1;
                        } else if (page >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                        } else {
                            pageNum = page - 2 + i;
                        }
                        
                        return (
                            <button
                                key={i}
                                onClick={() => setPage(pageNum)}
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                                    page === pageNum
                                        ? "bg-indigo-500 text-white shadow-md"
                                        : "text-gray-600 hover:bg-gray-100"
                                }`}
                            >
                                {pageNum}
                            </button>
                        );
                    })}

                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
                    >
                        <ChevronRight size={16} className="text-gray-600" />
                    </button>
                </div>
            )}

            {/* Add Role Modal */}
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
                            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <Plus size={18} className="text-indigo-500" />
                                    Add New Role
                                </h2>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <X size={18} className="text-gray-500" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5 block">
                                        Role ID *
                                    </label>
                                    <div className="relative">
                                        <Key size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            placeholder="e.g., R1, ADMIN"
                                            value={roleid}
                                            onChange={(e) => setRoleId(e.target.value.toUpperCase())}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-indigo-200 outline-none transition text-sm"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5 block">
                                        Role Name *
                                    </label>
                                    <div className="relative">
                                        <Shield size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            placeholder="e.g., Administrator, Teacher"
                                            value={rolename}
                                            onChange={(e) => setRoleName(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-indigo-200 outline-none transition text-sm"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium text-sm shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={16} />
                                                Create Role
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* View Role Modal */}
            <AnimatePresence>
                {showViewModal && selectedRole && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setShowViewModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-800">Role Details</h2>
                                <button
                                    onClick={() => setShowViewModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <X size={18} className="text-gray-500" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-center mb-4">
                                    <div className={`w-20 h-20 bg-gradient-to-br ${roleColors[selectedRole.rolename] || 'from-gray-500 to-gray-600'} rounded-2xl flex items-center justify-center shadow-lg`}>
                                        {(() => {
                                            const IconComponent = roleIcons[selectedRole.rolename] || Shield;
                                            return <IconComponent className="w-10 h-10 text-white" />;
                                        })()}
                                    </div>
                                </div>

                                <div className="space-y-3 bg-gray-50 p-4 rounded-xl">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">Role ID</span>
                                        <span className="text-sm font-medium text-gray-800">{selectedRole.roleid}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">Role Name</span>
                                        <span className="text-sm font-medium text-gray-800">{selectedRole.rolename}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">Permissions</span>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                                            <Lock size={10} /> Full Access
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowViewModal(false)}
                                    className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium text-sm hover:bg-gray-200 transition"
                                >
                                    Close
                                </button>
                            </div>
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
                                <AlertCircle size={24} className="text-rose-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800 text-center mb-2">Delete Role</h3>
                            <p className="text-gray-500 text-sm text-center mb-6">
                                Are you sure you want to delete "{showDeleteConfirm.rolename}"? This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowDeleteConfirm(null)}
                                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => deleteRole(showDeleteConfirm.roleid)}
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

export default Roles;