import { Skeleton } from "@/components/ui/skeleton";
import { Bell } from "lucide-react";
import {
  useMarkNotificationRead,
  useUserNotifications,
} from "../../hooks/useQueries";

const NOTIF_ICONS: Record<string, string> = {
  purchaseCreated: "🛒",
  orderConfirmed: "✅",
  serviceStarted: "🎮",
  serviceExpiryNear: "⚠️",
  supportReply: "💬",
};

function formatDate(ns: bigint): string {
  return new Date(Number(ns) / 1_000_000).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useUserNotifications();
  const markRead = useMarkNotificationRead();

  const sorted = [...(notifications ?? [])].sort((a, b) =>
    Number(b.createdAt - a.createdAt),
  );

  return (
    <div
      className="space-y-6 animate-fade-in"
      data-ocid="notifications.section"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            🔔 Notifications
          </h1>
          <p className="text-muted-foreground mt-1">
            Stay updated on your ranks and tickets.
          </p>
        </div>
        {notifications && notifications.filter((n) => !n.isRead).length > 0 && (
          <span className="px-3 py-1 rounded-full text-sm font-semibold bg-primary text-primary-foreground">
            {notifications.filter((n) => !n.isRead).length} unread
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="notifications.loading_state">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : sorted.length === 0 ? (
        <div
          className="text-center py-20 glass-solid rounded-2xl"
          data-ocid="notifications.empty_state"
        >
          <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-display text-xl font-semibold text-foreground">
            All caught up!
          </h3>
          <p className="text-muted-foreground mt-2 text-sm">
            No notifications yet. They&apos;ll appear here when you make a
            purchase or get a support reply.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((notif, i) => (
            <button
              type="button"
              key={Number(notif.id)}
              data-ocid={`notifications.item.${i + 1}`}
              onClick={() => !notif.isRead && markRead.mutate(notif.id)}
              className={`w-full glass-solid rounded-2xl p-4 shadow-card flex items-start gap-4 cursor-pointer transition-all hover:shadow-md text-left ${
                !notif.isRead ? "border-l-4" : "opacity-75"
              }`}
              style={
                !notif.isRead ? { borderLeftColor: "var(--spring-green)" } : {}
              }
            >
              <span className="text-2xl mt-0.5">
                {NOTIF_ICONS[notif.notificationType as string] ?? "📢"}
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm ${!notif.isRead ? "font-semibold text-foreground" : "text-foreground/70"}`}
                >
                  {notif.message}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(notif.createdAt)}
                </p>
              </div>
              {!notif.isRead && (
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1"
                  style={{ background: "var(--spring-green)" }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
