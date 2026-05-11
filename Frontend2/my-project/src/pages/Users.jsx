import { useEffect, useState } from "react";
import axios from "axios";
import useAuth from "../store/useAuth";
import {
    Pencil, Trash2, ChevronLeft, ChevronRight, Users as UsersIcon,
    Mail, Calendar, Shield, CheckCircle, XCircle, Search, Eye,
    Award, Clock, Phone, MapPin, Briefcase, X, Save, GraduationCap,
    School, User, CreditCard, AlertCircle, Sparkles // 🆕 ADD THIS
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Download } from "lucide-react";

function Users() {
    const { token } = useAuth();
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [selectedRole, setSelectedRole] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userDetails, setUserDetails] = useState(null);
    const [userType, setUserType] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [assigningRole, setAssigningRole] = useState({});
    const [showEditModal, setShowEditModal] = useState(false); // 🆕 ADDED
    const [editForm, setEditForm] = useState({ username: '', useremail: '', phone: '' }); // 🆕 ADDED
    const usersPerPage = 8;

    const getUsers = async () => {
        try {
            const res = await axios.get(
                "http://localhost:3001/api/users",
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setUsers(res.data);
        } catch (err) {
            toast.error("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    const getRoles = async () => {
        try {
            const res = await axios.get(
                "http://localhost:3001/api/roles",
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setRoles(res.data);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        if (!token) return;
        getUsers();
        getRoles();
    }, [token]);

    const filteredUsers = users.filter(u =>
        u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.useremail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.rolename?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const indexOfLast = currentPage * usersPerPage;
    const indexOfFirst = indexOfLast - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    const deleteUser = async (id) => {
        try {
            await axios.delete(
                `http://localhost:3001/api/users/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("User deleted successfully");
            setShowDeleteConfirm(null);
            getUsers();
        } catch (err) {
            toast.error("Failed to delete user");
        }
    };

    const toggleStatus = async (user) => {
        const newStatus = user.status === 1 ? 0 : 1;
        try {
            await axios.put(
                `http://localhost:3001/api/users/status/${user.user_id}`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`User ${newStatus === 1 ? 'activated' : 'deactivated'}`);
            getUsers();
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const assignRole = async (user_id) => {
        const roleid = selectedRole[user_id];
        if (!roleid) {
            toast.error("Please select a role first");
            return;
        }

        setAssigningRole(prev => ({ ...prev, [user_id]: true }));

        try {
            await axios.post(
                "http://localhost:3001/api/roleassign/assign",
                { user_id, roleid },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("Role assigned successfully");
            getUsers();
            setSelectedRole(prev => ({ ...prev, [user_id]: "" }));
        } catch (err) {
            toast.error("Failed to assign role");
        } finally {
            setAssigningRole(prev => ({ ...prev, [user_id]: false }));
        }
    };

    const changeRole = async (user_id, newRoleId) => {
        if (!newRoleId) return;

        try {
            await axios.post(
                "http://localhost:3001/api/roleassign/assign",
                { user_id, roleid: newRoleId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("Role updated successfully");
            getUsers();
        } catch (err) {
            toast.error("Failed to update role");
        }
    };

    // 🆕 Handle Edit User
    const handleEdit = (user) => {
        setEditForm({
            username: user.username || '',
            useremail: user.useremail || '',
            phone: user.phone || ''
        });
        setSelectedUser(user);
        setShowEditModal(true);
    };

    // 🆕 Handle Update User
    const handleUpdateUser = async () => {
        if (!editForm.username || !editForm.useremail) {
            toast.error("Name and Email are required");
            return;
        }

        try {
            await axios.put(
                `http://localhost:3001/api/users/${selectedUser.user_id}`,
                editForm,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("User updated successfully");
            setShowEditModal(false);
            setSelectedUser(null);
            getUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update user");
        }
    };

    const adminExists = users.some(u => u.rolename === "Admin");
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.status == 1).length;
    const inactiveUsers = users.filter(u => u.status == 0).length;
    const totalRoles = roles.length;
    const pendingTeachers = users.filter(u => u.rolename === "Teacher" && u.status == 0).length;

    const [pendingStudentsCount, setPendingStudentsCount] = useState(0);

    useEffect(() => {
        const fetchPendingCount = async () => {
            try {
                const res = await axios.get('http://localhost:3001/api/users/pending-students', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPendingStudentsCount(res.data?.length || 0);
            } catch (err) {
                setPendingStudentsCount(0);
            }
        };
        if (token) fetchPendingCount();
    }, [token]);

    const handleUserClick = async (user) => {
        setSelectedUser(user);

        if (user.rolename === "Teacher") {
            setUserType("teacher");
            try {
                const res = await axios.get(
                    `http://localhost:3001/api/teachers/form/${user.user_id}`
                );
                setUserDetails(res.data);
            } catch (err) {
                setUserDetails(null);
            }
        } else if (user.rolename === "Student") {
            setUserType("student");
            try {
                const res = await axios.get(
                    `http://localhost:3001/api/students/form/status/${user.user_id}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                const detailsRes = await axios.get(
                    `http://localhost:3001/api/students/dashboard/data/${user.user_id}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setUserDetails({
                    ...detailsRes.data.student,
                    status: res.data.status
                });
            } catch (err) {
                setUserDetails(null);
            }
        }
    };

    const updateTeacherStatus = async (status) => {
        try {
            await axios.put(
                `http://localhost:3001/api/users/approve-teacher/${selectedUser.user_id}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setUserDetails((prev) => ({ ...prev, status }));
            toast.success(`Teacher ${status}`);
            getUsers();
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const updateStudentStatus = async (status) => {
        try {
            await axios.put(
                `http://localhost:3001/api/users/approve-student/${selectedUser.user_id}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setUserDetails((prev) => ({ ...prev, status }));
            toast.success(`Student ${status}`);
            getUsers();
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const statCards = [
        { label: "Total Users", value: totalUsers, icon: UsersIcon, color: "from-indigo-500 to-indigo-600", bg: "bg-indigo-50" },
        { label: "Active Users", value: activeUsers, icon: CheckCircle, color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-50" },
        { label: "Inactive Users", value: inactiveUsers, icon: XCircle, color: "from-rose-500 to-rose-600", bg: "bg-rose-50" },
        { label: "Total Roles", value: totalRoles, icon: Shield, color: "from-amber-500 to-amber-600", bg: "bg-amber-50" }
    ];

    return (
        <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
                        <UsersIcon className="w-5 h-5 text-white" />
                    </div>
<h1 className="text-2xl font-bold text-gray-800">User Management <Sparkles className="w-5 h-5 text-amber-400 inline ml-2" /></h1>                </div>
                <p className="text-gray-500 text-sm ml-13">Manage all system users and their permissions</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`${card.bg} border border-gray-100 p-5 rounded-xl shadow-sm`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-600 text-xs font-medium uppercase tracking-wider">{card.label}</p>
                                    <p className="text-2xl font-bold text-gray-800 mt-1">
                                        {loading ? "—" : card.value}
                                    </p>
                                </div>
                                <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-lg flex items-center justify-center shadow-md`}>
                                    <Icon className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Pending Alerts */}
            {pendingTeachers > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3"
                >
                    <Award size={18} className="text-amber-600" />
                    <span className="text-sm text-amber-700">
                        <span className="font-medium">{pendingTeachers} teacher{pendingTeachers > 1 ? 's' : ''}</span> waiting for approval
                    </span>
                </motion.div>
            )}

            {pendingStudentsCount > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl flex items-center gap-3"
                >
                    <GraduationCap size={18} className="text-purple-600" />
                    <span className="text-sm text-purple-700">
                        <span className="font-medium">{pendingStudentsCount} student{pendingStudentsCount > 1 ? 's' : ''}</span> waiting for approval
                    </span>
                </motion.div>
            )}

            {/* Main Content - Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <UsersIcon size={18} className="text-indigo-500" />
                        All Users
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full ml-2">
                            {filteredUsers.length} users
                        </span>
                    </h2>

                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            placeholder="Search by name, email or role..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="pl-10 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm w-64 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                                <th className="text-right p-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-12"><div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div></td></tr>
                            ) : currentUsers.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-12"><div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3"><UsersIcon size={24} className="text-gray-400" /></div><p className="text-gray-500">No users found</p></td></tr>
                            ) : (
                                currentUsers.map((u) => (
                                    <tr key={u.user_id} className="hover:bg-gray-50/50 transition">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <img src={u.photo ? `http://localhost:3001/uploads/${u.photo}` : "https://ui-avatars.com/api/?name=" + (u.username || "User")} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" alt="" />
                                                <div>
                                                    <button onClick={() => handleUserClick(u)} className={`font-medium text-gray-800 text-sm ${(u.rolename === "Teacher" || u.rolename === "Student") ? "hover:text-indigo-600 hover:underline cursor-pointer" : ""}`}>
                                                        {u.username || "—"}
                                                    </button>
                                                    <p className="text-[10px] text-gray-400">{u.user_id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4"><div className="flex items-center gap-1 text-sm text-gray-600"><Mail size={12} /><span className="text-xs">{u.useremail}</span></div></td>
                                        <td className="p-4">
                                            <button onClick={() => toggleStatus(u)} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition ${u.status == 1 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${u.status == 1 ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></span>
                                                {u.status == 1 ? "Active" : "Inactive"}
                                            </button>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <select className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-gray-50 focus:ring-2 focus:ring-indigo-200 outline-none cursor-pointer min-w-[120px]" value={u.rolename ? (roles.find(r => r.rolename === u.rolename)?.roleid || "") : (selectedRole[u.user_id] || "")} onChange={(e) => { const newRoleId = e.target.value; if (u.rolename) { changeRole(u.user_id, newRoleId); } else { setSelectedRole({ ...selectedRole, [u.user_id]: newRoleId }); } }}>
                                                    <option value="">Select Role</option>
                                                    {roles.map((r) => <option key={r.roleid} value={r.roleid} disabled={r.rolename === "Admin" && adminExists && u.rolename !== "Admin"}>{r.rolename}</option>)}
                                                </select>
                                                {!u.rolename && selectedRole[u.user_id] && (
                                                    <button onClick={() => assignRole(u.user_id)} disabled={assigningRole[u.user_id]} className="p-1.5 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition" title="Assign Role">
                                                        {assigningRole[u.user_id] ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin block"></span> : <Save size={12} />}
                                                    </button>
                                                )}
                                                {u.rolename && <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full">{u.rolename}</span>}
                                            </div>
                                        </td>
                                        <td className="p-4"><div className="flex items-center gap-1 text-xs text-gray-500"><Calendar size={12} />{new Date(u.created_on).toLocaleDateString()}</div></td>
                                        <td className="p-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => handleEdit(u)} className="p-2 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition" title="Edit">
                                                    <Pencil size={14} />
                                                </button>
                                                <button onClick={() => setShowDeleteConfirm(u)} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition" title="Delete">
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
                        <p className="text-xs text-gray-500">Showing {indexOfFirst + 1}-{Math.min(indexOfLast, filteredUsers.length)} of {filteredUsers.length} users</p>
                        <div className="flex items-center gap-2">
                            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"><ChevronLeft size={16} className="text-gray-600" /></button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) pageNum = i + 1;
                                else if (currentPage <= 3) pageNum = i + 1;
                                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                else pageNum = currentPage - 2 + i;
                                return <button key={i} onClick={() => setCurrentPage(pageNum)} className={`w-8 h-8 rounded-lg text-sm font-medium transition ${currentPage === pageNum ? "bg-indigo-500 text-white" : "text-gray-600 hover:bg-gray-100"}`}>{pageNum}</button>;
                            })}
                            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition"><ChevronRight size={16} className="text-gray-600" /></button>
                        </div>
                    </div>
                )}
            </div>

            {/* 🆕 EDIT USER MODAL */}
            <AnimatePresence>
                {showEditModal && selectedUser && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setShowEditModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-800">Edit User</h2>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition">
                                    <X size={18} className="text-gray-500" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        value={editForm.username}
                                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                                        className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
                                        placeholder="Enter full name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                                    <input
                                        type="email"
                                        value={editForm.useremail}
                                        onChange={(e) => setEditForm({ ...editForm, useremail: e.target.value })}
                                        className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
                                        placeholder="Enter email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                                    <input
                                        type="text"
                                        value={editForm.phone}
                                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                        className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
                                        placeholder="Enter phone (optional)"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateUser}
                                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium text-sm hover:shadow-lg transition"
                                >
                                    Update User
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Details Sidebar */}
            <AnimatePresence>
                {selectedUser && !showEditModal && (
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25 }}
                        className="fixed top-0 right-0 w-full max-w-[420px] h-full bg-white shadow-2xl z-50 overflow-y-auto"
                    >
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                                <Eye size={18} className={userType === "teacher" ? "text-indigo-500" : "text-purple-500"} />
                                {userType === "teacher" ? "Teacher" : "Student"} Details
                            </h2>
                            <button onClick={() => { setSelectedUser(null); setUserType(null); }} className="p-2 hover:bg-gray-100 rounded-lg transition">
                                <X size={18} className="text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6">
                            {userDetails ? (
                                <>
                                    <div className="flex items-center gap-4 mb-6">
                                        <img
                                            src={selectedUser.photo ? `http://localhost:3001/uploads/${selectedUser.photo}` : `https://ui-avatars.com/api/?name=${userDetails.name || selectedUser.username || "User"}&background=${userType === "teacher" ? "4f46e5" : "8b5cf6"}&color=fff`}
                                            className="w-16 h-16 rounded-full border-2 border-white shadow-md"
                                            alt=""
                                        />
                                        <div>
                                            <h3 className="font-semibold text-gray-800">{userDetails.name || selectedUser.username}</h3>
                                            <p className="text-sm text-gray-500">
                                                {userType === "teacher" ? userDetails.subject : userDetails.class_name || `Class ${userDetails.class}` || "No class assigned"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                            <Mail size={16} className="text-gray-400" />
                                            <span className="text-sm text-gray-700">{userDetails.email || selectedUser.useremail || "—"}</span>
                                        </div>
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                            <Phone size={16} className="text-gray-400" />
                                            <span className="text-sm text-gray-700">{userDetails.phone || "—"}</span>
                                        </div>

                                        {userType === "teacher" && (
                                            <>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <Briefcase size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{userDetails.qualification || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <Award size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{userDetails.experience} years experience</span>
                                                </div>
                                                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <MapPin size={16} className="text-gray-400 mt-0.5" />
                                                    <span className="text-sm text-gray-700">{userDetails.address || "—"}</span>
                                                </div>
                                                {userDetails.certificate && (
                                                    <div className="mt-4">
                                                        <p className="text-xs font-medium text-gray-500 mb-2">Certificate</p>
                                                        <img src={`http://localhost:3001/uploads/${userDetails.certificate}`} className="w-full rounded-xl border border-gray-200" alt="Certificate" />
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {userType === "student" && (
                                            <>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <School size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{userDetails.class_name || `Class ${userDetails.class}` || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <UsersIcon size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{userDetails.parent_name || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <Phone size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{userDetails.parent_phone || "—"}</span>
                                                </div>
                                                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <MapPin size={16} className="text-gray-400 mt-0.5" />
                                                    <span className="text-sm text-gray-700">{userDetails.address || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <Calendar size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">{userDetails.dob ? new Date(userDetails.dob).toLocaleDateString() : "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                                    <CreditCard size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700 capitalize">{userDetails.gender || "—"}</span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-6 border-t border-gray-100">
                                        {userDetails.status === "pending" ? (
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => userType === "teacher" ? updateTeacherStatus("approved") : updateStudentStatus("approved")}
                                                    className="flex-1 py-2.5 bg-emerald-500 text-white rounded-xl font-medium text-sm hover:bg-emerald-600 transition"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => userType === "teacher" ? updateTeacherStatus("rejected") : updateStudentStatus("rejected")}
                                                    className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl font-medium text-sm hover:bg-rose-600 transition"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <div className={`p-3 rounded-xl text-center ${userDetails.status === "approved" ? "bg-emerald-50 text-emerald-700" :
                                                    userDetails.status === "rejected" ? "bg-rose-50 text-rose-700" :
                                                        "bg-amber-50 text-amber-700"
                                                }`}>
                                                Status: {userDetails.status || "pending"}
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-12">
                                    <AlertCircle size={32} className="text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">No form submitted yet</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {showDeleteConfirm && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowDeleteConfirm(null)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={24} className="text-rose-600" /></div>
                            <h3 className="text-lg font-semibold text-gray-800 text-center mb-2">Delete User</h3>
                            <p className="text-gray-500 text-sm text-center mb-6">Are you sure you want to delete "{showDeleteConfirm.username}"?</p>
                            <div className="flex gap-3">
                                <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition">Cancel</button>
                                <button onClick={() => deleteUser(showDeleteConfirm.user_id)} className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-medium text-sm hover:bg-rose-600 transition">Delete</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default Users;