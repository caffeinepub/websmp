import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Clock, Server, ShoppingBag } from "lucide-react";
import { useState } from "react";
import RankCartPanel, { type RankInfo } from "../../components/RankCartPanel";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useCallerUserProfile,
  useRanks,
  useUserNotifications,
  useUserPurchaseTickets,
  useUserServices,
} from "../../hooks/useQueries";

const FALLBACK_RANKS: RankInfo[] = [
  {
    name: "VIP",
    emoji: "🔱",
    price: 59,
    homes: 3,
    kit: "VIP",
    badge: null,
    commands: "/craft, /echest",
    perks: "Basic perks",
  },
  {
    name: "Legend",
    emoji: "⚔️",
    price: 99,
    homes: 5,
    kit: "LEGEND",
    badge: "MOST CHOSEN",
    commands: "/craft, /echest",
    perks: "Better perks",
  },
  {
    name: "Pirate",
    emoji: "🏴",
    price: 199,
    homes: 7,
    kit: "CRYSTAL",
    badge: null,
    commands: "/craft, /echest",
    perks: "Advanced perks",
  },
  {
    name: "Deadliest",
    emoji: "☠️",
    price: 299,
    homes: 9,
    kit: "DEADLIEST",
    badge: null,
    commands: "/craft, /echest",
    perks: "High tier perks",
  },
  {
    name: "Spider",
    emoji: "🕸️",
    price: 399,
    homes: 10,
    kit: "SPIDER",
    badge: null,
    commands: "/craft, /echest",
    perks: "Premium perks",
  },
  {
    name: "Custom",
    emoji: "⚡",
    price: 499,
    homes: 0,
    kit: "CUSTOM",
    badge: null,
    commands: "Custom Tag / Prefix",
    perks: "Design Your Own Rank",
  },
];

export default function DashboardHome() {
  const { data: profile } = useCallerUserProfile();
  const { identity } = useInternetIdentity();
  const { data: services, isLoading: svcLoading } = useUserServices();
  const { data: tickets, isLoading: tktLoading } = useUserPurchaseTickets();
  const { data: notifications, isLoading: notifLoading } =
    useUserNotifications();
  const { data: serverRanks } = useRanks();

  const [cartOpen, setCartOpen] = useState(false);
  const [selectedRank, setSelectedRank] = useState<RankInfo | null>(null);

  const activeServices = services?.filter((s) => s.status === "active") ?? [];
  const pendingTickets =
    tickets?.filter(
      (t) => t.status === "pending" || t.status === "confirmed",
    ) ?? [];
  const unreadNotifs = notifications?.filter((n) => !n.isRead) ?? [];

  const displayName =
    profile?.name ?? `${identity?.getPrincipal().toString().slice(0, 8)}…`;

  const RANK_META: Record<
    string,
    { emoji: string; badge: string | null; perks: string }
  > = {
    VIP: { emoji: "🔱", badge: null, perks: "Basic perks" },
    Legend: { emoji: "⚔️", badge: "MOST CHOSEN", perks: "Better perks" },
    Pirate: { emoji: "🏴", badge: null, perks: "Advanced perks" },
    Deadliest: { emoji: "☠️", badge: null, perks: "High tier perks" },
    Spider: { emoji: "🕸️", badge: null, perks: "Premium perks" },
    Custom: { emoji: "⚡", badge: null, perks: "Design Your Own Rank" },
  };

  const ranks: RankInfo[] =
    serverRanks && serverRanks.length > 0
      ? serverRanks
          .map((r) => ({
            name: r.name,
            emoji: RANK_META[r.name]?.emoji ?? "⭐",
            price: Number(r.price),
            homes: Number(r.homes),
            kit: r.kit,
            badge: RANK_META[r.name]?.badge ?? null,
            commands:
              r.name === "Custom" ? "Custom Tag / Prefix" : "/craft, /echest",
            perks: RANK_META[r.name]?.perks ?? "Exclusive perks",
          }))
          .sort((a, b) => a.price - b.price)
      : FALLBACK_RANKS;

  const stats = [
    {
      label: "Active Services",
      value: activeServices.length,
      icon: <Server className="w-5 h-5" />,
      color: "oklch(0.65 0.16 145)",
    },
    {
      label: "Pending Tickets",
      value: pendingTickets.length,
      icon: <Clock className="w-5 h-5" />,
      color: "oklch(0.75 0.18 200)",
    },
    {
      label: "Unread Notifications",
      value: unreadNotifs.length,
      icon: <Bell className="w-5 h-5" />,
      color: "oklch(0.70 0.15 285)",
    },
    {
      label: "Total Purchases",
      value: tickets?.length ?? 0,
      icon: <ShoppingBag className="w-5 h-5" />,
      color: "oklch(0.82 0.18 75)",
    },
  ];

  const handleBuyRank = (rank: RankInfo) => {
    setSelectedRank(rank);
    setCartOpen(true);
  };

  return (
    <div className="space-y-8 animate-fade-in" data-ocid="dashboard.section">
      {/* Cart panel */}
      <RankCartPanel
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        selectedRank={selectedRank}
      />

      {/* Welcome */}
      <div>
        <h1
          className="font-display text-3xl font-bold"
          style={{ color: "oklch(0.95 0.02 220)" }}
        >
          Welcome back, {displayName}! 🌸
        </h1>
        <p className="mt-1" style={{ color: "oklch(0.50 0.04 220)" }}>
          Here&apos;s your WebSmp account overview.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card
            key={s.label}
            className="hover-lift"
            data-ocid="dashboard.card"
            style={{
              background: "oklch(0.15 0.05 220 / 0.9)",
              border: `1px solid ${s.color}33`,
            }}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle
                  className="text-sm font-medium"
                  style={{ color: "oklch(0.50 0.04 220)" }}
                >
                  {s.label}
                </CardTitle>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${s.color}20`, color: s.color }}
                >
                  {s.icon}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {svcLoading || tktLoading || notifLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <p
                  className="font-display text-3xl font-bold"
                  style={{ color: s.color }}
                >
                  {s.value}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 🎮 Rank Store */}
      <div>
        <div className="mb-6">
          <h2
            className="font-display text-2xl font-bold"
            style={{ color: "oklch(0.95 0.02 220)" }}
          >
            🎮 Rank Store
          </h2>
          <p className="text-sm mt-1" style={{ color: "oklch(0.50 0.04 220)" }}>
            Choose Your Rank — valid for 2 months
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {ranks.map((rank, idx) => (
            <div
              key={rank.name}
              data-ocid={`store.item.${idx + 1}`}
              className={`relative rounded-2xl p-5 flex flex-col gap-3 hover-lift transition-all ${
                rank.badge === "MOST CHOSEN" ? "rank-gold-glow" : ""
              }`}
              style={{
                background: "oklch(0.15 0.05 220 / 0.9)",
                border:
                  rank.badge === "MOST CHOSEN"
                    ? "2px solid oklch(0.82 0.18 75 / 0.6)"
                    : "1px solid oklch(0.75 0.18 200 / 0.15)",
              }}
            >
              {rank.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <span
                    className="px-3 py-0.5 rounded-full text-xs font-extrabold"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.82 0.18 75), oklch(0.72 0.20 65))",
                      color: "oklch(0.15 0.05 75)",
                      boxShadow: "0 0 12px oklch(0.82 0.18 75 / 0.5)",
                    }}
                  >
                    ⭐ {rank.badge}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-3xl">{rank.emoji}</span>
                  <div>
                    <p
                      className="font-display font-bold"
                      style={{ color: "oklch(0.95 0.02 220)" }}
                    >
                      {rank.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "oklch(0.50 0.04 220)" }}
                    >
                      2 Months
                    </p>
                  </div>
                </div>
                <p
                  className="font-display font-extrabold text-xl"
                  style={{
                    color:
                      rank.badge === "MOST CHOSEN"
                        ? "oklch(0.82 0.18 75)"
                        : "oklch(0.75 0.18 200)",
                  }}
                >
                  ₹{rank.price}
                </p>
              </div>

              <div
                className="text-xs space-y-1 flex-1"
                style={{
                  borderTop: "1px solid oklch(0.25 0.05 220)",
                  paddingTop: "0.625rem",
                  color: "oklch(0.60 0.04 220)",
                }}
              >
                {rank.homes > 0 && <p>🏠 {rank.homes} Homes / Vaults</p>}
                <p>🎒 /kit {rank.kit}</p>
                <p>⚡ {rank.commands}</p>
              </div>

              <button
                type="button"
                onClick={() => handleBuyRank(rank)}
                data-ocid={`store.primary_button.${idx + 1}`}
                className="w-full py-2 rounded-xl font-display font-bold text-sm transition-all hover:scale-[1.02]"
                style={{
                  background:
                    rank.badge === "MOST CHOSEN"
                      ? "linear-gradient(135deg, oklch(0.82 0.18 75), oklch(0.70 0.20 60))"
                      : "linear-gradient(135deg, oklch(0.75 0.18 200), oklch(0.65 0.16 145))",
                  color: "oklch(0.08 0.03 220)",
                  boxShadow:
                    rank.badge === "MOST CHOSEN"
                      ? "0 4px 16px oklch(0.82 0.18 75 / 0.35)"
                      : "0 4px 16px oklch(0.75 0.18 200 / 0.25)",
                }}
              >
                🛒 Buy Now
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Guide */}
      <Card
        style={{
          background: "oklch(0.15 0.05 220 / 0.9)",
          border: "1px solid oklch(0.75 0.18 200 / 0.15)",
        }}
      >
        <CardHeader>
          <CardTitle
            className="font-display text-lg"
            style={{ color: "oklch(0.95 0.02 220)" }}
          >
            🌿 Quick Guide
          </CardTitle>
        </CardHeader>
        <CardContent
          className="space-y-3 text-sm"
          style={{ color: "oklch(0.55 0.04 220)" }}
        >
          <p>
            1. 🛒{" "}
            <strong style={{ color: "oklch(0.75 0.04 220)" }}>
              Add a rank to your cart
            </strong>{" "}
            from the Rank Store above.
          </p>
          <p>
            2. 💳{" "}
            <strong style={{ color: "oklch(0.75 0.04 220)" }}>
              Proceed to Buy
            </strong>{" "}
            — a purchase ticket will be created.
          </p>
          <p>
            3. 🎮{" "}
            <strong style={{ color: "oklch(0.75 0.04 220)" }}>
              Complete payment
            </strong>{" "}
            on our official Discord server.
          </p>
          <p>
            4. ✅{" "}
            <strong style={{ color: "oklch(0.75 0.04 220)" }}>
              Admin confirms
            </strong>{" "}
            your order and activates your rank in-game.
          </p>
          <p>
            5. 🔔{" "}
            <strong style={{ color: "oklch(0.75 0.04 220)" }}>
              Get notified
            </strong>{" "}
            when your rank is live!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
