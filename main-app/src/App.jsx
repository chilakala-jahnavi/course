import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import DashboardPage from './pages/DashboardPage';
import ManageUsersPage from './pages/ManageUsersPage';
import ProfilePage from './pages/ProfilePage';
import StudentsPage from './pages/StudentsPage';
import StudentRegisterPage from './pages/StudentRegisterPage';
import BulkUploadPage from './pages/BulkUploadPage';

// Enrollment Pages
import CourseListPage from './pages/enrollment/CourseListPage';
import CoursePreviewPage from './pages/enrollment/CoursePreviewPage';
import EnrollPage from './pages/enrollment/EnrollPage';
import MyEnrollmentsPage from './pages/enrollment/MyEnrollmentsPage';
import OperatorDashboardPage from './pages/enrollment/OperatorDashboardPage';
import CourseDetailPage from './pages/enrollment/CourseDetailPage';
import EnrollmentMainPage from './pages/enrollment/EnrollmentMainPage';

// Numbering Patterns Pages
import NumberingPatternDetailsPage from './pages/NumberingPatternDetailsPage';
import NumberingPatternsPage from './pages/NumberingPatternsPage';
import NumberingPatternFormPage from './pages/NumberingPatternFormPage';

// Course Master Pages
import CourseMasterListPage from './pages/CourseMasterListPage';
import CourseMasterFormPage from './pages/CourseMasterFormPage';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('access_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnly({ children }) {
  const token = localStorage.getItem('access_token');
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/register" element={<StudentRegisterPage />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><ManageUsersPage /></ProtectedRoute>} />
      <Route path="/students" element={<ProtectedRoute><StudentsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/users/bulk-upload" element={<ProtectedRoute><BulkUploadPage /></ProtectedRoute>} />

      {/* Enrollment Routes */}
      <Route path="/enrollment" element={<ProtectedRoute><EnrollmentMainPage /></ProtectedRoute>} />
      <Route path="/enrollment/courses" element={<ProtectedRoute><CourseListPage /></ProtectedRoute>} />
      <Route path="/enrollment/courses/:courseId" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
      <Route path="/enrollment/courses/:courseId/preview" element={<ProtectedRoute><CoursePreviewPage /></ProtectedRoute>} />
      <Route path="/enrollment/courses/:courseId/enroll" element={<ProtectedRoute><EnrollPage /></ProtectedRoute>} />
      <Route path="/enrollment/my-enrollments" element={<ProtectedRoute><MyEnrollmentsPage /></ProtectedRoute>} />
      <Route path="/enrollment/operator-dashboard" element={<ProtectedRoute><OperatorDashboardPage /></ProtectedRoute>} />

      {/* Numbering Patterns Routes */}
      <Route path="/numbering" element={<ProtectedRoute><NumberingPatternsPage /></ProtectedRoute>} />
      <Route path="/numbering/new" element={<ProtectedRoute><NumberingPatternFormPage /></ProtectedRoute>} />
      <Route path="/numbering/:id/edit" element={<ProtectedRoute><NumberingPatternFormPage /></ProtectedRoute>} />
      <Route path="/numbering/:id" element={<ProtectedRoute><NumberingPatternDetailsPage /></ProtectedRoute>} />

      {/* Course Master Routes */}
      <Route path="/course-master" element={<ProtectedRoute><CourseMasterListPage /></ProtectedRoute>} />
      <Route path="/course-master/new" element={<ProtectedRoute><CourseMasterFormPage /></ProtectedRoute>} />
      <Route path="/course-master/:id/edit" element={<ProtectedRoute><CourseMasterFormPage /></ProtectedRoute>} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}