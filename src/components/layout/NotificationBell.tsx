import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMarkAllNotificationsAsRead, useMarkNotificationAsRead, useNotifications } from '@/hooks/useNotifications';
import { useAuthStore } from '@/store/auth.store';
import { primaryRole } from '@/lib/roles';
import { DASHBOARD_ENTRY } from '@/config/navigation';
import { Button } from '@/components/ui/button';
import type { AppNotification, AuthenticatedUser } from '@/types/api';

// Chaque type de notification mène à l'espace où l'action correspondante se traite. Les commandes
// et litiges n'ont pas de page dédiée par id côté front (tout est consolidé dans les listes), donc
// on route vers cette liste plutôt que de tenter un lien profond qui n'existe pas.
function notificationTarget(notification: AppNotification, user: AuthenticatedUser): string {
  switch (notification.type) {
    case 'order_confirmed':
    case 'order_delivered':
    case 'new_order':
    case 'dispute_update':
      return '/buyer';
    case 'low_stock':
      return '/vendor/stock';
    case 'subscription':
      return DASHBOARD_ENTRY[primaryRole(user)].path;
    default:
      return '/';
  }
}

export function NotificationBell(): JSX.Element {
  const { data: notifications } = useNotifications();
  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const unreadCount = notifications?.filter((notification) => !notification.isRead).length ?? 0;

  useEffect(() => {
    function onClickOutside(event: MouseEvent): void {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <BellIcon className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <div className="flex items-center justify-between px-2 py-1">
            <p className="text-sm font-semibold text-slate-900">Notifications</p>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                disabled={markAllAsReadMutation.isPending}
                onClick={() => markAllAsReadMutation.mutate()}
              >
                Tout marquer lu
              </Button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {!notifications || notifications.length === 0 ? (
              <p className="px-2 py-4 text-center text-sm text-slate-500">Aucune notification.</p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => {
                    if (!notification.isRead) {
                      markAsReadMutation.mutate(notification.id);
                    }
                    setIsOpen(false);
                    if (user) {
                      navigate(notificationTarget(notification, user));
                    }
                  }}
                  className={`block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50 ${
                    notification.isRead ? 'text-slate-500' : 'font-medium text-slate-900'
                  }`}
                >
                  <p>{notification.title}</p>
                  <p className="text-xs text-slate-500">{notification.message}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BellIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
