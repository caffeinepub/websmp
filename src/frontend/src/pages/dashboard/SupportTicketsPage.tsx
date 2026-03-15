import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Type } from "../../backend";
import {
  useCreateSupportTicket,
  useUserSupportTickets,
} from "../../hooks/useQueries";

const TICKET_TYPE_LABELS: Record<string, string> = {
  purchaseIssue: "Purchase Issue",
  renewal: "Renewal",
  generalHelp: "General Help",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-green-100 text-green-800",
  inProgress: "bg-yellow-100 text-yellow-800",
  closed: "bg-gray-100 text-gray-700",
};

function ReplyItem({ reply, index }: { reply: string; index: number }) {
  return (
    <div
      key={index}
      className="bg-primary/10 rounded-lg px-3 py-2 text-sm text-foreground"
    >
      \uD83D\uDCAC {reply}
    </div>
  );
}

export default function SupportTicketsPage() {
  const { data: tickets, isLoading } = useUserSupportTickets();
  const createTicket = useCreateSupportTicket();
  const [ticketType, setTicketType] = useState<string>("");
  const [message, setMessage] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketType || !message.trim()) return;
    try {
      await createTicket.mutateAsync({
        ticketType: ticketType as Type,
        message: message.trim(),
      });
      toast.success("\uD83C\uDF38 Support ticket created!");
      setTicketType("");
      setMessage("");
    } catch {
      toast.error("Failed to create ticket");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" data-ocid="support.section">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          \uD83C\uDFAB Support Tickets
        </h1>
        <p className="text-muted-foreground mt-1">
          Create and track your support requests.
        </p>
      </div>

      <div className="glass-solid rounded-2xl p-6 shadow-card">
        <h2 className="font-display font-semibold text-xl text-foreground mb-4">
          Create New Ticket
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Ticket Type</Label>
            <Select value={ticketType} onValueChange={setTicketType}>
              <SelectTrigger data-ocid="support.select">
                <SelectValue placeholder="Select issue type\u2026" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Type.purchaseIssue}>
                  Purchase Issue
                </SelectItem>
                <SelectItem value={Type.renewal}>Renewal</SelectItem>
                <SelectItem value={Type.generalHelp}>General Help</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Message</Label>
            <Textarea
              data-ocid="support.textarea"
              placeholder="Describe your issue in detail\u2026"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>
          <Button
            type="submit"
            disabled={!ticketType || !message.trim() || createTicket.isPending}
            data-ocid="support.submit_button"
          >
            {createTicket.isPending
              ? "Submitting\u2026"
              : "Submit Ticket \uD83C\uDF3F"}
          </Button>
        </form>
      </div>

      <div>
        <h2 className="font-display font-semibold text-xl text-foreground mb-4">
          Your Tickets
        </h2>
        {isLoading ? (
          <div className="space-y-3" data-ocid="support.loading_state">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : !tickets || tickets.length === 0 ? (
          <div
            className="text-center py-16 glass-solid rounded-2xl"
            data-ocid="support.empty_state"
          >
            <MessageSquare className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
            <h3 className="font-display font-semibold text-lg">
              No tickets yet
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Create your first support ticket above.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket, i) => {
              const ticketKey = Number(ticket.id);
              const isOpen = expanded === i;
              return (
                <div
                  key={ticketKey}
                  className="glass-solid rounded-2xl shadow-card overflow-hidden"
                  data-ocid={`support.item.${i + 1}`}
                >
                  <button
                    type="button"
                    className="w-full p-4 flex items-center justify-between hover:bg-muted/40 transition-colors text-left"
                    onClick={() => setExpanded(isOpen ? null : i)}
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">\uD83C\uDFAB</span>
                      <div>
                        <p className="font-semibold text-foreground">
                          {TICKET_TYPE_LABELS[ticket.ticketType] ??
                            ticket.ticketType}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {ticket.message}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          STATUS_COLORS[ticket.status] ?? ""
                        }`}
                      >
                        {ticket.status === "inProgress"
                          ? "In Progress"
                          : ticket.status.charAt(0).toUpperCase() +
                            ticket.status.slice(1)}
                      </span>
                      <span className="text-muted-foreground">
                        {isOpen ? "\u25B2" : "\u25BC"}
                      </span>
                    </div>
                  </button>
                  {isOpen && (
                    <div className="border-t border-border p-4 bg-muted/20 space-y-3">
                      <p className="text-sm text-foreground">
                        {ticket.message}
                      </p>
                      {ticket.replies.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Replies from Admin
                          </p>
                          {ticket.replies.map((r, ri) => (
                            <ReplyItem
                              key={`reply-${ri}-${r.slice(0, 8)}`}
                              reply={r}
                              index={ri}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
