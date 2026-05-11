import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const TeacherContext = createContext();

export const useTeacher = () => useContext(TeacherContext);

export const TeacherProvider = ({ children }) => {
    const [teacher, setTeacher] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [attendanceOverview, setAttendanceOverview] = useState([]);
    const [resultsOverview, setResultsOverview] = useState([]);
    const [timetable, setTimetable] = useState([]);
    const [syllabus, setSyllabus] = useState([]);
    const [salary, setSalary] = useState(null);
    const [feeCollection, setFeeCollection] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [leaveHistory, setLeaveHistory] = useState([]);

    // Get teacher_id from localStorage
    const teacher_id = localStorage.getItem('teacher_id') || 'U14';
    const token = localStorage.getItem('token');

    const api = axios.create({
        baseURL: 'http://localhost:3001/api',
        headers: { Authorization: `Bearer ${token}` }
    });

    // Fetch Complete Dashboard Data
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/teacher/complete-dashboard/${teacher_id}`);
            setDashboardData(res.data);
            setTeacher(res.data.teacher);
        } catch (err) {
            console.error("Dashboard fetch error:", err);
            toast.error("Failed to load dashboard");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Detailed Classes
    const fetchClasses = async () => {
        try {
            const res = await api.get(`/teacher/detailed-classes/${teacher_id}`);
            setClasses(res.data);
        } catch (err) {
            console.error("Classes fetch error:", err);
        }
    };

    // Fetch Detailed Students
    const fetchStudents = async (classId = null) => {
        try {
            const url = classId 
                ? `/teacher/detailed-students/${teacher_id}?class_id=${classId}`
                : `/teacher/detailed-students/${teacher_id}`;
            const res = await api.get(url);
            setStudents(res.data);
        } catch (err) {
            console.error("Students fetch error:", err);
        }
    };

    // Fetch Assignments
    const fetchAssignments = async () => {
        try {
            const res = await api.get(`/teacher/detailed-assignments/${teacher_id}`);
            setAssignments(res.data);
        } catch (err) {
            console.error("Assignments fetch error:", err);
        }
    };

    // Fetch Attendance Overview
    const fetchAttendanceOverview = async () => {
        try {
            const res = await api.get(`/teacher/attendance-overview/${teacher_id}`);
            setAttendanceOverview(res.data);
        } catch (err) {
            console.error("Attendance overview fetch error:", err);
        }
    };

    // Fetch Results Overview
    const fetchResultsOverview = async () => {
        try {
            const res = await api.get(`/teacher/results-overview/${teacher_id}`);
            setResultsOverview(res.data);
        } catch (err) {
            console.error("Results overview fetch error:", err);
        }
    };

    // Fetch Timetable
    const fetchTimetable = async () => {
        try {
            const res = await api.get(`/teacher/detailed-timetable/${teacher_id}`);
            setTimetable(res.data);
        } catch (err) {
            console.error("Timetable fetch error:", err);
        }
    };

    // Fetch Syllabus Progress
    const fetchSyllabus = async () => {
        try {
            const res = await api.get(`/teacher/syllabus-progress/${teacher_id}`);
            setSyllabus(res.data);
        } catch (err) {
            console.error("Syllabus fetch error:", err);
        }
    };

    // Fetch Salary Info
    const fetchSalary = async () => {
        try {
            const res = await api.get(`/teacher/salary/${teacher_id}`);
            setSalary(res.data);
        } catch (err) {
            console.error("Salary fetch error:", err);
        }
    };

    // Fetch Fee Collection
    const fetchFeeCollection = async () => {
        try {
            const res = await api.get(`/teacher/fee-collection/${teacher_id}`);
            setFeeCollection(res.data);
        } catch (err) {
            console.error("Fee collection fetch error:", err);
        }
    };

    // Fetch Notifications
    const fetchNotifications = async () => {
        try {
            const res = await api.get(`/teacher/notifications/${teacher_id}`);
            setNotifications(res.data);
        } catch (err) {
            console.error("Notifications fetch error:", err);
        }
    };

    // Fetch Leave History
    const fetchLeaveHistory = async () => {
        try {
            const res = await api.get(`/teacher/leave/history/${teacher_id}`);
            setLeaveHistory(res.data);
        } catch (err) {
            console.error("Leave history fetch error:", err);
        }
    };

    // Apply for Leave
    const applyLeave = async (leaveData) => {
        try {
            await api.post('/teacher/leave/apply', {
                teacher_id,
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
            await api.put(`/teacher/update-profile/${teacher_id}`, profileData);
            toast.success("Profile updated successfully!");
            fetchDashboard();
        } catch (err) {
            toast.error("Failed to update profile");
            throw err;
        }
    };

    // Create Assignment
    const createAssignment = async (assignmentData) => {
        try {
            await api.post('/assignments/create', {
                teacher_id,
                ...assignmentData
            });
            toast.success("Assignment created successfully!");
            fetchAssignments();
        } catch (err) {
            toast.error("Failed to create assignment");
            throw err;
        }
    };

    // Mark Attendance
    const markAttendance = async (attendanceData) => {
        try {
            await api.post('/attendance/mark', attendanceData);
            toast.success("Attendance marked successfully!");
        } catch (err) {
            toast.error("Failed to mark attendance");
            throw err;
        }
    };

    // Grade Assignment
    const gradeAssignment = async (submissionId, marks, feedback) => {
        try {
            await api.put(`/assignments/grade/${submissionId}`, { marks, feedback });
            toast.success("Assignment graded successfully!");
            fetchAssignments();
        } catch (err) {
            toast.error("Failed to grade assignment");
            throw err;
        }
    };

    // Initial Load
    useEffect(() => {
        if (teacher_id) {
            fetchDashboard();
            fetchTimetable();
            fetchNotifications();
            fetchClasses();
        }
    }, [teacher_id]);

    const value = {
        // State
        teacher,
        dashboardData,
        loading,
        classes,
        students,
        assignments,
        attendanceOverview,
        resultsOverview,
        timetable,
        syllabus,
        salary,
        feeCollection,
        notifications,
        leaveHistory,
        teacher_id,
        
        // Fetch Functions
        fetchDashboard,
        fetchClasses,
        fetchStudents,
        fetchAssignments,
        fetchAttendanceOverview,
        fetchResultsOverview,
        fetchTimetable,
        fetchSyllabus,
        fetchSalary,
        fetchFeeCollection,
        fetchNotifications,
        fetchLeaveHistory,
        
        // Action Functions
        applyLeave,
        updateProfile,
        createAssignment,
        markAttendance,
        gradeAssignment,
        
        // Utilities
        refreshAll: fetchDashboard
    };

    return (
        <TeacherContext.Provider value={value}>
            {children}
        </TeacherContext.Provider>
    );
};