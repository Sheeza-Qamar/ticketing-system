import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TicketsPage from './pages/TicketsPage';
import TicketDetailPage from './pages/TicketDetailPage';
import SubmitTicketPage from './pages/SubmitTicketPage';
import TrackTicketPage from './pages/TrackTicketPage';
import UsersPage from './pages/UsersPage';
import RegisterPage from './pages/RegisterPage';
import LandingPage from './pages/LandingPage';

// Layout
import AdminLayout from './components/shared/AdminLayout';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f1f5f9' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ROLE_ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/submit-ticket" element={<SubmitTicketPage />} />
      <Route path="/track" element={<TrackTicketPage />} />

      {/* Protected */}
      <Route path="/dashboard" element={
        <ProtectedRoute><AdminLayout><DashboardPage /></AdminLayout></ProtectedRoute>
      } />
      <Route path="/tickets" element={
        <ProtectedRoute><AdminLayout><TicketsPage /></AdminLayout></ProtectedRoute>
      } />
      <Route path="/tickets/:id" element={
        <ProtectedRoute><AdminLayout><TicketDetailPage /></AdminLayout></ProtectedRoute>
      } />
      <Route path="/users" element={
        <ProtectedRoute adminOnly><AdminLayout><UsersPage /></AdminLayout></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#ffffff', color: '#0f172a', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 8px 24px rgba(15,23,42,0.1)' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
