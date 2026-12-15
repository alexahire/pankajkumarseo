import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/database';
import { InstallPromptBanner } from '../pwa/InstallPromptBanner';

interface NavItem {
  label: string;
  path?: string;
  icon: React.ReactNode;
  roles: UserRole[];
  children?: { label: string; path: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: <LayoutDashboard className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager', 'employee'],
  },
  {
    label: 'Attendance',
    icon: <Clock className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager'],
    children: [
      { label: 'Live Attendance', path: '/attendance/live' },
      { label: 'Daily Attendance', path: '/attendance/daily' },
      { label: 'Monthly Attendance', path: '/attendance/monthly' },
      { label: 'Attendance History', path: '/attendance/history' },
    ],
  },
  {
    label: 'My Attendance',
    path: '/attendance/daily',
    icon: <Clock className="w-4 h-4" />,
    roles: ['employee'],
  },
  {
    label: 'Employees',
    icon: <Users className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager'],
    children: [
      { label: 'All Employees', path: '/employees' },
      { label: 'Add Employee', path: '/employees/new' },
      { label: 'Departments', path: '/employees/departments' },
    ],
  },
  {
    label: 'Leave Management',
    icon: <Calendar className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager'],
    children: [
      { label: 'All Requests', path: '/leaves' },
      { label: 'Pending Requests', path: '/leaves/pending' },
      { label: 'Approved Leaves', path: '/leaves/approved' },
      { label: 'Rejected Leaves', path: '/leaves/rejected' },
    ],
  },
  {
    label: 'My Leaves',
    path: '/leaves',
    icon: <Calendar className="w-4 h-4" />,
    roles: ['employee'],
  },
  {
    label: 'Shift Management',
    path: '/shifts',
    icon: <Shield className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager'],
  },
  {
    label: 'Reports & Analytics',
    path: '/reports',
    icon: <BarChart3 className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager'],
  },
  {
    label: 'Feedback',
    path: '/feedback',
    icon: <MessageSquare className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager', 'employee'],
  },
  {
    label: 'Notifications',
    path: '/notifications',
    icon: <Bell className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager', 'employee'],
  },
  {
    label: 'Activity Logs',
    path: '/activity-logs',
    icon: <Activity className="w-4 h-4" />,
    roles: ['super_admin', 'hr_manager'],
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: <Settings className="w-4 h-4" />,
    roles: ['super_admin'],
  },
];

export const DashboardLayout: React.FC = () => {
  const { profile, role, isDemoMode, switchDemoRole, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    Attendance: true,
    Employees: true,
    'Leave Management': false,
    'WhatsApp Integration': true,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const toggleGroup = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              W
            </div>
            <div>
              <span className="font-semibold text-white tracking-tight block leading-none">
                WorkforceHub
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                Attendance SaaS
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            if (item.children) {
              const isOpen = expanded[item.label];
              const isChildActive = item.children.some((c) => location.pathname === c.path);
              return (
                <div key={item.label}>
                  <button
                    onClick={() => toggleGroup(item.label)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isChildActive
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {item.label}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="mt-1 ml-6 pl-3 border-l border-slate-800 space-y-1">
                      {item.children.map((child) => {
                        const active = location.pathname === child.path;
                        return (
                          <Link
                            key={child.path}
                            to={child.path}
                            onClick={() => setSidebarOpen(false)}
                            className={`block px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                              active
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            const active = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path!}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-slate-800/60">
            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-semibold">
              {profile?.full_name?.charAt(0) ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {profile?.full_name ?? 'User'}
              </p>
              <p className="text-[11px] text-slate-400 capitalize truncate">
                {role.replace('_', ' ')}
              </p>
            </div>
            <button
              onClick={signOut}
              title="Sign out"
              className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-700"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <InstallPromptBanner />
        {isDemoMode && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800">
            <span className="flex items-center gap-1.5 font-medium">
              <FileText className="w-3.5 h-3.5" />
              Demo Mode Active (Supabase env vars not configured — using local in-memory sample data)
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-amber-700">Preview Role:</span>
              {(['super_admin', 'hr_manager', 'employee'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => switchDemoRole(r)}
                  className={`px-2 py-0.5 rounded font-medium capitalize transition-colors ${
                    role === r
                      ? 'bg-amber-600 text-white'
                      : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                  }`}
                >
                  {r.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search employees, departments, or logs..."
                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-xs sm:text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <Link
              to="/notifications"
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto pb-20 md:pb-6">
          <Outlet context={{ searchQuery, selectedDate }} />
        </main>

        {/* Mobile Fixed Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 flex items-center justify-around h-16 px-2">
          <Link
            to="/"
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
              location.pathname === '/' ? 'text-blue-600' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Home
          </Link>
          <Link
            to="/attendance/daily"
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
              location.pathname.startsWith('/attendance') ? 'text-blue-600' : 'text-slate-500'
            }`}
          >
            <Clock className="w-5 h-5" />
            Attendance
          </Link>
          <Link
            to="/leaves"
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
              location.pathname.startsWith('/leaves') ? 'text-blue-600' : 'text-slate-500'
            }`}
          >
            <Calendar className="w-5 h-5" />
            Leave
          </Link>
          <Link
            to="/feedback"
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
              location.pathname === '/feedback' ? 'text-blue-600' : 'text-slate-500'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            Feedback
          </Link>
          <Link
            to="/notifications"
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
              location.pathname === '/notifications' ? 'text-blue-600' : 'text-slate-500'
            }`}
          >
            <Bell className="w-5 h-5" />
            Alerts
          </Link>
        </nav>
      </div>
    </div>
  );
};
