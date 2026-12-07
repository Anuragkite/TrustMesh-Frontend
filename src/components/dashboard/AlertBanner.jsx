
import React, { useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import toast from 'react-hot-toast';

export default function AlertBanner({
  alerts,
  onMarkRead,
}) {
  const [expanded, setExpanded] = useState(true);
  const [pendingIds, setPendingIds] = useState([]);

  const notifications = Array.isArray(alerts)
    ? alerts
    : [];

  const unreadCount = notifications.filter(
    (alert) => !alert.read
  ).length;

  const handleMarkRead = async (alertId) => {
    if (
      !onMarkRead ||
      pendingIds.includes(alertId)
    ) {
      return;
    }

    setPendingIds((previous) => [
      ...previous,
      alertId,
    ]);

    try {
      await onMarkRead(alertId);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        'Unable to update notification'
      );
    } finally {
      setPendingIds((previous) =>
        previous.filter((id) => id !== alertId)
      );
    }
  };

  if (notifications.length === 0) return null;

  return (
    <section
      aria-label="System notifications"
      className="
        overflow-hidden
        rounded-xl
        border border-[#DEDCD3]
        bg-[#FAF9F5]
        motion-safe:animate-[tmAlertEnter_0.35s_ease-out]
      "
    >
      <style>{`
        @keyframes tmAlertEnter {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Notification Header */}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">

        <div className="flex items-center gap-3">

          <div
            className="
              w-10 h-10
              flex items-center justify-center
              rounded-lg
              bg-[#F1E9D8]
              text-[#80632F]
            "
          >
            <Bell className="w-[19px] h-[19px]" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#292D27]">
              System Notifications
            </h2>

            <p className="text-xs text-[#6B7166] mt-0.5">
              Updates from your workspace
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <span
            aria-live="polite"
            className={`
              px-2.5 py-1
              text-[11px] font-medium
              rounded-md
              border
              ${unreadCount > 0
                ? 'bg-[#F1E9D8] text-[#80632F] border-[#E5D8BD]'
                : 'bg-[#E7E9DF] text-[#254638] border-[#D4DED4]'
              }
            `}
          >
            {unreadCount > 0
              ? `${unreadCount} unread`
              : 'All caught up'}
          </span>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? 'Collapse notifications'
                : 'Expand notifications'
            }
            className="
              p-2
              rounded-md
              text-[#535A50]
              hover:bg-[#E7E9DF]
              transition-colors
            "
          >
            {expanded ? (
              <ChevronUp size={17} />
            ) : (
              <ChevronDown size={17} />
            )}
          </button>

        </div>

      </div>

      {/* Notifications List */}

      {expanded && (
        <div className="border-t border-[#DEDCD3]">

          {notifications.map((alert) => {
            const isPending = pendingIds.includes(
              alert.alertId
            );

            return (
              <div
                key={alert.alertId}
                className={`
                  flex flex-wrap sm:flex-nowrap
                  items-center justify-between
                  gap-3
                  px-4 sm:px-5 py-4
                  border-b border-[#E9E7DF]
                  last:border-b-0
                  transition-colors duration-200
                  ${alert.read
                    ? 'bg-[#FAF9F5]'
                    : 'bg-white hover:bg-[#F6F6F0]'
                  }
                `}
              >

                <div className="flex items-start gap-3 min-w-0 flex-1">

                  <div className="mt-1 shrink-0">
                    {alert.read ? (
                      <CheckCircle2
                        size={16}
                        className="text-[#64806B]"
                      />
                    ) : (
                      <span className="block w-2 h-2 mt-1 mx-1 rounded-full bg-[#B49A67]" />
                    )}
                  </div>

                  <div className="min-w-0">

                    <p
                      className={`
                        text-sm leading-relaxed break-words
                        ${alert.read
                          ? 'text-[#6B7166]'
                          : 'text-[#292D27] font-medium'
                        }
                      `}
                    >
                      {alert.message}
                    </p>

                    {alert.createdAt && (
                      <p className="text-[11px] text-[#777C73] mt-1">
                        {new Date(
                          alert.createdAt
                        ).toLocaleString()}
                      </p>
                    )}

                  </div>

                </div>

                {!alert.read ? (
                  <button
                    type="button"
                    disabled={isPending || !onMarkRead}
                    onClick={() =>
                      handleMarkRead(alert.alertId)
                    }
                    className="
                      shrink-0
                      inline-flex items-center gap-1.5
                      px-3 py-2
                      text-xs font-medium
                      text-[#254638]
                      bg-white
                      border border-[#DEDCD3]
                      rounded-md
                      hover:bg-[#E7E9DF]
                      hover:border-[#94A697]
                      transition-all duration-200
                      disabled:opacity-50
                    "
                  >
                    <Check size={14} />

                    {isPending
                      ? 'Updating...'
                      : 'Mark read'}
                  </button>
                ) : (
                  <span className="text-xs text-[#777C73]">
                    Read
                  </span>
                )}

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}
