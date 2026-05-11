// Path: Backend/utils/emailService.js

const nodemailer = require("nodemailer");

// =============================================
// TRANSPORTER - Gmail connection setup
// =============================================
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER || "your-school@gmail.com",
        pass: process.env.EMAIL_PASS || "your-app-password"
    }
});

// =============================================
// VERIFY CONNECTION (Server start pe check hoga)
// =============================================
const verifyConnection = async () => {
    try {
        await transporter.verify();
        console.log("✅ Email server ready to send messages");
        return true;
    } catch (error) {
        console.error("❌ Email server connection failed:", error.message);
        return false;
    }
};

// =============================================
// MAIN SEND EMAIL FUNCTION
// =============================================
const sendEmail = async (options) => {
    try {
        const mailOptions = {
            from: `"Learnify School" <${process.env.EMAIL_USER || "your-school@gmail.com"}>`,
            to: options.to,
            subject: options.subject,
            html: options.html,
            cc: options.cc || undefined,
            bcc: options.bcc || undefined
        };

        const info = await transporter.sendMail(mailOptions);
        
        console.log("✅ Email sent successfully!");
        console.log("   Message ID:", info.messageId);
        console.log("   To:", options.to);
        console.log("   Subject:", options.subject);
        
        return { 
            success: true, 
            messageId: info.messageId,
            response: info.response 
        };
        
    } catch (error) {
        console.error("❌ Email send failed:", error.message);
        return { 
            success: false, 
            error: error.message 
        };
    }
};

// =============================================
// COMMON HEADER & FOOTER COMPONENTS
// =============================================

// 🏫 Learnify Logo + Brand Header
const getBrandHeader = (title, gradientColors, emoji) => {
    return `
    <!-- LOGO HEADER -->
    <div style="background:${gradientColors};padding:30px;text-align:center;">
        <table style="margin:0 auto;">
            <tr>
                <td style="vertical-align:middle;">
                    <div style="width:50px;height:50px;background:white;border-radius:12px;display:inline-block;text-align:center;line-height:50px;font-size:28px;margin-right:15px;box-shadow:0 4px 15px rgba(0,0,0,0.2);">
                        🏫
                    </div>
                </td>
                <td style="vertical-align:middle;text-align:left;">
                    <h2 style="color:white;margin:0;font-size:22px;font-weight:bold;">Learnify School</h2>
                    <p style="color:rgba(255,255,255,0.9);margin:3px 0 0;font-size:12px;letter-spacing:1px;">EDUCATION MANAGEMENT SYSTEM</p>
                </td>
            </tr>
        </table>
        <h1 style="color:white;margin:20px 0 0;font-size:24px;font-weight:bold;">${emoji} ${title}</h1>
    </div>`;
};

// 📧 Professional Footer
const getBrandFooter = (extraText = '') => {
    return `
    <!-- FOOTER -->
    <div style="background:#f8f9fa;padding:20px;text-align:center;border-top:1px solid #eee;">
        <table style="margin:0 auto;">
            <tr>
                <td style="text-align:center;">
                    <p style="color:#333;font-size:13px;font-weight:bold;margin:0;">🏫 Learnify School</p>
                    <p style="color:#888;font-size:11px;margin:3px 0;">Education Management System</p>
                </td>
            </tr>
            <tr>
                <td style="padding-top:10px;">
                    <div style="display:inline-block;margin:0 8px;color:#888;font-size:11px;">📧 support@learnify.com</div>
                    <div style="display:inline-block;margin:0 8px;color:#888;font-size:11px;">📞 +91 1234567890</div>
                    <div style="display:inline-block;margin:0 8px;color:#888;font-size:11px;">🌐 learnify.school</div>
                </td>
            </tr>
            <tr>
                <td style="padding-top:15px;">
                    <p style="color:#aaa;font-size:10px;margin:0;">© ${new Date().getFullYear()} Learnify School Management System. All rights reserved.</p>
                    <p style="color:#bbb;font-size:9px;margin:5px 0 0;">${extraText || 'This is an automated message from Learnify ERP'}</p>
                </td>
            </tr>
            <tr>
                <td style="padding-top:8px;">
                    <a href="#" style="display:inline-block;margin:0 5px;text-decoration:none;color:#667eea;font-size:10px;">Privacy Policy</a>
                    <span style="color:#ccc;font-size:10px;">|</span>
                    <a href="#" style="display:inline-block;margin:0 5px;text-decoration:none;color:#667eea;font-size:10px;">Terms</a>
                    <span style="color:#ccc;font-size:10px;">|</span>
                    <a href="#" style="display:inline-block;margin:0 5px;text-decoration:none;color:#667eea;font-size:10px;">Unsubscribe</a>
                </td>
            </tr>
        </table>
    </div>`;
};

// =============================================
// EMAIL TEMPLATES - Beautiful HTML designs
// =============================================
const emailTemplates = {
    
    // =============================================
    // 1. ADMIN → TEACHER: Class Assignment Notice
    // =============================================
    newClassAssigned: (teacherName, className, subjectName) => {
        return {
            subject: `📚 New Class Assigned: Class ${className} - ${subjectName}`,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
        
        ${getBrandHeader('New Class Assignment', 'linear-gradient(135deg,#667eea,#764ba2)', '🎉')}
        
        <!-- Body -->
        <div style="padding:30px;">
            <p style="font-size:16px;color:#333;">Dear <strong>${teacherName}</strong>,</p>
            <p style="font-size:15px;color:#555;line-height:1.6;">Great news! You have been assigned to a new class at <strong>Learnify School</strong>. Here are the details:</p>
            
            <div style="background:#f8f9fa;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #667eea;">
                <table style="width:100%;">
                    <tr>
                        <td style="padding:8px 0;color:#555;">📖 <strong>Class:</strong></td>
                        <td style="font-weight:bold;color:#333;font-size:16px;">Class ${className}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">📚 <strong>Subject:</strong></td>
                        <td style="font-weight:bold;color:#333;font-size:16px;">${subjectName}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">🏫 <strong>School:</strong></td>
                        <td style="color:#667eea;font-weight:bold;">Learnify School</td>
                    </tr>
                </table>
            </div>
            
            <p style="font-size:15px;color:#555;">📌 <strong>Action Required:</strong> Please login to your dashboard to access the class roster, student details, and teaching materials.</p>
            
            <div style="text-align:center;margin:30px 0;">
                <a href="http://localhost:5173/teacher-dashboard" style="background:linear-gradient(135deg,#667eea,#764ba2);color:white;padding:14px 40px;text-decoration:none;border-radius:30px;font-weight:bold;font-size:16px;display:inline-block;box-shadow:0 4px 15px rgba(102,126,234,0.4);">🚀 Go to Dashboard</a>
            </div>
        </div>
        
        ${getBrandFooter()}
    </div>
</body>
</html>`
        };
    },
    
    // =============================================
    // 2. ADMIN → ALL: General Notice / Announcement
    // =============================================
    generalAnnouncement: (title, message, senderName) => {
        return {
            subject: `📢 ${title}`,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
        
        ${getBrandHeader('School Announcement', 'linear-gradient(135deg,#f093fb,#f5576c)', '📢')}
        
        <!-- Body -->
        <div style="padding:30px;">
            <h2 style="color:#333;margin-top:0;font-size:20px;">${title}</h2>
            
            <div style="background:#fff3cd;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #ffc107;">
                <p style="font-size:15px;color:#555;line-height:1.8;margin:0;">${message}</p>
            </div>
            
            <div style="text-align:right;margin-top:20px;">
                <p style="font-size:14px;color:#888;margin:0;">— <strong>${senderName}</strong></p>
                <p style="font-size:12px;color:#aaa;margin:5px 0 0;">Administration • Learnify School</p>
            </div>
            
            <div style="text-align:center;margin:30px 0;">
                <a href="http://localhost:5173/dashboard" style="background:linear-gradient(135deg,#f093fb,#f5576c);color:white;padding:12px 35px;text-decoration:none;border-radius:30px;font-weight:bold;font-size:15px;display:inline-block;box-shadow:0 4px 15px rgba(240,147,251,0.4);">📋 View Dashboard</a>
            </div>
        </div>
        
        ${getBrandFooter()}
    </div>
</body>
</html>`
        };
    },
    
    // =============================================
    // 3. TEACHER → STUDENT: Assignment Reminder
    // =============================================
    assignmentDueReminder: (studentName, assignmentTitle, subjectName, dueDate) => {
        return {
            subject: `⏰ Assignment Due Reminder: ${assignmentTitle}`,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
        
        ${getBrandHeader('Assignment Reminder', 'linear-gradient(135deg,#4facfe,#00f2fe)', '⏰')}
        
        <!-- Body -->
        <div style="padding:30px;">
            <p style="font-size:16px;color:#333;">Dear <strong>${studentName}</strong>,</p>
            <p style="font-size:15px;color:#555;">This is a friendly reminder from <strong>Learnify School</strong> that your assignment is due soon:</p>
            
            <div style="background:#e3f2fd;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #2196F3;">
                <table style="width:100%;">
                    <tr>
                        <td style="padding:8px 0;color:#555;">📝 <strong>Assignment:</strong></td>
                        <td style="font-weight:bold;color:#333;">${assignmentTitle}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">📚 <strong>Subject:</strong></td>
                        <td style="font-weight:bold;color:#333;">${subjectName}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">📅 <strong>Due Date:</strong></td>
                        <td style="font-weight:bold;color:#e74c3c;font-size:16px;">${dueDate}</td>
                    </tr>
                </table>
            </div>
            
            <div style="background:#ffeaa7;padding:15px;border-radius:8px;margin:15px 0;">
                <p style="font-size:14px;color:#d63031;margin:0;">⚠️ <strong>Important:</strong> Please submit before the deadline to avoid grade penalties.</p>
            </div>
            
            <div style="text-align:center;margin:30px 0;">
                <a href="http://localhost:5173/student/assignments" style="background:linear-gradient(135deg,#4facfe,#00f2fe);color:white;padding:14px 40px;text-decoration:none;border-radius:30px;font-weight:bold;font-size:16px;display:inline-block;box-shadow:0 4px 15px rgba(79,172,254,0.4);">📤 Submit Assignment</a>
            </div>
        </div>
        
        ${getBrandFooter('Stay focused and keep learning! 📚')}
    </div>
</body>
</html>`
        };
    },
    
    // =============================================
    // 4. ADMIN → STUDENT: Fee Payment Reminder
    // =============================================
    feePaymentReminder: (studentName, amount, dueDate, parentName) => {
        return {
            subject: `💰 Fee Payment Reminder - ₹${amount} Due`,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
        
        ${getBrandHeader('Fee Payment Reminder', 'linear-gradient(135deg,#fa709a,#fee140)', '💰')}
        
        <!-- Body -->
        <div style="padding:30px;">
            <p style="font-size:16px;color:#333;">Dear <strong>${parentName || studentName}</strong>,</p>
            <p style="font-size:15px;color:#555;">This is a reminder from <strong>Learnify School</strong> regarding pending fee payment for:</p>
            
            <div style="background:#fff3cd;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #ffc107;">
                <table style="width:100%;">
                    <tr>
                        <td style="padding:8px 0;color:#555;">👤 <strong>Student:</strong></td>
                        <td style="font-weight:bold;color:#333;">${studentName}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">💰 <strong>Amount Due:</strong></td>
                        <td style="font-weight:bold;color:#e74c3c;font-size:18px;">₹${amount}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">📅 <strong>Due Date:</strong></td>
                        <td style="font-weight:bold;color:#e74c3c;">${dueDate}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">🏫 <strong>School:</strong></td>
                        <td style="color:#667eea;">Learnify School</td>
                    </tr>
                </table>
            </div>
            
            <div style="background:#ffe0e0;padding:15px;border-radius:8px;margin:15px 0;">
                <p style="font-size:14px;color:#c0392b;margin:0;">⚠️ <strong>Late Fee Alert:</strong> Payments after due date will incur ₹100/day late fee.</p>
            </div>
            
            <p style="font-size:15px;color:#555;"><strong>Payment Options:</strong></p>
            <ul style="color:#555;font-size:14px;line-height:1.8;">
                <li>🏦 Online Transfer: A/C 1234567890, IFSC: ABCD0123456</li>
                <li>💳 Pay at School Office (9 AM - 3 PM)</li>
                <li>📱 UPI: learnify@bank</li>
            </ul>
            
            <div style="text-align:center;margin:30px 0;">
                <a href="http://localhost:5173/student/fees" style="background:linear-gradient(135deg,#fa709a,#fee140);color:white;padding:14px 40px;text-decoration:none;border-radius:30px;font-weight:bold;font-size:16px;display:inline-block;box-shadow:0 4px 15px rgba(250,112,154,0.4);">💳 Pay Now</a>
            </div>
        </div>
        
        ${getBrandFooter('For payment queries, contact: accounts@learnify.com')}
    </div>
</body>
</html>`
        };
    },
    
    // =============================================
    // 5. SIMPLE TEXT NOTICE (Quick messages)
    // =============================================
    simpleNotice: (title, message) => {
        return {
            subject: title,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
        
        ${getBrandHeader(title, 'linear-gradient(135deg,#667eea,#764ba2)', '📧')}
        
        <!-- Body -->
        <div style="padding:30px;">
            <div style="background:#f8f9fa;padding:25px;border-radius:10px;border:1px solid #e0e0e0;">
                <p style="font-size:15px;color:#555;line-height:1.8;margin:0;">${message}</p>
            </div>
            
            <div style="text-align:center;margin-top:25px;">
                <p style="font-size:12px;color:#aaa;">— Learnify School Administration</p>
            </div>
        </div>
        
        ${getBrandFooter()}
    </div>
</body>
</html>`
        };
    },

    // =============================================
    // 6. WELCOME EMAIL (New User Registration)
    // =============================================
    welcomeEmail: (userName, userRole, loginLink) => {
        return {
            subject: `🎓 Welcome to Learnify School, ${userName}!`,
            html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
        
        ${getBrandHeader('Welcome to Learnify!', 'linear-gradient(135deg,#11998e,#38ef7d)', '🎓')}
        
        <div style="padding:30px;">
            <p style="font-size:16px;color:#333;">Dear <strong>${userName}</strong>,</p>
            <p style="font-size:15px;color:#555;line-height:1.8;">Welcome to <strong>Learnify School Management System</strong>! Your account has been created successfully.</p>
            
            <div style="background:#e8f5e9;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #4caf50;">
                <table style="width:100%;">
                    <tr>
                        <td style="padding:8px 0;color:#555;">👤 <strong>Name:</strong></td>
                        <td style="font-weight:bold;color:#333;">${userName}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">👔 <strong>Role:</strong></td>
                        <td style="font-weight:bold;color:#4caf50;">${userRole}</td>
                    </tr>
                    <tr>
                        <td style="padding:8px 0;color:#555;">🏫 <strong>School:</strong></td>
                        <td style="color:#667eea;">Learnify School</td>
                    </tr>
                </table>
            </div>
            
            <div style="text-align:center;margin:30px 0;">
                <a href="${loginLink || 'http://localhost:5173'}" style="background:linear-gradient(135deg,#11998e,#38ef7d);color:white;padding:14px 40px;text-decoration:none;border-radius:30px;font-weight:bold;font-size:16px;display:inline-block;box-shadow:0 4px 15px rgba(56,239,125,0.4);">🔑 Login Now</a>
            </div>
            
            <p style="font-size:14px;color:#888;">📌 <strong>Getting Started:</strong></p>
            <ul style="color:#555;font-size:13px;line-height:1.8;">
                <li>Complete your profile</li>
                <li>Explore the dashboard</li>
                <li>Check your notifications</li>
            </ul>
        </div>
        
        ${getBrandFooter('We\'re excited to have you on board! 🎉')}
    </div>
</body>
</html>`
        };
    }
};

// =============================================
// EXPORT
// =============================================
module.exports = { 
    sendEmail, 
    emailTemplates, 
    verifyConnection 
};