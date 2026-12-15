import React, { useEffect, useState } from 'react';
import { dataService } from '../../services/dataService';
import { ActivityLog } from '../../types/database';
import { formatTimeInZone } from '../../utils/attendanceEngine';

export const ActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    dataService.getActivityLogs().then(setLogs);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Activity Logs</h1>
        <p className="text-xs text-slate-500">System-wide audit trail of attendance, leaves, and employee changes</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
              <th className="py-3 px-4">Time</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="py-3 px-4 text-slate-500">{formatTimeInZone(l.created_at)}</td>
                <td className="py-3 px-4 font-medium text-slate-900">{l.actor_name}</td>
                <td className="py-3 px-4 text-slate-700">{l.action}</td>
                <td className="py-3 px-4 capitalize text-slate-500">{l.entity_type.replace('_', ' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
