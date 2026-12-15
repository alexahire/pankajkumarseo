import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { AdminDashboard } from './pages/dashboard/AdminDashboard';
import { EmployeeDashboard } from './pages/dashboard/EmployeeDashboard';
import { EmployeesPage } from './pages/employees/EmployeesPage';
import { EmployeeProfilePage } from './pages/employees/EmployeeProfilePage';
import { DepartmentsPage } from './pages/employees/DepartmentsPage';
import { AttendancePage } from './pages/attendance/AttendancePage';
import { LeavesPage } from './pages/leaves/LeavesPage';
import { ShiftsPage } from './pages/shifts/ShiftsPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { FeedbackPage } from './pages/feedback/FeedbackPage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { ActivityLogsPage } from './pages/activity/ActivityLogsPage';
import { SettingsPage } from './pages/settings/SettingsPage';

const AppRoutes: React.FC = () => {
  const { profile, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading WorkforceHub...
      </div>
    );
  }

  if (!profile) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route
          path="/"
          element={role === 'employee' ? <EmployeeDashboard /> : <AdminDashboard />}
        />
        <Route path="/attendance/live" element={<AttendancePage mode="live" />} />
        <Route path="/attendance/daily" element={<AttendancePage mode="daily" />} />
        <Route path="/attendance/monthly" element={<AttendancePage mode="monthly" />} />
        <Route path="/attendance/history" element={<AttendancePage mode="history" />} />

        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/employees/new" element={<EmployeesPage openCreateModal />} />
        <Route path="/employees/departments" element={<DepartmentsPage />} />
        <Route path="/employees/:id" element={<EmployeeProfilePage />} />

        <Route path="/leaves" element={<LeavesPage />} />
        <Route path="/leaves/pending" element={<LeavesPage filterStatus="pending" />} />
        <Route path="/leaves/approved" element={<LeavesPage filterStatus="approved" />} />
        <Route path="/leaves/rejected" element={<LeavesPage filterStatus="rejected" />} />

        <Route path="/shifts" element={<ShiftsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />

        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/activity-logs" element={<ActivityLogsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
