import { Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

import StudentLogin from "./pages/auth/StudentLogin";
import ForgotPassword from "./pages/auth/ForgotPassword";
import StudentRegister from "./pages/auth/StudentRegister";
import FacultyLogin from "./pages/auth/FacultyLogin";
import FacultyRegister from "./pages/auth/FacultyRegister";
import AdminLogin from "./pages/auth/AdminLogin";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentMaterials from "./pages/student/StudentMaterials";
import StudentAnnouncements from "./pages/student/StudentAnnouncements";
import StudentQuizzes from "./pages/student/StudentQuizzes";
import QuizAttempt from "./pages/student/QuizAttempt";
import StudentResults from "./pages/student/StudentResults";
import MyAvatar from "./pages/student/MyAvatar";

import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import UploadMaterial from "./pages/faculty/UploadMaterial";
import ManageQuizzes from "./pages/faculty/ManageQuizzes";
import CreateQuiz from "./pages/faculty/CreateQuiz";
import FacultyAnnouncements from "./pages/faculty/FacultyAnnouncements";
import StudentResultsOverview from "./pages/faculty/StudentResultsOverview";
import FacultyMyAvatar from "./pages/faculty/MyAvatar";
import MyCourses from "./pages/faculty/MyCourses";
import FacultyRegistrationCodes from "./pages/faculty/FacultyRegistrationCodes";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCourses from "./pages/admin/AdminCourses";
import FacultyApprovals from "./pages/admin/FacultyApprovals";
import RegistrationCodes from "./pages/admin/RegistrationCodes";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import ManageUsers from "./pages/admin/ManageUsers";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<StudentLogin />} />
        <Route path="/register" element={<StudentRegister />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword role="student" loginPath="/login" title="Reset Student Password" />}
        />
        <Route path="/faculty/login" element={<FacultyLogin />} />
        <Route path="/faculty/register" element={<FacultyRegister />} />
        <Route
          path="/faculty/forgot-password"
          element={
            <ForgotPassword role="faculty" loginPath="/faculty/login" title="Reset Faculty Password" />
          }
        />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Student */}
        <Route element={<RoleRoute allow={["student"]} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/materials" element={<StudentMaterials />} />
          <Route
            path="/student/announcements"
            element={<StudentAnnouncements />}
          />
          <Route path="/student/quizzes" element={<StudentQuizzes />} />
          <Route path="/student/quizzes/:id" element={<QuizAttempt />} />
          <Route path="/student/results" element={<StudentResults />} />
          <Route path="/student/avatar" element={<MyAvatar />} />
        </Route>

        {/* Faculty */}
        <Route element={<RoleRoute allow={["faculty"]} />}>
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          <Route path="/faculty/materials" element={<UploadMaterial />} />
          <Route path="/faculty/quizzes" element={<ManageQuizzes />} />
          <Route path="/faculty/quizzes/new" element={<CreateQuiz />} />
          <Route
            path="/faculty/announcements"
            element={<FacultyAnnouncements />}
          />
          <Route
            path="/faculty/results"
            element={<StudentResultsOverview />}
          />
          <Route path="/faculty/avatar" element={<FacultyMyAvatar />} />
          <Route path="/faculty/courses" element={<MyCourses />} />
          <Route
            path="/faculty/registration-codes"
            element={<FacultyRegistrationCodes />}
          />
        </Route>

        {/* Admin */}
        <Route element={<RoleRoute allow={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route
            path="/admin/faculty-approvals"
            element={<FacultyApprovals />}
          />
          <Route
            path="/admin/registration-codes"
            element={<RegistrationCodes />}
          />
          <Route
            path="/admin/announcements"
            element={<AdminAnnouncements />}
          />
          <Route path="/admin/users" element={<ManageUsers />} />
        </Route>

        {/* Any other authenticated-only fallback could go through ProtectedRoute */}
        <Route element={<ProtectedRoute />}>
          {/* reserved for routes shared across all logged-in roles, if any */}
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
