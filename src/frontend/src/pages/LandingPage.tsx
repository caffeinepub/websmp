import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogIn, ShieldCheck, Star, Users, Zap } from "lucide-react";
import { useState } from "react";
import FallingPetals from "../components/FallingPetals";
import RankCartPanel, { type RankInfo } from "../components/RankCartPanel";
import SpringBackground from "../components/SpringBackground";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useRanks } from "../hooks/useQueries";

const FALLBACK_RANKS: RankInfo[] = [
  {
    name: "VIP",
    emoji: "🔱",
    price: 59,
    homes: 3,
    kit: "VIP",
    badge: null,
    commands: "/craft, /echest",
    perks: "Basic perks — homes, kit, commands",
  },
  {
    name: "Legend",
    emoji: "⚔️",
    price: 99,
    homes: 5,
    kit: "LEGEND",
    badge: "MOST CHOSEN",
    commands: "/craft, /echest",
    perks: "Better perks — 5 homes, priority support",
  },
  {
    name: "Pirate",
    emoji: "🏴",
    price: 199,
    homes: 7,
    kit: "CRYSTAL",
    badge: null,
    commands: "/craft, /echest",
    perks: "Advanced perks — 7 homes, crystal kit",
  },
  {
    name: "Deadliest",
    emoji: "☠️",
    price: 299,
    homes: 9,
    kit: "DEADLIEST",
    badge: null,
    commands: "/craft, /echest",
    perks: "High tier — 9 homes, elite kit",
  },
  {
    name: "Spider",
    emoji: "🕸️",
    price: 399,
    homes: 10,
    kit: "SPIDER",
    badge: null,
    commands: "/craft, /echest",
    perks: "Premium — 10 homes, full spider kit",
  },
  {
    name: "Custom",
    emoji: "⚡",
    price: 499,
    homes: 0,
    kit: "CUSTOM",
    badge: null,
    commands: "Custom Tag / Prefix",
    perks: "Design Your Own Rank Identity",
  },
];

const WHY_FEATURES = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Fast Rank Activation",
    desc: "Your rank goes live within minutes of confirmation.",
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Direct Owner Support",
    desc: "Chat directly with the server owner for any issue.",
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: "Safe Purchase Method",
    desc: "Verified via Discord, no middlemen.",
  },
  {
    icon: <Star className="w-6 h-6" />,
    title: "Useful Gameplay Perks",
    desc: "Homes, kits, and commands to rule the SMP.",
  },
];

interface Props {
  onLoginClick: () => void;
}

export default function LandingPage({ onLoginClick }: Props) {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: serverRanks } = useRanks();
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedRank, setSelectedRank] = useState<RankInfo | null>(null);

  const RANK_META: Record<
    string,
    { emoji: string; badge: string | null; perks: string }
  > = {
    VIP: {
      emoji: "🔱",
      badge: null,
      perks: "Basic perks — homes, kit, commands",
    },
    Legend: {
      emoji: "⚔️",
      badge: "MOST CHOSEN",
      perks: "Better perks — 5 homes, priority support",
    },
    Pirate: {
      emoji: "🏴",
      badge: null,
      perks: "Advanced perks — 7 homes, crystal kit",
    },
    Deadliest: {
      emoji: "☠️",
      badge: null,
      perks: "High tier — 9 homes, elite kit",
    },
    Spider: {
      emoji: "🕸️",
      badge: null,
      perks: "Premium — 10 homes, full spider kit",
    },
    Custom: {
      emoji: "⚡",
      badge: null,
      perks: "Design Your Own Rank Identity",
    },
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

  const handleBuyClick = (rank: RankInfo) => {
    if (!isAuthenticated) {
      login();
      return;
    }
    setSelectedRank(rank);
    setCartOpen(true);
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <SpringBackground />
      <FallingPetals count={20} />

      {/* Cart panel */}
      <RankCartPanel
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        selectedRank={selectedRank}
      />

      {/* Navbar */}
      <header
        className="sticky top-0 z-40 glass border-b"
        style={{ borderColor: "oklch(0.75 0.18 200 / 0.15)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <span
              className="font-display font-extrabold text-xl tracking-tight"
              style={{ color: "oklch(0.95 0.02 220)" }}
            >
              Web<span style={{ color: "oklch(0.75 0.18 200)" }}>Smp</span>
            </span>
          </div>
          <nav className="flex items-center gap-3">
            <button
              type="button"
              className="hidden sm:block text-sm font-medium transition-colors"
              style={{ color: "oklch(0.55 0.04 220)" }}
              onClick={() =>
                document
                  .getElementById("plans")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              data-ocid="nav.link"
            >
              Plans
            </button>
            <button
              type="button"
              className="hidden sm:block text-sm font-medium transition-colors"
              style={{ color: "oklch(0.55 0.04 220)" }}
              onClick={() =>
                document
                  .getElementById("why")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              data-ocid="nav.link"
            >
              Why Us
            </button>
            {isAuthenticated ? (
              <Button
                type="button"
                onClick={onLoginClick}
                size="sm"
                data-ocid="nav.primary_button"
                style={{
                  background: "oklch(0.75 0.18 200)",
                  color: "oklch(0.08 0.03 220)",
                }}
              >
                Dashboard
              </Button>
            ) : (
              <Button
                type="button"
                onClick={login}
                disabled={isLoggingIn}
                size="sm"
                className="gap-2"
                data-ocid="nav.primary_button"
                style={{
                  background: "oklch(0.75 0.18 200)",
                  color: "oklch(0.08 0.03 220)",
                }}
              >
                <LogIn className="w-4 h-4" />
                {isLoggingIn ? "Logging in…" : "Login"}
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="max-w-3xl mx-auto space-y-7 animate-fade-in">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-2"
            style={{
              background: "oklch(0.75 0.18 200 / 0.1)",
              border: "1px solid oklch(0.75 0.18 200 / 0.3)",
              color: "oklch(0.75 0.18 200)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            Season 3 is Live — Grab Your Rank Now
          </div>

          <h1
            className="font-display text-6xl sm:text-7xl md:text-8xl font-extrabold leading-none tracking-tight"
            style={{ color: "oklch(0.95 0.02 220)" }}
          >
            Web
            <span
              style={{
                color: "oklch(0.75 0.18 200)",
                textShadow: "0 0 40px oklch(0.75 0.18 200 / 0.6)",
              }}
            >
              Smp
            </span>
          </h1>

          <p
            className="text-xl sm:text-2xl font-display font-semibold tracking-wide"
            style={{ color: "oklch(0.75 0.04 220)" }}
          >
            Bloom Your Power. Rule The SMP.
          </p>

          <p
            className="text-base max-w-xl mx-auto"
            style={{ color: "oklch(0.55 0.04 220)" }}
          >
            The premium Minecraft SMP experience. Exclusive ranks, powerful
            commands, and a thriving community. Your journey starts here.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-2">
            <Button
              type="button"
              size="lg"
              className="gap-2 font-display font-bold text-base px-8"
              onClick={() =>
                document
                  .getElementById("plans")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              data-ocid="hero.primary_button"
              style={{
                background: "oklch(0.75 0.18 200)",
                color: "oklch(0.08 0.03 220)",
              }}
            >
              🌸 View Ranks
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="gap-2 font-medium"
              onClick={isAuthenticated ? onLoginClick : login}
              data-ocid="hero.secondary_button"
              style={{
                borderColor: "oklch(0.75 0.18 200 / 0.4)",
                color: "oklch(0.75 0.18 200)",
                background: "transparent",
              }}
            >
              {isAuthenticated ? "Go to Dashboard" : "Join the SMP"}
            </Button>
          </div>

          {/* Google-style login / II login */}
          {!isAuthenticated && (
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="flex items-center gap-3 w-full max-w-xs">
                <div
                  className="flex-1 h-px"
                  style={{ background: "oklch(0.25 0.05 220)" }}
                />
                <span
                  className="text-xs"
                  style={{ color: "oklch(0.45 0.04 220)" }}
                >
                  or sign in with
                </span>
                <div
                  className="flex-1 h-px"
                  style={{ background: "oklch(0.25 0.05 220)" }}
                />
              </div>
              <button
                type="button"
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="hero.secondary_button"
                className="flex items-center gap-3 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: "oklch(0.97 0.005 220)",
                  color: "oklch(0.20 0.04 220)",
                  border: "1px solid oklch(0.85 0.01 220)",
                  boxShadow: "0 2px 12px oklch(0 0 0 / 0.3)",
                  minWidth: 240,
                  justifyContent: "center",
                }}
              >
                {/* Google G icon */}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  role="img"
                  aria-label="Google logo"
                >
                  <title>Google logo</title>
                  <path
                    d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
                    fill="#4285F4"
                  />
                  <path
                    d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
                    fill="#34A853"
                  />
                  <path
                    d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
                    fill="#EA4335"
                  />
                </svg>
                {isLoggingIn ? "Connecting…" : "Continue with Google"}
              </button>
              <p className="text-xs" style={{ color: "oklch(0.40 0.04 220)" }}>
                Powered by Internet Identity
              </p>
            </div>
          )}
        </div>
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-2xl opacity-40"
          aria-hidden="true"
          style={{
            color: "oklch(0.75 0.18 200)",
            animation: "floatParticle 2s ease-in-out infinite",
          }}
        >
          ↓
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <Badge
              className="mb-4 text-sm"
              style={{
                background: "oklch(0.75 0.18 200 / 0.1)",
                color: "oklch(0.75 0.18 200)",
                border: "1px solid oklch(0.75 0.18 200 / 0.3)",
              }}
            >
              ⚔️ Choose Your Rank
            </Badge>
            <h2
              className="font-display text-4xl sm:text-5xl font-bold"
              style={{ color: "oklch(0.95 0.02 220)" }}
            >
              Rank Collection
            </h2>
            <p
              className="mt-3 text-lg"
              style={{ color: "oklch(0.55 0.04 220)" }}
            >
              All ranks valid for 2 months. Exclusive kits, homes, and commands.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ranks.map((rank, idx) => (
              <div
                key={rank.name}
                data-ocid={`plans.item.${idx + 1}`}
                className={`relative rounded-2xl p-6 flex flex-col gap-4 hover-lift transition-all ${
                  rank.badge === "MOST CHOSEN" ? "rank-gold-glow" : ""
                }`}
                style={{
                  background: "oklch(0.15 0.05 220 / 0.9)",
                  border:
                    rank.badge === "MOST CHOSEN"
                      ? "2px solid oklch(0.82 0.18 75 / 0.7)"
                      : "1px solid oklch(0.75 0.18 200 / 0.18)",
                  backdropFilter: "blur(12px)",
                }}
              >
                {rank.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-extrabold tracking-wider shadow-lg"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.82 0.18 75), oklch(0.72 0.20 65))",
                        color: "oklch(0.15 0.05 75)",
                        boxShadow: "0 0 16px oklch(0.82 0.18 75 / 0.5)",
                      }}
                    >
                      ⭐ {rank.badge}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{rank.emoji}</span>
                    <div>
                      <h3
                        className="font-display font-bold text-xl"
                        style={{ color: "oklch(0.95 0.02 220)" }}
                      >
                        {rank.name}
                      </h3>
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded-full"
                        style={{
                          background: "oklch(0.65 0.16 145 / 0.12)",
                          color: "oklch(0.65 0.16 145)",
                          border: "1px solid oklch(0.65 0.16 145 / 0.25)",
                        }}
                      >
                        2 Months
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className="font-display font-extrabold text-2xl"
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
                </div>

                <div
                  className="pt-4 space-y-2 flex-1"
                  style={{ borderTop: "1px solid oklch(0.25 0.05 220)" }}
                >
                  {rank.homes > 0 ? (
                    <p
                      className="text-sm"
                      style={{ color: "oklch(0.75 0.04 220)" }}
                    >
                      🏠 <strong>{rank.homes} Homes</strong> / Vaults
                    </p>
                  ) : (
                    <p
                      className="text-sm"
                      style={{ color: "oklch(0.75 0.04 220)" }}
                    >
                      ✨ <strong>Custom Tag &amp; Prefix</strong>
                    </p>
                  )}
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.75 0.04 220)" }}
                  >
                    ⚡{" "}
                    <span
                      className="font-mono text-xs px-1.5 py-0.5 rounded"
                      style={{
                        background: "oklch(0.20 0.05 220)",
                        color: "oklch(0.65 0.16 145)",
                      }}
                    >
                      {rank.commands}
                    </span>
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.75 0.04 220)" }}
                  >
                    🎒 <strong>/kit {rank.kit}</strong>
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "oklch(0.55 0.04 220)" }}
                  >
                    {rank.perks}
                  </p>
                </div>

                <button
                  type="button"
                  className="w-full mt-2 py-2.5 rounded-xl font-display font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => handleBuyClick(rank)}
                  data-ocid={`plans.primary_button.${idx + 1}`}
                  style={{
                    background:
                      rank.badge === "MOST CHOSEN"
                        ? "linear-gradient(135deg, oklch(0.82 0.18 75), oklch(0.70 0.20 60))"
                        : "linear-gradient(135deg, oklch(0.75 0.18 200), oklch(0.65 0.16 145))",
                    color: "oklch(0.08 0.03 220)",
                    boxShadow:
                      rank.badge === "MOST CHOSEN"
                        ? "0 4px 20px oklch(0.82 0.18 75 / 0.4)"
                        : "0 4px 20px oklch(0.75 0.18 200 / 0.3)",
                  }}
                >
                  {isAuthenticated ? "🛒 Buy Now" : "🔑 Login to Buy"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section id="why" className="relative py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <Badge
              className="mb-4"
              style={{
                background: "oklch(0.65 0.16 145 / 0.1)",
                color: "oklch(0.65 0.16 145)",
                border: "1px solid oklch(0.65 0.16 145 / 0.3)",
              }}
            >
              🌸 Why WebSmp
            </Badge>
            <h2
              className="font-display text-4xl font-bold"
              style={{ color: "oklch(0.95 0.02 220)" }}
            >
              Built For Champions
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {WHY_FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl p-6 flex gap-4 items-start hover-lift"
                style={{
                  background: "oklch(0.15 0.05 220 / 0.8)",
                  border: "1px solid oklch(0.75 0.18 200 / 0.15)",
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: "oklch(0.75 0.18 200 / 0.15)",
                    border: "1px solid oklch(0.75 0.18 200 / 0.3)",
                    color: "oklch(0.75 0.18 200)",
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <h3
                    className="font-display font-semibold text-lg"
                    style={{ color: "oklch(0.95 0.02 220)" }}
                  >
                    {f.title}
                  </h3>
                  <p
                    className="text-sm mt-1"
                    style={{ color: "oklch(0.55 0.04 220)" }}
                  >
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="relative py-8 text-center text-sm"
        style={{
          borderTop: "1px solid oklch(0.25 0.05 220)",
          color: "oklch(0.45 0.04 220)",
          background: "oklch(0.10 0.04 220 / 0.8)",
        }}
      >
        <p>
          &copy; {new Date().getFullYear()} WebSmp. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:opacity-80 transition-opacity"
            style={{ color: "oklch(0.75 0.18 200)" }}
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
