import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Server,
  ShoppingCart,
  Ticket,
  X,
} from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCallerUserProfile,
  useMarkNotificationRead,
  useUserNotifications,
} from "../hooks/useQueries";
import CartPage from "./dashboard/CartPage";
import DashboardHome from "./dashboard/DashboardHome";
import MyServicesPage from "./dashboard/MyServicesPage";
import NotificationsPage from "./dashboard/NotificationsPage";
import SupportTicketsPage from "./dashboard/SupportTicketsPage";

type Page = "home" | "cart" | "services" | "support" | "notifications";

const NAV_ITEMS: {
  id: Page;
  label: string;
  icon: React.ReactNode;
  ocid: string;
}[] = [
  {
    id: "home",
    label: "Dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    ocid: "sidebar.link",
  },
  {
    id: "cart",
    label: "Cart",
    icon: <ShoppingCart className="w-5 h-5" />,
    ocid: "sidebar.link",
  },
  {
    id: "services",
    label: "My Services",
    icon: <Server className="w-5 h-5" />,
    ocid: "sidebar.link",
  },
  {
    id: "support",
    label: "Support Tickets",
    icon: <Ticket className="w-5 h-5" />,
    ocid: "sidebar.link",
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: <Bell className="w-5 h-5" />,
    ocid: "sidebar.link",
  },
];

const NOTIF_ICON: Record<string, string> = {
  purchaseCreated: "🛒",
  orderConfirmed: "✅",
  serviceStarted: "🚀",
  serviceExpiryNear: "⚠️",
  supportReply: "💬",
};

export default function CustomerDashboard() {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();
  const [page, setPage] = useState<Page>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { data: profile } = useCallerUserProfile();
  const { data: notifications } = useUserNotifications();
  const markRead = useMarkNotificationRead();
  const unread = notifications?.filter((n) => !n.isRead).length ?? 0;

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  const handleMarkRead = (id: bigint) => {
    markRead.mutate(id);
  };

  const SidebarContent = (
    <aside
      className="w-64 flex-shrink-0 flex flex-col h-full"
      style={{
        background: "oklch(0.12 0.04 220)",
        borderRight: "1px solid oklch(0.75 0.18 200 / 0.12)",
      }}
    >
      <div
        className="h-16 flex items-center gap-2 px-5"
        style={{ borderBottom: "1px solid oklch(0.75 0.18 200 / 0.12)" }}
      >
        <span className="text-2xl">🌸</span>
        <span
          className="font-display font-extrabold text-xl tracking-tight"
          style={{ color: "oklch(0.95 0.02 220)" }}
        >
          Web<span style={{ color: "oklch(0.75 0.18 200)" }}>Smp</span>
        </span>
      </div>
      <div
        className="px-5 py-4"
        style={{ borderBottom: "1px solid oklch(0.75 0.18 200 / 0.10)" }}
      >
        <p
          className="font-semibold truncate"
          style={{ color: "oklch(0.95 0.02 220)" }}
        >
          {profile?.name ?? "Player"}
        </p>
        <p className="text-xs" style={{ color: "oklch(0.45 0.04 220)" }}>
          Customer
        </p>
      </div>
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            data-ocid={item.ocid}
            onClick={() => {
              setPage(item.id);
              setMobileOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background:
                page === item.id
                  ? "oklch(0.75 0.18 200 / 0.15)"
                  : "transparent",
              color:
                page === item.id
                  ? "oklch(0.75 0.18 200)"
                  : "oklch(0.60 0.04 220)",
              border:
                page === item.id
                  ? "1px solid oklch(0.75 0.18 200 / 0.3)"
                  : "1px solid transparent",
            }}
          >
            {item.icon}
            <span className="flex-1 text-left">{item.label}</span>
            {item.id === "notifications" && unread > 0 && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                style={{
                  background: "oklch(0.70 0.15 285 / 0.2)",
                  color: "oklch(0.70 0.15 285)",
                  border: "1px solid oklch(0.70 0.15 285 / 0.4)",
                }}
              >
                {unread}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div
        className="px-3 py-3"
        style={{ borderTop: "1px solid oklch(0.75 0.18 200 / 0.10)" }}
      >
        <button
          type="button"
          data-ocid="sidebar.button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ color: "oklch(0.60 0.20 25)" }}
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "oklch(0.10 0.04 220)" }}
    >
      {/* Dark background */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          background:
            "linear-gradient(160deg, oklch(0.10 0.05 220) 0%, oklch(0.12 0.04 200) 50%, oklch(0.10 0.04 185) 100%)",
        }}
      />

      {/* Sidebar desktop */}
      <div className="hidden md:flex">{SidebarContent}</div>

      {/* Sidebar mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          />
          <div className="relative flex w-64 flex-col">{SidebarContent}</div>
        </div>
      )}

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header
          className="h-16 flex items-center justify-between px-4 sm:px-6 flex-shrink-0"
          style={{
            background: "oklch(0.13 0.04 220 / 0.95)",
            borderBottom: "1px solid oklch(0.75 0.18 200 / 0.12)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="md:hidden p-2 rounded-lg transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-ocid="nav.toggle"
              aria-label="Toggle menu"
              style={{ color: "oklch(0.55 0.04 220)" }}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <span
              className="font-display font-semibold"
              style={{ color: "oklch(0.95 0.02 220)" }}
            >
              {NAV_ITEMS.find((n) => n.id === page)?.label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Cart button */}
            <button
              type="button"
              data-ocid="nav.secondary_button"
              onClick={() => setPage("cart")}
              className="p-2 rounded-full transition-colors"
              style={{ color: "oklch(0.55 0.04 220)" }}
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>

            {/* Notification bell with dropdown */}
            <Popover open={notifOpen} onOpenChange={setNotifOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  data-ocid="nav.toggle"
                  className="relative p-2 rounded-full transition-colors"
                  style={{ color: "oklch(0.55 0.04 220)" }}
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unread > 0 && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
                      style={{
                        background: "oklch(0.70 0.15 285)",
                        color: "oklch(0.95 0.02 220)",
                      }}
                    >
                      {unread}
                    </span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                sideOffset={8}
                className="w-80 p-0 overflow-hidden"
                style={{
                  background: "oklch(0.14 0.05 220)",
                  border: "1px solid oklch(0.75 0.18 200 / 0.2)",
                  boxShadow: "0 16px 48px oklch(0.05 0.02 220 / 0.8)",
                }}
                data-ocid="nav.popover"
              >
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{
                    borderBottom: "1px solid oklch(0.75 0.18 200 / 0.12)",
                  }}
                >
                  <span
                    className="font-display font-bold text-sm"
                    style={{ color: "oklch(0.95 0.02 220)" }}
                  >
                    Notifications
                  </span>
                  {unread > 0 && (
                    <Badge
                      className="text-xs"
                      style={{
                        background: "oklch(0.70 0.15 285 / 0.15)",
                        color: "oklch(0.70 0.15 285)",
                        border: "1px solid oklch(0.70 0.15 285 / 0.3)",
                      }}
                    >
                      {unread} unread
                    </Badge>
                  )}
                </div>
                <ScrollArea className="max-h-80">
                  {!notifications || notifications.length === 0 ? (
                    <div
                      className="py-8 text-center text-sm"
                      style={{ color: "oklch(0.45 0.04 220)" }}
                      data-ocid="notifications.empty_state"
                    >
                      No notifications yet
                    </div>
                  ) : (
                    <div className="py-1">
                      {notifications.slice(0, 8).map((notif, i) => (
                        <div
                          key={String(notif.id)}
                          data-ocid={`notifications.item.${i + 1}`}
                          className="flex items-start gap-3 px-4 py-3 transition-colors cursor-default"
                          style={{
                            background: notif.isRead
                              ? "transparent"
                              : "oklch(0.75 0.18 200 / 0.05)",
                            borderBottom:
                              "1px solid oklch(0.75 0.18 200 / 0.08)",
                          }}
                        >
                          <span className="text-lg flex-shrink-0 mt-0.5">
                            {NOTIF_ICON[notif.notificationType] ?? "🔔"}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-sm leading-snug"
                              style={{
                                color: notif.isRead
                                  ? "oklch(0.55 0.04 220)"
                                  : "oklch(0.90 0.02 220)",
                                fontWeight: notif.isRead ? 400 : 500,
                              }}
                            >
                              {notif.message}
                            </p>
                            {!notif.isRead && (
                              <button
                                type="button"
                                onClick={() => handleMarkRead(notif.id)}
                                data-ocid={`notifications.secondary_button.${i + 1}`}
                                className="text-xs mt-1 transition-opacity hover:opacity-80"
                                style={{ color: "oklch(0.75 0.18 200)" }}
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                          {!notif.isRead && (
                            <div
                              className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                              style={{ background: "oklch(0.75 0.18 200)" }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
                <div
                  className="px-4 py-2.5"
                  style={{ borderTop: "1px solid oklch(0.75 0.18 200 / 0.12)" }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPage("notifications");
                      setNotifOpen(false);
                    }}
                    data-ocid="notifications.link"
                    className="text-xs font-medium transition-opacity hover:opacity-80 w-full text-center"
                    style={{ color: "oklch(0.75 0.18 200)" }}
                  >
                    View all notifications →
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          {page === "home" && <DashboardHome />}
          {page === "cart" && <CartPage />}
          {page === "services" && <MyServicesPage />}
          {page === "support" && <SupportTicketsPage />}
          {page === "notifications" && <NotificationsPage />}
        </div>
      </main>
    </div>
  );
}
