// Path: Backend/Controller/Email/EmailController.js

const db = require("../../Model/dbConnect");
const { sendEmail, emailTemplates } = require("../../utils/emailService");

// =============================================
// SEND NOTICE TO TEACHERS/STUDENTS
// =============================================
const sendNotice = async (req, res) => {
    const { 
        recipientType,   // 'all_teachers', 'all_students', 'specific', 'class'
        subject,
        message,
        specificEmail,
        classId
    } = req.body;

    // ✅ Validate required fields
    if (!subject || !message) {
        return res.status(400).json({ 
            success: false,
            message: "Subject and message are required" 
        });
    }

    if (!recipientType) {
        return res.status(400).json({ 
            success: false,
            message: "Recipient type is required" 
        });
    }

    const senderName = req.user?.username || req.user?.name || "Administration";

    try {
        let recipients = [];
        let recipientEmails = [];

        // =============================================
        // 1. ALL TEACHERS
        // =============================================
        if (recipientType === 'all_teachers') {
            const [teachers] = await db.promise().query(
                "SELECT email, name, teacher_id FROM teachers WHERE status = 'Active'"
            );
            
            if (teachers.length === 0) {
                return res.status(404).json({ 
                    success: false,
                    message: "No active teachers found" 
                });
            }
            
            recipients = teachers;
            recipientEmails = teachers.map(t => t.email);
        }
        
        // =============================================
        // 2. ALL STUDENTS
        // =============================================
        else if (recipientType === 'all_students') {
            const [students] = await db.promise().query(
                "SELECT email, name, student_id FROM students WHERE status = 'Active'"
            );
            
            if (students.length === 0) {
                return res.status(404).json({ 
                    success: false,
                    message: "No active students found" 
                });
            }
            
            recipients = students;
            recipientEmails = students.map(s => s.email);
        }
        
        // =============================================
        // 3. SPECIFIC EMAIL
        // =============================================
        else if (recipientType === 'specific') {
            if (!specificEmail) {
                return res.status(400).json({ 
                    success: false,
                    message: "Email address is required for specific recipient" 
                });
            }
            
            // ✅ Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(specificEmail)) {
                return res.status(400).json({ 
                    success: false,
                    message: "Invalid email address format" 
                });
            }
            
            recipientEmails = [specificEmail];
            // ✅ Create dummy recipient object for notification
            recipients = [{ email: specificEmail }];
        }
        
        // =============================================
        // 4. SPECIFIC CLASS
        // =============================================
        else if (recipientType === 'class') {
            if (!classId) {
                return res.status(400).json({ 
                    success: false,
                    message: "Class ID is required" 
                });
            }
            
            const [students] = await db.promise().query(
                "SELECT email, name, student_id FROM students WHERE class_id = ? AND status = 'Active'",
                [classId]
            );
            
            if (students.length === 0) {
                return res.status(404).json({ 
                    success: false,
                    message: "No students found in this class" 
                });
            }
            
            recipients = students;
            recipientEmails = students.map(s => s.email);
        }
        
        // =============================================
        // 5. INVALID RECIPIENT TYPE
        // =============================================
        else {
            return res.status(400).json({ 
                success: false,
                message: "Invalid recipient type. Use: all_teachers, all_students, specific, or class" 
            });
        }

        // ✅ Final check
        if (recipientEmails.length === 0) {
            return res.status(400).json({ 
                success: false,
                message: "No recipients found" 
            });
        }

        // =============================================
        // PREPARE & SEND EMAIL
        // =============================================
        const emailContent = emailTemplates.generalAnnouncement(subject, message, senderName);
        
        const result = await sendEmail({
            to: recipientEmails.join(', '),
            subject: emailContent.subject,
            html: emailContent.html
        });

        if (!result.success) {
            return res.status(500).json({ 
                success: false,
                message: "Failed to send email",
                error: result.error 
            });
        }

        // =============================================
        // SAVE NOTIFICATION IN DATABASE
        // =============================================
        if (recipients.length > 0) {
            try {
                const notificationPromises = recipients.map(r => {
                    const userId = r.teacher_id || r.student_id || r.email || 'unknown';
                    const truncatedMessage = `📢 ${subject}: ${message.substring(0, 100)}`;
                    
                    return db.promise().query(
                        "INSERT INTO notifications (user_id, message, is_read, is_new, created_at) VALUES (?, ?, 0, 1, NOW())",
                        [String(userId), truncatedMessage]
                    );
                });
                
                await Promise.all(notificationPromises);
                console.log(`✅ Notifications saved for ${recipients.length} recipient(s)`);
            } catch (notifError) {
                console.error("⚠️ Failed to save notifications:", notifError.message);
                // Continue - email was sent successfully
            }
        }

        // =============================================
        // SUCCESS RESPONSE
        // =============================================
        res.json({
            success: true,
            message: `✅ Notice sent successfully to ${recipientEmails.length} recipient(s)`,
            recipientCount: recipientEmails.length,
            recipientType: recipientType,
            details: {
                messageId: result.messageId,
                response: result.response
            }
        });

    } catch (error) {
        console.error("❌ Send notice error:", error);
        res.status(500).json({ 
            success: false,
            message: "Failed to send notice",
            error: error.message 
        });
    }
};

// =============================================
// SEND TEACHER ASSIGNMENT NOTIFICATION
// =============================================
const sendTeacherAssignmentNotification = async (req, res) => {
    const { teacherEmail, teacherName, className, subjectName } = req.body;

    // ✅ Validate
    if (!teacherEmail || !teacherName || !className || !subjectName) {
        return res.status(400).json({ 
            success: false,
            message: "All fields are required: teacherEmail, teacherName, className, subjectName" 
        });
    }

    try {
        const emailContent = emailTemplates.newClassAssigned(teacherName, className, subjectName);
        
        const result = await sendEmail({
            to: teacherEmail,
            subject: emailContent.subject,
            html: emailContent.html
        });

        if (!result.success) {
            return res.status(500).json({ 
                success: false, 
                message: "Failed to send notification",
                error: result.error 
            });
        }

        res.json({ 
            success: true, 
            message: `✅ Assignment notification sent to ${teacherName}`,
            result 
        });
    } catch (error) {
        console.error("❌ Teacher assignment notification error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to send notification",
            error: error.message 
        });
    }
};

// =============================================
// SEND ASSIGNMENT REMINDER TO STUDENTS
// =============================================
const sendAssignmentReminder = async (req, res) => {
    const { studentEmails, studentName, assignmentTitle, subjectName, dueDate } = req.body;

    // ✅ Validate
    if (!studentEmails || !studentName || !assignmentTitle || !subjectName || !dueDate) {
        return res.status(400).json({ 
            success: false,
            message: "All fields are required: studentEmails, studentName, assignmentTitle, subjectName, dueDate" 
        });
    }

    try {
        const emailContent = emailTemplates.assignmentDueReminder(
            studentName, assignmentTitle, subjectName, dueDate
        );
        
        const result = await sendEmail({
            to: studentEmails,
            subject: emailContent.subject,
            html: emailContent.html
        });

        if (!result.success) {
            return res.status(500).json({ 
                success: false, 
                message: "Failed to send reminder",
                error: result.error 
            });
        }

        res.json({ 
            success: true, 
            message: `✅ Assignment reminder sent to ${studentName}`,
            result 
        });
    } catch (error) {
        console.error("❌ Assignment reminder error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to send reminder",
            error: error.message 
        });
    }
};

// =============================================
// SEND FEE REMINDER
// =============================================
const sendFeeReminder = async (req, res) => {
    const { studentEmail, studentName, parentName, amount, dueDate } = req.body;

    // ✅ Validate
    if (!studentEmail || !studentName || !amount || !dueDate) {
        return res.status(400).json({ 
            success: false,
            message: "Required fields: studentEmail, studentName, amount, dueDate" 
        });
    }

    try {
        const emailContent = emailTemplates.feePaymentReminder(
            studentName, amount, dueDate, parentName
        );
        
        const result = await sendEmail({
            to: studentEmail,
            subject: emailContent.subject,
            html: emailContent.html
        });

        if (!result.success) {
            return res.status(500).json({ 
                success: false, 
                message: "Failed to send fee reminder",
                error: result.error 
            });
        }

        res.json({ 
            success: true, 
            message: `✅ Fee reminder sent for ${studentName}`,
            result 
        });
    } catch (error) {
        console.error("❌ Fee reminder error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to send fee reminder",
            error: error.message 
        });
    }
};

// =============================================
// EXPORT ALL CONTROLLERS
// =============================================
module.exports = {
    sendNotice,
    sendTeacherAssignmentNotification,
    sendAssignmentReminder,
    sendFeeReminder
};