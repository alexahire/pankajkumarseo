import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarOff,
  CheckCircle2,
  Download,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { dataService } from '../../services/dataService';
import { ActivityLog, AttendanceRecord, Department, Employee, LeaveRequest } from '../../types/database';
import { formatMinutesToHours, formatTimeInZone } from '../../utils/attendanceEngine';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const AdminDashboard: React.FC = () => {
  const { profile } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [chartRange, setChartRange] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    Promise.all([
      dataService.getEmployees(),
      dataService.getAttendance(today),
      dataService.getLeaveRequests(),
      dataService.getDepartments(),
      dataService.getActivityLogs(),
    ])
      .then(([emps, att, lvs, depts, acts]) => {
        setEmployees(emps);
        setAttendance(att);
        setLeaves(lvs);
        setDepartments(depts);
        setActivities(acts);
      })
      .finally(() => setLoading(false));
  }, [today]);

  const activeEmployees = employees.filter((e) => e.employment_status === 'active');
  const presentToday = attendance.filter((a) =>
    ['present', 'late', 'work_from_home', 'half_day'].includes(a.status)
  ).length;
  const onLeaveToday = leaves.filter(
    (l) => l.status === 'approved' && l.start_date <= today && l.end_date >= today
  ).length;
  const lateToday = attendance.filter((a) => a.status === 'late').length;

  const presentPct = activeEmployees.length
    ? Math.round((presentToday / activeEmployees.length) * 100)
    : 0;

  const deptChartData = useMemo(() => {
    return departments.map((dept) => {
      const deptEmps = activeEmployees.filter((e) => e.department_id === dept.id);
      const deptPresent = attendance.filter(
        (a) =>
          deptEmps.some((e) => e.id === a.employee_id) &&
          ['present', 'late', 'work_from_home'].includes(a.status)
      ).length;
      return {
        name: dept.code,
        Present: deptPresent,
        Total: deptEmps.length,
      };
    });
  }, [departments, activeEmployees, attendance]);

  const filteredAttendance = useMemo(() => {
    return attendance.filter((rec) => {
      const empName = rec.employee?.full_name?.toLowerCase() ?? '';
      const empCode = rec.employee?.employee_code?.toLowerCase() ?? '';
      const matchesSearch =
        !search || empName.includes(search.toLowerCase()) || empCode.includes(search.toLowerCase());
      const matchesDept = deptFilter === 'all' || rec.employee?.department_id === deptFilter;
      const matchesStatus = statusFilter === 'all' || rec.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [attendance, search, deptFilter, statusFilter]);

  const exportCsv = () => {
    const headers = ['Employee ID', 'Name', 'Department', 'Shift', 'Check-in', 'Check-out', 'Working Hours', 'Late (min)', 'Status'];
    const rows = filteredAttendance.map((r) => [
      r.employee?.employee_code ?? '',
      r.employee?.full_name ?? '',
      r.employee?.department?.name ?? '',
      r.shift?.name ?? '',
      formatTimeInZone(r.check_in_at),
      formatTimeInZone(r.check_out_at),
      formatMinutesToHours(r.working_minutes),
      String(r.late_minutes),
      r.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-slate-200 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good Morning, {profile?.full_name?.split(' ')[0] ?? 'Admin'}
          </h1>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}{' '}
            • {activeEmployees.length} active employees tracked
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-2xs self-start"
        >
          <Download className="w-4 h-4" />
          Export Today's CSV
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Employees</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{activeEmployees.length}</p>
          <p className="text-xs text-slate-500 mt-1">Across {departments.length} departments</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Present Today</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{presentToday}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">{presentPct}% attendance rate</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Employees On Leave</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <CalendarOff className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{onLeaveToday}</p>
          <p className="text-xs text-slate-500 mt-1">
            {leaves.filter((l) => l.status === 'pending').length} pending approval
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Late Arrivals Today</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{lateToday}</p>
          <p className="text-xs text-slate-500 mt-1">Beyond shift grace period</p>
        </div>
      </div>

      {/* Charts + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Department-wise Attendance</h2>
              <p className="text-xs text-slate-500">Present vs Total Active Employees</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(['daily', 'weekly', 'monthly'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setChartRange(r)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                    chartRange === r ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="Present" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Total" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">Recent Activity</h2>
          </div>
          <div className="space-y-3">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-500">No recent activity recorded.</p>
            ) : (
              activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-2.5 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 font-medium">{act.actor_name}</p>
                    <p className="text-slate-500">{act.action}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {formatTimeInZone(act.created_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Today's Attendance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Today's Attendance</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="on_leave">On Leave</option>
              <option value="half_day">Half Day</option>
              <option value="work_from_home">Work From Home</option>
              <option value="pending_verification">Pending Verification</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Shift</th>
                <th className="py-3 px-4">Check-in</th>
                <th className="py-3 px-4">Check-out</th>
                <th className="py-3 px-4">Working Hours</th>
                <th className="py-3 px-4">Late</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No attendance records match the current filters.
                  </td>
                </tr>
              ) : (
                filteredAttendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{rec.employee?.full_name ?? '—'}</div>
                      <div className="text-[11px] text-slate-500">{rec.employee?.employee_code}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{rec.employee?.department?.name ?? '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{rec.shift?.name ?? '—'}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{formatTimeInZone(rec.check_in_at)}</td>
                    <td className="py-3 px-4 text-slate-600">{formatTimeInZone(rec.check_out_at)}</td>
                    <td className="py-3 px-4 text-slate-700">{formatMinutesToHours(rec.working_minutes)}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {rec.late_minutes > 0 ? `${rec.late_minutes}m` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={rec.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
