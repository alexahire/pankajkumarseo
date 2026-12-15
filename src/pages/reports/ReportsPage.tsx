import React, { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { dataService } from '../../services/dataService';
import { AttendanceRecord } from '../../types/database';
import { formatMinutesToHours, formatTimeInZone } from '../../utils/attendanceEngine';

export const ReportsPage: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [reportType, setReportType] = useState('daily');

  useEffect(() => {
    dataService.getAttendance().then(setRecords);
  }, []);

  const buildRows = () =>
    records.map((r) => ({
      Date: r.attendance_date,
      Employee: r.employee?.full_name ?? '—',
      Code: r.employee?.employee_code ?? '—',
      Department: r.employee?.department?.name ?? '—',
      Shift: r.shift?.name ?? '—',
      CheckIn: formatTimeInZone(r.check_in_at),
      CheckOut: formatTimeInZone(r.check_out_at),
      WorkingHours: formatMinutesToHours(r.working_minutes),
      LateMinutes: r.late_minutes,
      Status: r.status,
    }));

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(buildRows());
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
    XLSX.writeFile(wb, `workforcehub-${reportType}-report.xlsx`);
  };

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.text(`WorkforceHub — ${reportType.toUpperCase()} Attendance Report`, 14, 15);
    const rows = buildRows();
    autoTable(doc, {
      startY: 22,
      head: [['Date', 'Employee', 'Dept', 'Check-In', 'Check-Out', 'Hours', 'Status']],
      body: rows.map((r) => [r.Date, r.Employee, r.Department, r.CheckIn, r.CheckOut, r.WorkingHours, r.Status]),
    });
    doc.save(`workforcehub-${reportType}-report.pdf`);
  };

  const exportCsv = () => {
    const rows = buildRows();
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${(r as Record<string, unknown>)[h]}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workforcehub-${reportType}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-xs text-slate-500">Export real database attendance reports in CSV, Excel, or PDF</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
          >
            <option value="daily">Daily Attendance Report</option>
            <option value="weekly">Weekly Attendance Report</option>
            <option value="monthly">Monthly Attendance Report</option>
            <option value="late">Late Arrival Report</option>
          </select>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={exportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            onClick={exportPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800"
          >
            <FileText className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs text-xs text-slate-600">
        Showing <strong>{records.length}</strong> attendance records ready for export.
      </div>
    </div>
  );
};
