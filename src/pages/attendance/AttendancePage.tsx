import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../contexts/AuthContext';
import { AttendanceRecord } from '../../types/database';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatMinutesToHours, formatTimeInZone } from '../../utils/attendanceEngine';

export const AttendancePage: React.FC<{ mode?: 'live' | 'daily' | 'monthly' | 'history' }> = ({
  mode = 'daily',
}) => {
  const { role, employee } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [dateFilter, setDateFilter] = useState(
    mode === 'live' || mode === 'daily' ? new Date().toISOString().split('T')[0] : ''
  );

  useEffect(() => {
    dataService.getAttendance(dateFilter || undefined).then((all) => {
      if (role === 'employee') {
        const myId = employee?.id ?? 'emp-1';
        setRecords(all.filter((r) => r.employee_id === myId));
      } else {
        setRecords(all);
      }
    });
  }, [dateFilter, mode, role, employee]);

  const titleMap = {
    live: 'Live Attendance',
    daily: 'Daily Attendance',
    monthly: 'Monthly Attendance',
    history: 'Attendance History',
  };

  const exportCsv = () => {
    const headers = ['Date', 'Employee', 'Shift', 'Check-in', 'Check-out', 'Working Hours', 'Late (m)', 'Source', 'Status'];
    const rows = records.map((r) => [
      r.attendance_date,
      r.employee?.full_name ?? '',
      r.shift?.name ?? '',
      formatTimeInZone(r.check_in_at),
      formatTimeInZone(r.check_out_at),
      formatMinutesToHours(r.working_minutes),
      String(r.late_minutes),
      r.source,
      r.status,
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${mode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{titleMap[mode]}</h1>
          <p className="text-xs text-slate-500">
            Track check-ins, check-outs, working hours, and verification status
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
          />
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Shift</th>
              <th className="py-3 px-4">Check-in</th>
              <th className="py-3 px-4">Check-out</th>
              <th className="py-3 px-4">Working Hours</th>
              <th className="py-3 px-4">Source</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {records.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  No attendance records found.
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 text-slate-600">{r.attendance_date}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {r.employee?.full_name ?? '—'}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{r.shift?.name ?? '—'}</td>
                  <td className="py-3 px-4">{formatTimeInZone(r.check_in_at)}</td>
                  <td className="py-3 px-4">{formatTimeInZone(r.check_out_at)}</td>
                  <td className="py-3 px-4">{formatMinutesToHours(r.working_minutes)}</td>
                  <td className="py-3 px-4 capitalize text-slate-500">{r.source.replace('_', ' ')}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
