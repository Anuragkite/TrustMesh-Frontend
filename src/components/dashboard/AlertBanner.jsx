import React from 'react';
import { Bell, Check } from 'lucide-react';

export default function AlertBanner({ alerts, onMarkRead }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-2">
      <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
        <Bell className="w-4 h-4" /> System Notifications ({alerts.filter((a) => !a.read).length} Unread)
      </div>
      <div className="space-y-1.5">
        {alerts.map((a) => (
          <div
            key={a.alertId}
            className="flex justify-between items-center bg-white px-3.5 py-2.5 rounded-xl border border-amber-100 text-sm"
          >
            <span className={a.read ? 'text-slate-400 line-through' : 'text-slate-800 font-medium'}>
              {a.message}
            </span>
            {!a.read && (
              <button
                onClick={() => onMarkRead(a.alertId)}
                className="flex items-center gap-1 text-xs font-medium bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg hover:bg-amber-200"
              >
                <Check className="w-3.5 h-3.5" /> Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}