import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { AttendanceRecord, Employee, LeaveRequest } from '../../types/database';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatMinutesToHours, formatTimeInZone } from '../../utils/attendanceEngine';

type Tab = 'overview' | 'attendance' | 'leaves' | 'shift' | 'activity';

export const EmployeeProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    Promise.all([
      dataService.getEmployees(),
      dataService.getAttendance(),
      dataService.getLeaveRequests(),
    ]).then(([emps, att, lvs]) => {
      setEmployee(emps.find((e) => e.id === id) ?? null);
      setAttendance(att.filter((a) => a.employee_id === id));
      setLeaves(lvs.filter((l) => l.employee_id === id));
    });
  }, [id]);

  if (!employee) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200 text-sm text-slate-500">
        Employee not found.{' '}
        <Link to="/employees" className="text-blue-600 hover:underline">
          Back to Employees
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/employees"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Employees
      </Link>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center text-lg font-bold">
            {employee.full_name.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{employee.full_name}</h1>
            <p className="text-xs text-slate-500">
              {employee.employee_code} • {employee.designation} • {employee.department?.name ?? 'Unassigned'}
            </p>
          </div>
        </div>
        <StatusBadge status={employee.employment_status} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
        {(
          [
            ['overview', 'Overview'],
            ['attendance', 'Attendance'],
            ['leaves', 'Leave History'],
            ['shift', 'Shift Details'],
            ['activity', 'Activity History'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap ${
              tab === key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs text-xs">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-slate-500 block">Email</span>
              <span className="font-medium text-slate-900">{employee.email}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Phone</span>
              <span className="font-medium text-slate-900">{employee.phone ?? '—'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">WhatsApp Number</span>
              <span className="font-medium text-slate-900 font-mono">{employee.whatsapp_number ?? '—'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Joining Date</span>
              <span className="font-medium text-slate-900">{employee.joining_date}</span>
            </div>
          </div>
        )}

        {tab === 'attendance' && (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Date</th>
                <th className="py-2">Check-in</th>
                <th className="py-2">Check-out</th>
                <th className="py-2">Hours</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attendance.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5">{a.attendance_date}</td>
                  <td className="py-2.5">{formatTimeInZone(a.check_in_at)}</td>
                  <td className="py-2.5">{formatTimeInZone(a.check_out_at)}</td>
                  <td className="py-2.5">{formatMinutesToHours(a.working_minutes)}</td>
                  <td className="py-2.5">
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'leaves' && (
          <div className="space-y-2">
            {leaves.length === 0 ? (
              <p className="text-slate-500">No leave requests found.</p>
            ) : (
              leaves.map((l) => (
                <div key={l.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                  <div>
                    <p className="font-medium text-slate-900">
                      {l.leave_type?.name ?? 'Leave'} ({l.start_date} to {l.end_date})
                    </p>
                    <p className="text-slate-500">{l.reason}</p>
                  </div>
                  <StatusBadge status={l.status} />
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'shift' && (
          <div className="space-y-2">
            <p className="font-medium text-slate-900">
              Assigned Shift: {employee.default_shift?.name ?? 'G Shift (General)'}
            </p>
            <p className="text-slate-500">
              Timing: {employee.default_shift?.start_time ?? '10:00:00'} –{' '}
              {employee.default_shift?.end_time ?? '18:00:00'}
            </p>
            <p className="text-slate-500">
              Grace Period: {employee.default_shift?.grace_period_minutes ?? 10} minutes
            </p>
          </div>
        )}

        {tab === 'activity' && (
          <p className="text-slate-500">
            All attendance, leave, and shift updates for {employee.full_name} are audited in Activity Logs.
          </p>
        )}
      </div>
    </div>
  );
};
