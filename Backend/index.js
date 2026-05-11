const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const port = process.env.PORT || 3001;

// ✅ Load environment variables
require("dotenv").config();

// Create Server
const server = http.createServer(app);

// ✅ UPGRADED CORS - Multiple Origins Support
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174", 
    "http://localhost:5175",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            console.log("⚠️ Blocked origin:", origin);
            callback(null, true);
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Request Logger
app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.path} - Origin: ${req.headers.origin || 'No Origin'}`);
    next();
});

// ROUTES IMPORT
const userRoutes = require("./Route/User/UserRoute.js");
const dashboardRoutes = require("./Route/Dashboard/DashboardRoute.js");
const studentRoutes = require("./Route/Student/StudentRoute.js");
const teacherRoutes = require("./Route/Teacher/TeacherRoute.js");
const roleRoutes = require("./Route/Role/RoleRoute.js");
const roleAssignRoutes = require("./Route/RoleAssign/RoleAssignRoute.js");
const classRoutes = require("./Route/Class/classRoutes.js");
const subjectRoutes = require("./Route/Subject/subjectRoutes.js");
const syllabusRoutes = require("./Route/Syllabus/syllabusRoutes.js");
const reportRoute = require("./Route/Dashboard/reportRoute.js");
const topicRoutes = require("./Route/Topics/TopicRoutes.js");
const attendanceRoutes = require("./Route/Attendance/AttendanceRoutes.js");
const assignmentRoutes = require("./Route/Assignment/AssignmentRoute.js");
const feeRoutes = require("./Route/Fee/FeeRoutes.js");
const examRoutes = require("./Route/Exam/ExamRoutes");
const timetableRoutes = require("./Route/Timetable/TimetableRoutes");

// 🆕 Email Routes Import
const emailRoutes = require("./Route/Email/EmailRoutes");

// ROUTES USE
app.use("/api/users", userRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/syllabus", syllabusRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/roleassign", roleAssignRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/report", reportRoute);
app.use("/api/assignments" , assignmentRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/timetable", timetableRoutes);

// 🆕 Email Routes
app.use("/api/email", emailRoutes);

// Health Check Route
app.get("/api/health", (req, res) => {
    res.json({ 
        status: "✅ Server is running",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// ✅ SOCKET.IO SETUP
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        credentials: true,
        methods: ["GET", "POST"]
    }
});

// 🆕 Store connected users
const connectedUsers = new Map();
const connectedTeachers = new Map();

io.on("connection", (socket) => {
    console.log("✅ User connected:", socket.id);
    
    // 🆕 Register user (general)
    socket.on("register", (userId) => {
        if (userId) {
            socket.join(`user_${userId}`);
            connectedUsers.set(socket.id, { userId, type: 'user' });
            console.log(`📌 User ${userId} registered with socket ${socket.id}`);
        }
    });

    // 🆕 Register teacher (specific room)
    socket.on("register_teacher", (teacherId) => {
        if (teacherId) {
            socket.join(`teacher_${teacherId}`);
            connectedTeachers.set(socket.id, { teacherId, socketId: socket.id });
            console.log(`📌 Teacher ${teacherId} registered with socket ${socket.id}`);
        }
    });

    // 🆕 Register admin
    socket.on("register_admin", (adminId) => {
        if (adminId) {
            socket.join(`admin_${adminId}`);
            console.log(`📌 Admin ${adminId} registered with socket ${socket.id}`);
        }
    });

    // 🆕 Teacher assigned event (Admin → Teacher)
    socket.on("teacher_assigned", (data) => {
        console.log(`📢 Teacher ${data.teacher_id} assigned to Class ${data.class_name}`);
        io.to(`teacher_${data.teacher_id}`).emit("teacher_assigned", data);
        io.emit("admin_notification", {
            type: "teacher_assigned",
            message: `Teacher assigned to Class ${data.class_name}`,
            data
        });
    });

    // 🆕 Classes updated event
    socket.on("teacher_classes_updated", (data) => {
        console.log(`📢 Classes updated for teacher ${data.teacher_id}`);
        io.to(`teacher_${data.teacher_id}`).emit("teacher_classes_updated", data);
    });

    // 🆕 Student assigned to teacher
    socket.on("student_assigned", (data) => {
        console.log(`📢 Student ${data.student_id} assigned to Teacher ${data.teacher_id}`);
        io.to(`teacher_${data.teacher_id}`).emit("student_assigned", data);
    });

    // 🆕 Attendance marked
    socket.on("attendance_marked", (data) => {
        console.log(`📢 Attendance marked for Class ${data.class_id}`);
        io.to(`teacher_${data.teacher_id}`).emit("attendance_updated", data);
    });

    // 🆕 Assignment created
    socket.on("assignment_created", (data) => {
        console.log(`📢 New assignment: ${data.title}`);
        io.to(`class_${data.class_id}`).emit("new_assignment", data);
    });

    // 🆕 Marks entered
    socket.on("marks_entered", (data) => {
        console.log(`📢 Marks entered for Exam ${data.exam_id}`);
        data.student_ids?.forEach(studentId => {
            io.to(`student_${studentId}`).emit("marks_updated", data);
        });
    });

    // 🆕 Fee payment received
    socket.on("fee_paid", (data) => {
        console.log(`📢 Fee paid by Student ${data.student_id}`);
        io.to(`admin_all`).emit("fee_notification", data);
    });

    // 🆕 Leave request submitted
    socket.on("leave_request", (data) => {
        console.log(`📢 Leave request from ${data.user_type} ${data.user_id}`);
        io.to(`admin_all`).emit("new_leave_request", data);
    });

    // 🆕 Leave status updated
    socket.on("leave_status_updated", (data) => {
        console.log(`📢 Leave ${data.status} for ${data.user_id}`);
        io.to(`user_${data.user_id}`).emit("leave_status", data);
    });

    // 🆕 Profile updated
    socket.on("profile_updated", (data) => {
        console.log(`📢 Profile updated for ${data.user_id}`);
        io.emit("profile_updated", data);
    });

    // 🆕 New notification
    socket.on("new_notification", (data) => {
        console.log(`📢 New notification for ${data.user_id}`);
        io.to(`user_${data.user_id}`).emit("notification", data);
    });

    // 🆕 Broadcast to all
    socket.on("broadcast_all", (data) => {
        console.log(`📢 Broadcast message: ${data.message}`);
        io.emit("announcement", data);
    });

    // 🆕 Get online users count
    socket.on("get_online_count", () => {
        socket.emit("online_count", {
            users: connectedUsers.size,
            teachers: connectedTeachers.size,
            total: io.engine.clientsCount
        });
    });

    // 🆕 Join class room (for students)
    socket.on("join_class", (classId) => {
        if (classId) {
            socket.join(`class_${classId}`);
            console.log(`📌 Socket ${socket.id} joined class_${classId}`);
        }
    });

    // 🆕 Leave class room
    socket.on("leave_class", (classId) => {
        if (classId) {
            socket.leave(`class_${classId}`);
            console.log(`📌 Socket ${socket.id} left class_${classId}`);
        }
    });

    // Disconnect handler
    socket.on("disconnect", () => {
        console.log("❌ User disconnected:", socket.id);
        
        if (connectedUsers.has(socket.id)) {
            connectedUsers.delete(socket.id);
        }
        if (connectedTeachers.has(socket.id)) {
            connectedTeachers.delete(socket.id);
        }
    });
});

// 🆕 Make io accessible to routes
app.set("io", io);
app.set("connectedTeachers", connectedTeachers);
app.set("connectedUsers", connectedUsers);

// 404 Handler
app.use((req, res) => {
    console.log("⚠️ 404 Not Found:", req.method, req.path);
    res.status(404).json({
        message: "Route not found",
        path: req.path,
        method: req.method
    });
});

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
    console.error("🔥 GLOBAL ERROR:", err.stack || err);
    res.status(err.status || 500).json({
        message: err.message || "Something went wrong",
        error: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
});

process.on("SIGTERM", () => {
    console.log("🛑 SIGTERM received. Closing server...");
    server.close(() => {
        console.log("✅ Server closed");
        process.exit(0);
    });
});

// ✅ Start Server with Email Verification
server.listen(port, async () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log(`📡 Socket.IO ready for real-time connections`);
    console.log(`📍 Allowed Origins: ${allowedOrigins.join(', ')}`);
    
    // ✅ Verify Email Connection on Server Start
    try {
        const { verifyConnection } = require("./utils/emailService");
        await verifyConnection();
    } catch (error) {
        console.log("⚠️ Email service not initialized:", error.message);
    }
});

process.on("unhandledRejection", (err) => {
    console.error("❌ Unhandled Rejection:", err);
});

process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err);
    process.exit(1);
});

module.exports = { app, server, io };