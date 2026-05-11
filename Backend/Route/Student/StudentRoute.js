const router = require("express").Router();
const upload = require("../../Middleware/upload");

const {
  addStudent,
  getStudents,
  updateStudent,
  deleteStudent,
  uploadStudentPhoto,
  getStudentFees,
  markAttendance,
  getAttendanceByMonth,
  getTeacherReport,
  getStudentsByClass,
  studentDashboard,
  getTeacherStudents,
  getTeacherResults,
  getAssignments,
  assignStudentToTeacher,
  getTeachersByClass,
  submitStudentForm,
  getStudentFormStatus,
  updateStudentFormStatus,
  getStudentDashboard,
  getStudentClasses,
  getStudentAssignments,
  getStudentAttendance,
  getStudentResults,
  getStudentTimetable,
  getStudentById,
  // 🆕 NEW IMPORTS
  getCompleteStudentDashboard,
  getDetailedAttendance,
  getDetailedTimetable,
  getDetailedAssignments,
  getDetailedResults,
  getSyllabusProgress,
  getDetailedFees,
  submitAssignmentByStudent,
  applyForLeave,
  getLeaveHistory,
  getMyTeachers,
  getMyNotifications,
  updateMyProfile,
  changeStudentPassword
} = require("../../Controller/Student/StudentController");

// ========== 🆕 NEW STUDENT DASHBOARD & FEATURES ==========
// Complete Dashboard (with all real data)
router.get("/complete-dashboard/:student_id", getCompleteStudentDashboard);

// Detailed Attendance (Calendar View)
router.get("/detailed-attendance/:student_id", getDetailedAttendance);

// Detailed Timetable (Grouped by Day)
router.get("/detailed-timetable/:student_id", getDetailedTimetable);

// Detailed Assignments (with submission status)
router.get("/detailed-assignments/:student_id", getDetailedAssignments);
router.post("/submit-assignment", upload.single("file"), submitAssignmentByStudent);

// Detailed Results/Marksheet
router.get("/detailed-results/:student_id", getDetailedResults);

// Syllabus Progress Tracker
router.get("/syllabus-progress/:student_id", getSyllabusProgress);

// Detailed Fees (with summary)
router.get("/detailed-fees/:student_id", getDetailedFees);

// Leave Management
router.post("/leave/apply", applyForLeave);
router.get("/leave/history/:student_id", getLeaveHistory);

// My Teachers List
router.get("/my-teachers/:student_id", getMyTeachers);

// My Notifications
router.get("/my-notifications/:student_id", getMyNotifications);

// Profile Management
router.put("/update-profile/:student_id", updateMyProfile);
router.put("/change-password/:student_id", changeStudentPassword);

// ========== EXISTING STUDENT FORM ROUTES ==========
router.post("/form/submit", submitStudentForm);
router.get("/form/status/:user_id", getStudentFormStatus);
router.put("/form/status/:user_id", updateStudentFormStatus);

// ========== EXISTING DASHBOARD ROUTES ==========
router.get("/dashboard/data/:id", getStudentDashboard);
router.get("/dashboard/:id", studentDashboard);

// ========== EXISTING STUDENT DATA ROUTES ==========
router.get("/my-classes/:id", getStudentClasses);
router.get("/assignments/:id", getStudentAssignments);
router.get("/attendance/:id", getStudentAttendance);
router.get("/results/:id", getStudentResults);
router.get("/timetable/:id", getStudentTimetable);

// ========== EXISTING TEACHER-STUDENT MAPPING ==========
router.post("/assign", assignStudentToTeacher);
router.get("/teachers/:class_id", getTeachersByClass);

// ========== EXISTING FILE UPLOAD & FEES ==========
router.post("/upload/:id", upload.single("photo"), uploadStudentPhoto);
router.get("/fees/:id", getStudentFees);

// ========== EXISTING ATTENDANCE ROUTES ==========
router.post("/attendance", markAttendance);
router.get("/attendance/month", getAttendanceByMonth);

// ========== EXISTING TEACHER ROUTES ==========
router.get("/report/:teacher_id", getTeacherReport);
router.get("/class/:class_id", getStudentsByClass);
router.get("/teacher/students/:id", getTeacherStudents);
router.get("/teacher/results/:id", getTeacherResults);
router.get("/assignments/:teacher_id", getAssignments);

// ========== GET STUDENT BY ID (MUST BE BEFORE GENERIC "/") ==========
router.get("/:id", getStudentById);

// ========== GENERIC ROUTES (MUST BE LAST) ==========
router.get("/", getStudents);
router.post("/add", addStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

module.exports = router;