import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { toast } from "sonner";
import type { PurchaseTicket, Service } from "../../backend";
import SpringTransitionScreen from "../../components/SpringTransitionScreen";
import {
  useCreatePurchaseTicket,
  useUserPurchaseTickets,
  useUserServices,
} from "../../hooks/useQueries";

const RANK_EMOJIS: Record<string, string> = {
  VIP: "🔱",
  Legend: "⚔️",
  Pirate: "🏴",
  Deadliest: "☠️",
  Spider: "🕸️",
  Custom: "⚡",
};

function daysRemaining(expiryNs: bigint): number {
  const expiryMs = Number(expiryNs) / 1_000_000;
  const now = Date.now();
  return Math.max(0, Math.floor((expiryMs - now) / (1000 * 60 * 60 * 24)));
}

function formatDate(ns: bigint): string {
  return new Date(Number(ns) / 1_000_000).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ServiceCard({ service }: { service: Service }) {
  const days = daysRemaining(service.expiryDate);
  const pct = Math.min(100, Math.round((days / 60) * 100));
  const createTicket = useCreatePurchaseTicket();
  const [showTransition, setShowTransition] = useState(false);

  const handleRenew = async () => {
    try {
      await createTicket.mutateAsync();
      setShowTransition(true);
    } catch {
      toast.error("Failed to create renewal ticket");
    }
  };

  if (showTransition) {
    return (
      <SpringTransitionScreen
        onDone={() => {
          window.open("https://discord.gg/4CJ6Pz7KbV", "_blank");
          setShowTransition(false);
        }}
      />
    );
  }

  return (
    <div className="glass-solid rounded-2xl p-5 shadow-card hover-lift space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">
            {RANK_EMOJIS[service.rank.name] ?? "⭐"}
          </span>
          <div>
            <h3 className="font-display font-bold text-lg text-foreground">
              {service.rank.name} Rank
            </h3>
            <p className="text-xs text-muted-foreground">
              Started: {formatDate(service.startDate)}
            </p>
          </div>
        </div>
        <Badge style={{ background: "var(--spring-green)", color: "white" }}>
          Active
        </Badge>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Time Remaining</span>
          <span className="font-semibold text-foreground">{days} days</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${pct}%`, background: "var(--spring-green)" }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Expires: {formatDate(service.expiryDate)}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={handleRenew}
        disabled={createTicket.isPending}
        className="w-full"
        data-ocid="services.primary_button"
      >
        {createTicket.isPending ? "Creating…" : "🔄 Renew Rank"}
      </Button>
    </div>
  );
}

function PendingCard({ ticket }: { ticket: PurchaseTicket }) {
  return (
    <div className="glass-solid rounded-2xl p-5 shadow-card hover-lift space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">
            {RANK_EMOJIS[ticket.rank.name] ?? "⭐"}
          </span>
          <div>
            <h3 className="font-display font-bold text-lg text-foreground">
              {ticket.rank.name} Rank
            </h3>
            <p className="text-xs text-muted-foreground">
              ₹{Number(ticket.rank.price)} • Ticket #{Number(ticket.id)}
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="capitalize">
          {ticket.status}
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        Created: {formatDate(ticket.createdAt)}
      </p>
    </div>
  );
}

export default function MyServicesPage() {
  const { data: services, isLoading: svcLoading } = useUserServices();
  const { data: tickets, isLoading: tktLoading } = useUserPurchaseTickets();

  const pending =
    tickets?.filter(
      (t) => t.status === "pending" || t.status === "confirmed",
    ) ?? [];
  const active = services?.filter((s) => s.status === "active") ?? [];

  return (
    <div className="space-y-6 animate-fade-in" data-ocid="services.section">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          🎮 My Services
        </h1>
        <p className="text-muted-foreground mt-1">
          Track your rank activations and renewals.
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="mb-4">
          <TabsTrigger value="pending" data-ocid="services.tab">
            Pending Services {pending.length > 0 ? `(${pending.length})` : ""}
          </TabsTrigger>
          <TabsTrigger value="active" data-ocid="services.tab">
            Active Services {active.length > 0 ? `(${active.length})` : ""}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {tktLoading ? (
            <div className="space-y-4" data-ocid="services.loading_state">
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          ) : pending.length === 0 ? (
            <div
              className="text-center py-16 glass-solid rounded-2xl"
              data-ocid="services.empty_state"
            >
              <p className="text-4xl mb-3">⏳</p>
              <h3 className="font-display text-xl font-semibold">
                No pending services
              </h3>
              <p className="text-muted-foreground mt-2">
                Add a rank to your cart and proceed to buy!
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pending.map((t) => (
                <PendingCard key={Number(t.id)} ticket={t} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="active">
          {svcLoading ? (
            <div className="space-y-4" data-ocid="services.loading_state">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
            </div>
          ) : active.length === 0 ? (
            <div
              className="text-center py-16 glass-solid rounded-2xl"
              data-ocid="services.empty_state"
            >
              <p className="text-4xl mb-3">🌱</p>
              <h3 className="font-display text-xl font-semibold">
                No active services yet
              </h3>
              <p className="text-muted-foreground mt-2">
                Your ranks will appear here once activated by the admin.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {active.map((s) => (
                <ServiceCard key={Number(s.id)} service={s} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
