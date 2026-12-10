import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';

// Only Two Dashboards: Student Dashboard & Admin Dashboard
import StudentPortal from './pages/student/StudentPortal';
import AdminPortal from './pages/admin/AdminPortal';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{ duration: 3000, style: { borderRadius: '12px', fontSize: '14px' } }}
        />
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* 1. Student Dashboard */}
          <Route
            path="/student/*"
            element={
              <ProtectedRoute roles={['student']}>
                <StudentPortal />
              </ProtectedRoute>
            }
          />

          {/* 2. Admin Dashboard (used by Admin & Teaching/Oversight Staff) */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute roles={['admin', 'teacher', 'coordinator', 'supervisor']}>
                <AdminPortal />
              </ProtectedRoute>
            }
          />

          {/* Redirect legacy staff routes to Admin Dashboard */}
          <Route path="/teacher/*" element={<Navigate to="/admin" replace />} />
          <Route path="/coordinator/*" element={<Navigate to="/admin" replace />} />
          <Route path="/supervisor/*" element={<Navigate to="/admin" replace />} />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
