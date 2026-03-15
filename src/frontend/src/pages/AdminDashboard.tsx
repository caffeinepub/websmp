import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Status } from "../backend";
import type { PurchaseTicket, SupportTicket } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllPurchaseTickets,
  useAllSupportTickets,
  useConfirmPurchaseTicket,
  useDeletePurchaseTicket,
  useReplySupportTicket,
  useStartPurchaseTicket,
  useUpdateSupportTicketStatus,
} from "../hooks/useQueries";

const RANK_EMOJIS: Record<string, string> = {
  VIP: "\uD83D\uDD31",
  Legend: "\u2694\uFE0F",
  Pirate: "\uD83C\uDFF4",
  Deadliest: "\u2620\uFE0F",
  Spider: "\uD83D\uDD78\uFE0F",
  Custom: "\u26A1",
};

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  active: "bg-green-100 text-green-800",
  expired: "bg-gray-100 text-gray-700",
};

function formatDate(ns: bigint): string {
  return new Date(Number(ns) / 1_000_000).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ReplyItem({ reply }: { reply: string }) {
  return (
    <div className="bg-primary/10 rounded-lg px-3 py-2 text-sm">
      \uD83D\uDCAC {reply}
    </div>
  );
}

function PurchaseRow({ ticket }: { ticket: PurchaseTicket }) {
  const confirm = useConfirmPurchaseTicket();
  const start = useStartPurchaseTicket();
  const del = useDeletePurchaseTicket();

  return (
    <tr
      className="border-b border-border hover:bg-muted/30 transition-colors"
      data-ocid="admin.row"
    >
      <td className="px-4 py-3 text-sm font-mono text-muted-foreground max-w-[120px] truncate">
        {ticket.user.toString().slice(0, 12)}\u2026
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span>{RANK_EMOJIS[ticket.rank.name] ?? "\u2B50"}</span>
          <span className="font-semibold text-sm text-foreground">
            {ticket.rank.name}
          </span>
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground">
        {formatDate(ticket.createdAt)}
      </td>
      <td className="px-4 py-3">
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium ${
            STATUS_BADGE[ticket.status] ?? ""
          }`}
        >
          {ticket.status}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2 flex-wrap">
          {ticket.status === "pending" && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => confirm.mutate(ticket.id)}
              disabled={confirm.isPending}
              data-ocid="admin.confirm_button"
            >
              \u2705 Confirm
            </Button>
          )}
          {(ticket.status === "pending" || ticket.status === "confirmed") && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                start.mutate(ticket.id);
                toast.success("Rank started!");
              }}
              disabled={start.isPending}
              data-ocid="admin.primary_button"
            >
              \uD83D\uDE80 Start
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="destructive"
            onClick={() => del.mutate(ticket.id)}
            disabled={del.isPending}
            data-ocid="admin.delete_button"
          >
            \uD83D\uDDD1\uFE0F
          </Button>
        </div>
      </td>
    </tr>
  );
}

function SupportTicketCard({ ticket }: { ticket: SupportTicket }) {
  const [reply, setReply] = useState("");
  const [open, setOpen] = useState(false);
  const replyMut = useReplySupportTicket();
  const statusMut = useUpdateSupportTicketStatus();

  const handleReply = async () => {
    if (!reply.trim()) return;
    await replyMut.mutateAsync({ id: ticket.id, reply: reply.trim() });
    toast.success("Reply sent!");
    setReply("");
  };

  return (
    <div
      className="glass-solid rounded-2xl overflow-hidden shadow-card"
      data-ocid="admin.card"
    >
      <button
        type="button"
        className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-colors text-left"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">\uD83C\uDFAB</span>
          <div>
            <p className="font-semibold text-sm text-foreground">
              {ticket.ticketType} \u2014 #{Number(ticket.id)}
            </p>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {ticket.message}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs capitalize">
            {ticket.status}
          </Badge>
          <span className="text-muted-foreground">
            {open ? "\u25B2" : "\u25BC"}
          </span>
        </div>
      </button>

      {open && (
        <div className="border-t border-border p-4 space-y-4 bg-muted/10">
          <p className="text-sm text-foreground">{ticket.message}</p>
          {ticket.replies.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase">
                Replies
              </p>
              {ticket.replies.map((r, i) => (
                <ReplyItem key={`reply-${i}-${r.slice(0, 8)}`} reply={r} />
              ))}
            </div>
          )}
          <div className="space-y-2">
            <Textarea
              placeholder="Write a reply\u2026"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={3}
              data-ocid="admin.textarea"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleReply}
                disabled={!reply.trim() || replyMut.isPending}
                data-ocid="admin.primary_button"
              >
                Send Reply
              </Button>
              <Select
                value={ticket.status}
                onValueChange={(v) =>
                  statusMut.mutate({ id: ticket.id, status: v as Status })
                }
              >
                <SelectTrigger
                  className="w-36 h-8 text-xs"
                  data-ocid="admin.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Status.open}>Open</SelectItem>
                  <SelectItem value={Status.inProgress}>In Progress</SelectItem>
                  <SelectItem value={Status.closed}>Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();
  const { data: purchaseTickets, isLoading: ptLoading } =
    useAllPurchaseTickets();
  const { data: supportTickets, isLoading: stLoading } = useAllSupportTickets();

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.92 0.06 220) 0%, oklch(0.97 0.015 145) 100%)",
      }}
    >
      <header className="sticky top-0 z-40 glass border-b border-white/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">\uD83C\uDF38</span>
            <span className="font-display font-bold text-xl text-foreground">
              WebSmp
            </span>
            <span
              className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold"
              style={{ background: "var(--spring-lavender)", color: "#3d2f66" }}
            >
              <Shield className="w-3 h-3" /> Admin
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="gap-2"
            data-ocid="admin.secondary_button"
          >
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-foreground">
            \uD83D\uDEE0\uFE0F Admin Panel
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage purchases, services, and support tickets.
          </p>
        </div>

        <Tabs defaultValue="purchases">
          <TabsList className="mb-6">
            <TabsTrigger value="purchases" data-ocid="admin.tab">
              Purchase Orders{" "}
              {purchaseTickets ? `(${purchaseTickets.length})` : ""}
            </TabsTrigger>
            <TabsTrigger value="support" data-ocid="admin.tab">
              Support Tickets{" "}
              {supportTickets ? `(${supportTickets.length})` : ""}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="purchases">
            <div
              className="glass-solid rounded-2xl overflow-hidden shadow-card"
              data-ocid="admin.table"
            >
              {ptLoading ? (
                <div className="p-6 space-y-3" data-ocid="admin.loading_state">
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                </div>
              ) : !purchaseTickets || purchaseTickets.length === 0 ? (
                <div
                  className="text-center py-16"
                  data-ocid="admin.empty_state"
                >
                  <p className="text-3xl mb-3">\uD83D\uDCED</p>
                  <h3 className="font-display font-semibold text-lg text-foreground">
                    No purchase orders
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Orders will appear here when users buy ranks.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">
                          User
                        </th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">
                          Plan
                        </th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">
                          Time
                        </th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">
                          Status
                        </th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {purchaseTickets.map((t) => (
                        <PurchaseRow key={Number(t.id)} ticket={t} />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="support">
            {stLoading ? (
              <div className="space-y-3" data-ocid="admin.loading_state">
                <Skeleton className="h-20 rounded-2xl" />
                <Skeleton className="h-20 rounded-2xl" />
              </div>
            ) : !supportTickets || supportTickets.length === 0 ? (
              <div
                className="text-center py-16 glass-solid rounded-2xl"
                data-ocid="admin.empty_state"
              >
                <p className="text-3xl mb-3">\uD83D\uDCAC</p>
                <h3 className="font-display font-semibold text-lg text-foreground">
                  No support tickets
                </h3>
              </div>
            ) : (
              <div className="space-y-3">
                {supportTickets.map((t) => (
                  <SupportTicketCard key={Number(t.id)} ticket={t} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
