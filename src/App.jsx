import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import PublicLayout from './layouts/PublicLayout';

// Lazy-loaded Public School Website Pages
const HomePage = lazy(() => import('./pages/public/HomePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const AcademicsPage = lazy(() => import('./pages/public/AcademicsPage'));
const AcademicProgramDetailsPage = lazy(() => import('./pages/public/AcademicProgramDetailsPage'));
const AdmissionsPage = lazy(() => import('./pages/public/AdmissionsPage'));
const CampusLifePage = lazy(() => import('./pages/public/CampusLifePage'));
const FacilitiesPage = lazy(() => import('./pages/public/FacilitiesPage'));
const FacultyPage = lazy(() => import('./pages/public/FacultyPage'));
const NewsEventsPage = lazy(() => import('./pages/public/NewsEventsPage'));
const EventDetailsPage = lazy(() => import('./pages/public/EventDetailsPage'));
const GalleryPage = lazy(() => import('./pages/public/GalleryPage'));
const FaqPage = lazy(() => import('./pages/public/FaqPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/public/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/public/TermsOfServicePage'));
const PublicNotFoundPage = lazy(() => import('./pages/public/PublicNotFoundPage'));

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import Schools from './pages/superadmin/Schools';
import Users from './pages/superadmin/Users';
import Analytics from './pages/superadmin/Analytics';
import Settings from './pages/superadmin/Settings';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import Students from './pages/admin/Students';
import AdminStudentProfile from './pages/admin/StudentProfile';
import EnrollStudent from './pages/admin/EnrollStudent';
import AdminParents from './pages/admin/Parents';
import CreateTeacher from './pages/admin/CreateTeacher';
import AdminTeacherProfile from './pages/admin/TeacherProfile';
import EditTeacher from './pages/admin/EditTeacher';
import Teachers from './pages/admin/Teachers';
import Classes from './pages/admin/Classes';
import Subjects from './pages/admin/Subjects';
import AdminAttendance from './pages/admin/Attendance';
import Exams from './pages/admin/Examinations';
import AdminExamPapers from './pages/admin/Examinations';
import Results from './pages/admin/Results';
import Fees from './pages/admin/Fees';
import Timetable from './pages/admin/Timetable';
import Library from './pages/admin/Library';
import Transport from './pages/admin/Transport';
import Notices from './pages/admin/Notices';
import Reports from './pages/admin/Reports';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherAssignments from './pages/teacher/Assignments';
import TeacherResults from './pages/teacher/Examinations';
import TeacherClasses from './pages/teacher/Classes';
import TeacherProfile from './pages/teacher/Profile';
import TeacherTimetable from './pages/teacher/Timetable';
import TeacherExamPapers from './pages/teacher/Examinations';
// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentAttendance from './pages/student/Attendance';
import StudentResults from './pages/student/Examinations';
import StudentFees from './pages/student/Fees';
import StudentAssignments from './pages/student/Assignments';
import StudentTimetable from './pages/student/Timetable';

// Parent Pages
import ParentDashboard from './pages/parent/Dashboard';
import Children from './pages/parent/Children';
import ParentAttendance from './pages/parent/Attendance';
import ParentResults from './pages/parent/Results';
import ParentFees from './pages/parent/Fees';

// Coordinator Pages
import CoordinatorDashboard from './pages/coordinator/Dashboard';
import Departments from './pages/coordinator/Departments';
import CoordinatorAttendance from './pages/coordinator/Attendance';
import CoordinatorReports from './pages/coordinator/Reports';

// Examination Pages
import ExaminationDashboard from './pages/examination/Dashboard';
import ExaminationExams from './pages/examination/Exams';
import ExaminationResults from './pages/examination/Results';
import DateSheets from './pages/examination/DateSheets';

// Common Pages
import Unauthorized from './pages/common/Unauthorized';
import Profile from './pages/common/Profile';

// Protected Route Component
import ProtectedRoute from './components/common/ProtectedRoute';

const App = () => {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070D19]">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <Routes>
          {/* Public School Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/academics" element={<AcademicsPage />} />
            <Route path="/academics/:slug" element={<AcademicProgramDetailsPage />} />
            <Route path="/admissions" element={<AdmissionsPage />} />
            <Route path="/campus-life" element={<CampusLifePage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/faculty" element={<FacultyPage />} />
            <Route path="/news" element={<NewsEventsPage />} />
            <Route path="/news/:id" element={<EventDetailsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          </Route>

          {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Route>

        {/* Super Admin Routes */}
        <Route
          path="/superadmin"
          element={
            <ProtectedRoute roles={['superadmin']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
          <Route path="dashboard" element={<SuperAdminDashboard />} />
          <Route path="schools" element={<Schools />} />
          <Route path="users" element={<Users />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="students/:id" element={<AdminStudentProfile />} />
          <Route path="student-enrollment" element={<EnrollStudent />} />
          <Route path="parents" element={<AdminParents />} />
          <Route path="students/enroll" element={<Navigate to="/admin/student-enrollment" replace />} />
          <Route path="teachers" element={<Teachers />} />
          <Route path="teachers/create" element={<CreateTeacher />} />
          <Route path="teachers/:id" element={<AdminTeacherProfile />} />
          <Route path="teachers/:id/edit" element={<EditTeacher />} />
          <Route path="classes" element={<Classes />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="attendance" element={<AdminAttendance />} />
          <Route path="exams" element={<Exams />} />
          <Route path="exams/papers" element={<AdminExamPapers />} />
          <Route path="results" element={<Results />} />
          <Route path="fees" element={<Fees />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="library" element={<Library />} />
          <Route path="transport" element={<Transport />} />
          <Route path="notices" element={<Notices />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Teacher Routes */}
        <Route
          path="/teacher"
          element={
            <ProtectedRoute roles={['teacher']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/teacher/dashboard" replace />} />
          <Route path="dashboard" element={<TeacherDashboard />} />
          <Route path="attendance" element={<TeacherAttendance />} />
          <Route path="assignments" element={<TeacherAssignments />} />
          <Route path="exam-papers" element={<TeacherExamPapers />} />
          <Route path="results" element={<TeacherResults />} />
          <Route path="classes" element={<TeacherClasses />} />
          <Route path="profile" element={<TeacherProfile />} />
          <Route path="timetable" element={<TeacherTimetable />} />
        </Route>

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute roles={['student']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="fees" element={<StudentFees />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="timetable" element={<StudentTimetable />} />
        </Route>

        {/* Parent Routes */}
        <Route
          path="/parent"
          element={
            <ProtectedRoute roles={['parent']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/parent/dashboard" replace />} />
          <Route path="dashboard" element={<ParentDashboard />} />
          <Route path="children" element={<Children />} />
          <Route path="attendance" element={<ParentAttendance />} />
          <Route path="results" element={<ParentResults />} />
          <Route path="fees" element={<ParentFees />} />
        </Route>

        {/* Coordinator Routes */}
        <Route
          path="/coordinator"
          element={
            <ProtectedRoute roles={['coordinator']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/coordinator/dashboard" replace />} />
          <Route path="dashboard" element={<CoordinatorDashboard />} />
          <Route path="departments" element={<Departments />} />
          <Route path="attendance" element={<CoordinatorAttendance />} />
          <Route path="reports" element={<CoordinatorReports />} />
        </Route>

        {/* Examination Routes */}
        <Route
          path="/examination"
          element={
            <ProtectedRoute roles={['examination']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/examination/dashboard" replace />} />
          <Route path="dashboard" element={<ExaminationDashboard />} />
          <Route path="exams" element={<ExaminationExams />} />
          <Route path="results" element={<ExaminationResults />} />
          <Route path="datesheets" element={<DateSheets />} />
        </Route>

        {/* Common Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Profile />} />
        </Route>
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route element={<PublicLayout />}>
          <Route path="*" element={<PublicNotFoundPage />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
};

export default App;