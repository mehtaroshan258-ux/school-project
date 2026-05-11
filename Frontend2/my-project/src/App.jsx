import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import StudentList from "./pages/StudentList";
import TeacherList from "./pages/TeacherList";
import StudentProfile from "./pages/StudentProfile";
import TeacherProfile from "./pages/TeacherProfile";
import Roles from "./pages/Roles";
import AdminProfile from "./pages/AdminProfile";
import Users from "./pages/Users";
import DashboardLayout from "./layouts/DashboardLayout";
import useAuth from "./store/useAuth";
import Classes from "./pages/Classes";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherForm from "./pages/TeacherForm";
import UserDetails from "./pages/UserDetails";
import TeachersideProfile from "./pages/TeachersideProfile";
import StudentForm from "./pages/StudentForm";

// ✅ Student Pages
import StudentMyClasses from "./pages/student/StudentMyClasses";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentFees from "./pages/student/StudentFees";
import StudentResults from "./pages/student/StudentResults";
import StudentTimetable from "./pages/student/StudentTimetable";
import StudentOwnProfile from "./pages/student/StudentOwnProfile";

// 🆕 NEW STUDENT PAGES
import StudentLeaveApply from "./pages/student/StudentLeaveApply";
import StudentSyllabus from "./pages/student/StudentSyllabus";
import StudentTeachers from "./pages/student/StudentTeachers";
import StudentNotifications from "./pages/student/StudentNotifications";
import StudentExams from "./pages/student/StudentExams";           // 🆕 ADDED

// 🆕 NEW TEACHER PAGES
import TeacherClasses from "./pages/teacher/TeacherClasses";
import TeacherStudents from "./pages/teacher/TeacherStudents";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";
import TeacherAttendance from "./pages/teacher/TeacherAttendance";
import TeacherResults from "./pages/teacher/TeacherResults";
import TeacherTimetable from "./pages/teacher/TeacherTimetable";
import TeacherSyllabus from "./pages/teacher/TeacherSyllabus";
import TeacherLeaveApply from "./pages/teacher/TeacherLeaveApply";
import TeacherNotifications from "./pages/teacher/TeacherNotifications";
import TeacherSalary from "./pages/teacher/TeacherSalary";
import TeacherExams from "./pages/teacher/TeacherExams";           // 🆕 ADDED
import TeacherReportCards from "./pages/teacher/TeacherReportCards"; // 🆕 ADDED

// 🆕 NEW ADMIN PAGES
import Approvals from "./pages/admin/Approvals";
import FeeManagement from "./pages/admin/FeeManagement";
import AttendanceReports from "./pages/admin/AttendanceReports";
import ExamManagement from "./pages/admin/ExamManagement";
import TimetableCreator from "./pages/admin/TimetableCreator";
import ReportCards from "./pages/admin/ReportCards";
import SendNotice from './pages/admin/SendNotice';

// 🆕 Providers
import { StudentProvider } from "./context/StudentContext";
import { TeacherProvider } from "./context/TeacherContext";

function App() {
  const { token } = useAuth();
  const role = localStorage.getItem('role');

  // Routes component
  const AppRoutes = () => (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={token ? <DashboardLayout /> : <Navigate to="/" />}>
        
        {/* Admin Routes */}
        <Route path="/admin-profile" element={<AdminProfile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<Users />} />
        <Route path="/roles" element={<Roles />} />
        <Route path="/classes" element={<Classes />} />
        <Route path="/teachers" element={<TeacherList />} />
        <Route path="/students" element={<StudentList />} />
        <Route path="/student/:id" element={<StudentProfile />} />
        <Route path="/teacher/:id" element={<TeacherProfile />} />
        <Route path="/user-details/:id" element={<UserDetails />} />

        {/* 🆕 NEW ADMIN ROUTES */}
        <Route path="/approvals" element={<Approvals />} />
        <Route path="/fees" element={<FeeManagement />} />
        <Route path="/attendance-reports" element={<AttendanceReports />} />
        <Route path="/exams" element={<ExamManagement />} />
        <Route path="/timetable-creator" element={<TimetableCreator />} />
        <Route path="/report-cards" element={<ReportCards />} />
        <Route path="/send-notice" element={<SendNotice />} />
        
        {/* Teacher Routes */}
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/teacher-form" element={<TeacherForm />} />
        <Route path="/teacher-profile" element={<TeachersideProfile />} />

        {/* 🆕 NEW TEACHER ROUTES */}
        <Route path="/teacher/my-classes" element={<TeacherClasses />} />
        <Route path="/teacher/my-students" element={<TeacherStudents />} />
        <Route path="/teacher/my-assignments" element={<TeacherAssignments />} />
        <Route path="/teacher/my-attendance" element={<TeacherAttendance />} />
        <Route path="/teacher/my-results" element={<TeacherResults />} />
        <Route path="/teacher/my-timetable" element={<TeacherTimetable />} />
        <Route path="/teacher/syllabus" element={<TeacherSyllabus />} />
        <Route path="/teacher/leave" element={<TeacherLeaveApply />} />
        <Route path="/teacher/notifications" element={<TeacherNotifications />} />
        <Route path="/teacher/salary" element={<TeacherSalary />} />
        <Route path="/teacher/exams" element={<TeacherExams />} />              // 🆕 ADDED
        <Route path="/teacher/report-cards" element={<TeacherReportCards />} /> // 🆕 ADDED

        {/* Student Routes */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student-form" element={<StudentForm />} />
        
        {/* Student Profile */}
        <Route path="/student/profile" element={<StudentOwnProfile />} />

        {/* Student Specific Pages */}
        <Route path="/student/classes" element={<StudentMyClasses />} />
        <Route path="/student/assignments" element={<StudentAssignments />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />
        <Route path="/student/fees" element={<StudentFees />} />
        <Route path="/student/results" element={<StudentResults />} />
        <Route path="/student/timetable" element={<StudentTimetable />} />

        {/* 🆕 NEW STUDENT ROUTES */}
        <Route path="/student/leave" element={<StudentLeaveApply />} />
        <Route path="/student/syllabus" element={<StudentSyllabus />} />
        <Route path="/student/teachers" element={<StudentTeachers />} />
        <Route path="/student/notifications" element={<StudentNotifications />} />
        <Route path="/student/exams" element={<StudentExams />} />              // 🆕 ADDED

      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );

  // Wrap with appropriate provider based on role
  return (
    <>
      <Toaster position="top-right" />
      
      {role === 'Student' ? (
        <StudentProvider>
          <AppRoutes />
        </StudentProvider>
      ) : role === 'Teacher' ? (
        <TeacherProvider>
          <AppRoutes />
        </TeacherProvider>
      ) : (
        <AppRoutes />
      )}
    </>
  );
}

export default App;