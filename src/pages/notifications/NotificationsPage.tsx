import React, { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { NotificationItem } from '../../types/database';
import { formatTimeInZone } from '../../utils/attendanceEngine';

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () => dataService.getNotifications().then(setItems);
  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    await dataService.markNotificationRead(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
        <p className="text-xs text-slate-500">Real-time alerts for check-ins, leaves, and WhatsApp verification</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-2xs">
        {items.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No notifications.</div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start justify-between gap-4 ${
                n.is_read ? 'bg-white' : 'bg-blue-50/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    {formatTimeInZone(n.created_at)}
                  </span>
                </div>
              </div>
              {!n.is_read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-[11px] text-slate-600 hover:bg-slate-100 shrink-0"
                >
                  <Check className="w-3 h-3" /> Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
