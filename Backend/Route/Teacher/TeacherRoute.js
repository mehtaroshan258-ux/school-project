const router = require("express").Router();
const verifyToken = require("../../Middleware/VerifyToken");
const upload = require("../../Middleware/upload");

const {
    // Existing imports
    addTeacher,
    getTeachers,
    getTeacherById,
    updateTeacher,
    deleteTeacher,
    uploadPhoto,
    getTeacherSubjects,
    getTeacherStudents,
    getTeacherAttendance,
    assignClass,
    getAssignedTeacher,
    getTeacherFullDetails,
    teacherDashboard,
    getTeacherDashboard,
    saveTeacherForm,
    getTeacherForm,
    updateTeacherStatus,
    getTeacherClasses,
    
    // 🆕 NEW IMPORTS
    getCompleteTeacherDashboard,
    getDetailedClasses,
    getDetailedStudents,
    getTeacherAssignmentsDetailed,
    getTeacherAttendanceOverview,
    getTeacherResultsOverview,
    getTeacherTimetableDetailed,
    getTeacherSalary,
    applyTeacherLeave,
    getTeacherLeaveHistory,
    getTeacherNotifications,
    updateTeacherProfile,
    getTeacherSyllabusProgress,
    getTeacherFeeCollection
} = require("../../Controller/Teacher/TeacherController");

// ========== 🆕 NEW TEACHER ROUTES (ADD FIRST - Most Specific) ==========

// Complete Dashboard
router.get("/complete-dashboard/:teacher_id", getCompleteTeacherDashboard);

// Detailed Classes
router.get("/detailed-classes/:teacher_id", getDetailedClasses);

// Detailed Students
router.get("/detailed-students/:teacher_id", getDetailedStudents);

// Detailed Assignments
router.get("/detailed-assignments/:teacher_id", getTeacherAssignmentsDetailed);

// Attendance Overview
router.get("/attendance-overview/:teacher_id", getTeacherAttendanceOverview);

// Results Overview
router.get("/results-overview/:teacher_id", getTeacherResultsOverview);

// Detailed Timetable
router.get("/detailed-timetable/:teacher_id", getTeacherTimetableDetailed);

// Salary Info
router.get("/salary/:teacher_id", getTeacherSalary);

// Fee Collection Summary
router.get("/fee-collection/:teacher_id", getTeacherFeeCollection);

// Leave Management
router.post("/leave/apply", applyTeacherLeave);
router.get("/leave/history/:teacher_id", getTeacherLeaveHistory);

// Notifications
router.get("/notifications/:teacher_id", getTeacherNotifications);

// Profile Update
router.put("/update-profile/:teacher_id", updateTeacherProfile);

// Syllabus Progress
router.get("/syllabus-progress/:teacher_id", getTeacherSyllabusProgress);

// ========== EXISTING TEACHER FORM ROUTES ==========
router.post("/form", verifyToken, upload.single("certificate"), saveTeacherForm);
router.get("/form/:id", getTeacherForm);
router.put("/form/status/:id", updateTeacherStatus);

// ========== EXISTING ASSIGNMENT ROUTES ==========
router.post("/assign-class", assignClass);
router.get("/assigned/:class_id/:subject_id", getAssignedTeacher);

// ========== EXISTING DASHBOARD ROUTES ==========
router.get("/dashboard/:id", teacherDashboard);
router.get("/summary/:id", getTeacherDashboard);

// ========== EXISTING TEACHER DATA ROUTES ==========
router.get("/classes/:id", getTeacherClasses);
router.get("/details/:id", getTeacherFullDetails);
router.get("/subjects/:id", getTeacherSubjects);
router.get("/students/:id", getTeacherStudents);
router.get("/attendance/:id", getTeacherAttendance);

// ========== EXISTING FILE UPLOAD ==========
router.post("/upload/:id", upload.single("photo"), uploadPhoto);

// ========== EXISTING ADD TEACHER ==========
router.post("/add", addTeacher);

// ========== GET TEACHER BY ID (MUST BE BEFORE GENERIC "/") ==========
router.get("/:id", getTeacherById);

// ========== GENERIC ROUTES (MUST BE LAST) ==========
router.get("/", getTeachers);
router.put("/:id", updateTeacher);
router.delete("/:id", deleteTeacher);

module.exports = router;