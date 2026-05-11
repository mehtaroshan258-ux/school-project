// // Path: Backend/Route/Email/EmailRoutes.js

// const express = require("express");
// const router = express.Router();
// const verifyToken = require("../../Middleware/VerifyToken");
// const {
//     sendNotice,
//     sendTeacherAssignmentNotification,
//     sendAssignmentReminder,
//     sendFeeReminder
// } = require("../../Controller/Email/EmailController");

// // Send general notice
// router.post("/send-notice", verifyToken, sendNotice);

// // Send teacher assignment notification
// router.post("/teacher-assigned", verifyToken, sendTeacherAssignmentNotification);

// // Send assignment reminder to students
// router.post("/assignment-reminder", verifyToken, sendAssignmentReminder);

// // Send fee reminder
// router.post("/fee-reminder", verifyToken, sendFeeReminder);

// module.exports = router;


// Path: Backend/Route/Email/EmailRoutes.js

const express = require("express");
const router = express.Router();
const verifyToken = require("../../Middleware/VerifyToken");
const {
    sendNotice,
    sendTeacherAssignmentNotification,
    sendAssignmentReminder,
    sendFeeReminder
} = require("../../Controller/Email/EmailController");

// =============================================
// VALIDATION MIDDLEWARE
// =============================================

// Validate Send Notice Request
const validateSendNotice = (req, res, next) => {
    const { recipientType, subject, message } = req.body;

    if (!recipientType) {
        return res.status(400).json({
            success: false,
            message: "recipientType is required"
        });
    }

    const validTypes = ['all_teachers', 'all_students', 'specific', 'class'];
    if (!validTypes.includes(recipientType)) {
        return res.status(400).json({
            success: false,
            message: `Invalid recipientType. Must be one of: ${validTypes.join(', ')}`
        });
    }

    if (!subject || subject.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Subject is required"
        });
    }

    if (subject.length > 200) {
        return res.status(400).json({
            success: false,
            message: "Subject must be less than 200 characters"
        });
    }

    if (!message || message.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Message is required"
        });
    }

    if (message.length > 5000) {
        return res.status(400).json({
            success: false,
            message: "Message must be less than 5000 characters"
        });
    }

    // Specific email validation
    if (recipientType === 'specific') {
        const { specificEmail } = req.body;
        if (!specificEmail) {
            return res.status(400).json({
                success: false,
                message: "specificEmail is required when recipientType is 'specific'"
            });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(specificEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format for specificEmail"
            });
        }
    }

    // Class ID validation
    if (recipientType === 'class') {
        const { classId } = req.body;
        if (!classId) {
            return res.status(400).json({
                success: false,
                message: "classId is required when recipientType is 'class'"
            });
        }
        if (isNaN(classId) || parseInt(classId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "classId must be a positive number"
            });
        }
    }

    next();
};

// Validate Teacher Assignment Request
const validateTeacherAssignment = (req, res, next) => {
    const { teacherEmail, teacherName, className, subjectName } = req.body;

    if (!teacherEmail || !teacherName || !className || !subjectName) {
        return res.status(400).json({
            success: false,
            message: "All fields are required: teacherEmail, teacherName, className, subjectName"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(teacherEmail)) {
        return res.status(400).json({
            success: false,
            message: "Invalid teacher email format"
        });
    }

    next();
};

// Validate Assignment Reminder Request
const validateAssignmentReminder = (req, res, next) => {
    const { studentEmails, studentName, assignmentTitle, subjectName, dueDate } = req.body;

    if (!studentEmails || !studentName || !assignmentTitle || !subjectName || !dueDate) {
        return res.status(400).json({
            success: false,
            message: "All fields are required: studentEmails, studentName, assignmentTitle, subjectName, dueDate"
        });
    }

    // Check if studentEmails is valid
    const emails = typeof studentEmails === 'string' 
        ? studentEmails.split(',').map(e => e.trim()) 
        : (Array.isArray(studentEmails) ? studentEmails : []);

    if (emails.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one student email is required"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = emails.filter(e => !emailRegex.test(e));
    if (invalidEmails.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Invalid email(s): ${invalidEmails.join(', ')}`
        });
    }

    next();
};

// Validate Fee Reminder Request
const validateFeeReminder = (req, res, next) => {
    const { studentEmail, studentName, amount, dueDate } = req.body;

    if (!studentEmail || !studentName || !amount || !dueDate) {
        return res.status(400).json({
            success: false,
            message: "Required fields: studentEmail, studentName, amount, dueDate"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(studentEmail)) {
        return res.status(400).json({
            success: false,
            message: "Invalid student email format"
        });
    }

    if (isNaN(amount) || parseFloat(amount) <= 0) {
        return res.status(400).json({
            success: false,
            message: "Amount must be a positive number"
        });
    }

    next();
};

// =============================================
// SIMPLE RATE LIMITER (Prevent spam)
// =============================================
const emailRateLimit = new Map();

const rateLimiter = (req, res, next) => {
    const userId = req.user?.id || req.user?.userId || req.ip;
    const now = Date.now();
    const windowMs = 60000; // 1 minute
    const maxRequests = 5; // Max 5 emails per minute

    if (!emailRateLimit.has(userId)) {
        emailRateLimit.set(userId, []);
    }

    const userRequests = emailRateLimit.get(userId);
    const recentRequests = userRequests.filter(time => now - time < windowMs);

    if (recentRequests.length >= maxRequests) {
        return res.status(429).json({
            success: false,
            message: "Too many email requests. Please try again after 1 minute.",
            retryAfter: Math.ceil((windowMs - (now - recentRequests[0])) / 1000)
        });
    }

    recentRequests.push(now);
    emailRateLimit.set(userId, recentRequests);
    next();
};

// Clean up rate limit map every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, times] of emailRateLimit.entries()) {
        const valid = times.filter(t => now - t < 60000);
        if (valid.length === 0) {
            emailRateLimit.delete(key);
        } else {
            emailRateLimit.set(key, valid);
        }
    }
}, 300000);

// =============================================
// EMAIL ROUTES
// =============================================

// 1. Send General Notice (Admin)
router.post(
    "/send-notice",
    verifyToken,
    rateLimiter,
    validateSendNotice,
    sendNotice
);

// 2. Send Teacher Assignment Notification (Admin)
router.post(
    "/teacher-assigned",
    verifyToken,
    rateLimiter,
    validateTeacherAssignment,
    sendTeacherAssignmentNotification
);

// 3. Send Assignment Reminder to Students (Teacher)
router.post(
    "/assignment-reminder",
    verifyToken,
    rateLimiter,
    validateAssignmentReminder,
    sendAssignmentReminder
);

// 4. Send Fee Reminder (Admin/Accountant)
router.post(
    "/fee-reminder",
    verifyToken,
    rateLimiter,
    validateFeeReminder,
    sendFeeReminder
);

// =============================================
// HEALTH CHECK ROUTE
// =============================================
router.get("/health", (req, res) => {
    res.json({
        success: true,
        service: "Email Service",
        status: "running",
        timestamp: new Date().toISOString()
    });
});

module.exports = router;