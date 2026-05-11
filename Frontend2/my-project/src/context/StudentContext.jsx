import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const StudentContext = createContext();

export const useStudent = () => useContext(StudentContext);

export const StudentProvider = ({ children }) => {
    const [student, setStudent] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [assignments, setAssignments] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [timetable, setTimetable] = useState([]);
    const [results, setResults] = useState(null);
    const [fees, setFees] = useState(null);
    const [syllabus, setSyllabus] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [leaveHistory, setLeaveHistory] = useState([]);

    // Get student_id from localStorage (login ke time set hoga)
    const student_id = localStorage.getItem('student_id') || 'S1'; // Default S1 for testing
    const token = localStorage.getItem('token');

    const api = axios.create({
        baseURL: 'http://localhost:3001/api',
        headers: { Authorization: `Bearer ${token}` }
    });


    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/student/complete-dashboard/${student_id}`);
            setDashboardData(res.data);
            setStudent(res.data.student);
        } catch (err) {
            console.error("Dashboard fetch error:", err);
            toast.error("Failed to load dashboard");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Detailed Assignments
    const fetchAssignments = async () => {
        try {
            const res = await api.get(`/student/detailed-assignments/${student_id}`);
            setAssignments(res.data);
        } catch (err) {
            console.error("Assignments fetch error:", err);
        }
    };

    // Fetch Detailed Attendance
    const fetchAttendance = async (month, year) => {
        try {
            const res = await api.get(`/student/detailed-attendance/${student_id}`, {
                params: { month, year }
            });
            setAttendance(res.data);
        } catch (err) {
            console.error("Attendance fetch error:", err);
        }
    };

    // Fetch Timetable
    const fetchTimetable = async () => {
        try {
            const res = await api.get(`/student/detailed-timetable/${student_id}`);
            setTimetable(res.data);
        } catch (err) {
            console.error("Timetable fetch error:", err);
        }
    };

    // Fetch Results
    const fetchResults = async () => {
        try {
            const res = await api.get(`/student/detailed-results/${student_id}`);
            setResults(res.data);
        } catch (err) {
            console.error("Results fetch error:", err);
        }
    };

    // Fetch Fees
    const fetchFees = async () => {
        try {
            const res = await api.get(`/student/detailed-fees/${student_id}`);
            setFees(res.data);
        } catch (err) {
            console.error("Fees fetch error:", err);
        }
    };

    // Fetch Syllabus Progress
    const fetchSyllabus = async () => {
        try {
            const res = await api.get(`/student/syllabus-progress/${student_id}`);
            setSyllabus(res.data);
        } catch (err) {
            console.error("Syllabus fetch error:", err);
        }
    };

    // Fetch My Teachers
    const fetchTeachers = async () => {
        try {
            const res = await api.get(`/student/my-teachers/${student_id}`);
            setTeachers(res.data);
        } catch (err) {
            console.error("Teachers fetch error:", err);
        }
    };

    // Fetch Notifications
    const fetchNotifications = async () => {
        try {
            const res = await api.get(`/student/my-notifications/${student_id}`);
            setNotifications(res.data);
        } catch (err) {
            console.error("Notifications fetch error:", err);
        }
    };

    // Fetch Leave History
    const fetchLeaveHistory = async () => {
        try {
            const res = await api.get(`/student/leave/history/${student_id}`);
            setLeaveHistory(res.data);
        } catch (err) {
            console.error("Leave history fetch error:", err);
        }
    };

    // Submit Assignment
    const submitAssignment = async (assignmentId, file) => {
        try {
            const formData = new FormData();
            formData.append('assignment_id', assignmentId);
            formData.append('student_id', student_id);
            formData.append('file', file);

            await api.post('/student/submit-assignment', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success("Assignment submitted successfully!");
            fetchAssignments();
        } catch (err) {
            toast.error("Failed to submit assignment");
            throw err;
        }
    };

    // Apply for Leave
    const applyLeave = async (leaveData) => {
        try {
            await api.post('/student/leave/apply', {
                student_id,
                ...leaveData
            });
            toast.success("Leave application submitted!");
            fetchLeaveHistory();
        } catch (err) {
            toast.error("Failed to apply for leave");
            throw err;
        }
    };

    // Update Profile
    const updateProfile = async (profileData) => {
        try {
            await api.put(`/student/update-profile/${student_id}`, profileData);
            toast.success("Profile updated successfully!");
            fetchDashboard();
        } catch (err) {
            toast.error("Failed to update profile");
            throw err;
        }
    };

    // Change Password
    const changePassword = async (oldPassword, newPassword) => {
        try {
            await api.put(`/student/change-password/${student_id}`, {
                old_password: oldPassword,
                new_password: newPassword
            });
            toast.success("Password changed successfully!");
        } catch (err) {
            toast.error("Failed to change password");
            throw err;
        }
    };

    // Initial Load
    useEffect(() => {
        if (student_id) {
            fetchDashboard();
            fetchTimetable();
            fetchTeachers();
            fetchNotifications();
        }
    }, [student_id]);

    const value = {
        // State
        student,
        dashboardData,
        loading,
        assignments,
        attendance,
        timetable,
        results,
        fees,
        syllabus,
        teachers,
        notifications,
        leaveHistory,
        student_id,
        
        // Fetch Functions
        fetchDashboard,
        fetchAssignments,
        fetchAttendance,
        fetchTimetable,
        fetchResults,
        fetchFees,
        fetchSyllabus,
        fetchTeachers,
        fetchNotifications,
        fetchLeaveHistory,
        
        // Action Functions
        submitAssignment,
        applyLeave,
        updateProfile,
        changePassword,
        
        // Utilities
        refreshAll: fetchDashboard
    };

    return (
        <StudentContext.Provider value={value}>
            {children}
        </StudentContext.Provider>
    );
};
