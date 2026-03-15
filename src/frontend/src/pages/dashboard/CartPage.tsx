import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SpringTransitionScreen from "../../components/SpringTransitionScreen";
import {
  useCart,
  useCreatePurchaseTicket,
  useRemoveCart,
} from "../../hooks/useQueries";

const RANK_EMOJIS: Record<string, string> = {
  VIP: "🔱",
  Legend: "⚔️",
  Pirate: "🏴",
  Deadliest: "☠️",
  Spider: "🕸️",
  Custom: "⚡",
};

export default function CartPage() {
  const { data: cart, isLoading } = useCart();
  const removeCart = useRemoveCart();
  const createTicket = useCreatePurchaseTicket();
  const [showTransition, setShowTransition] = useState(false);

  const handleProceed = async () => {
    try {
      await createTicket.mutateAsync();
      setShowTransition(true);
    } catch {
      toast.error("Failed to create purchase ticket");
    }
  };

  const handleTransitionDone = () => {
    window.open("https://discord.gg/4CJ6Pz7KbV", "_blank");
    setShowTransition(false);
  };

  if (showTransition) {
    return <SpringTransitionScreen onDone={handleTransitionDone} />;
  }

  return (
    <div
      className="max-w-lg mx-auto space-y-6 animate-fade-in"
      data-ocid="cart.panel"
    >
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          🛒 Your Cart
        </h1>
        <p className="text-muted-foreground mt-1">
          Review your rank before purchasing.
        </p>
      </div>

      {isLoading ? (
        <Skeleton
          className="h-48 w-full rounded-2xl"
          data-ocid="cart.loading_state"
        />
      ) : !cart ? (
        <div
          className="text-center py-16 glass-solid rounded-2xl"
          data-ocid="cart.empty_state"
        >
          <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-display text-xl font-semibold text-foreground">
            Your cart is empty
          </h3>
          <p className="text-muted-foreground mt-2">
            Go to the homepage and add a rank to get started!
          </p>
        </div>
      ) : (
        <div className="glass-solid rounded-2xl p-6 space-y-5 shadow-card">
          <div className="flex items-center gap-4">
            <span className="text-5xl">
              {RANK_EMOJIS[cart.rank.name] ?? "⭐"}
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                {cart.rank.name} Rank
              </h2>
              <p className="text-muted-foreground text-sm">
                Validity: 2 Months
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Plan</span>
              <span className="font-medium text-foreground">
                {cart.rank.name}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Validity</span>
              <span className="font-medium text-foreground">2 Months</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Homes/Vaults</span>
              <span className="font-medium text-foreground">
                {Number(cart.rank.homes)}
              </span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between">
              <span className="font-display font-bold text-lg text-foreground">
                Total
              </span>
              <span
                className="font-display font-extrabold text-2xl"
                style={{ color: "var(--spring-green)" }}
              >
                ₹{Number(cart.rank.price)}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => removeCart.mutate()}
              disabled={removeCart.isPending}
              className="gap-2"
              data-ocid="cart.delete_button"
            >
              <Trash2 className="w-4 h-4" /> Remove
            </Button>
            <div className="flex-1 flex justify-center">
              <button
                type="button"
                className="donut-btn flex-1"
                onClick={handleProceed}
                disabled={createTicket.isPending}
                data-ocid="cart.primary_button"
              >
                {createTicket.isPending ? "Creating Ticket…" : "PROCEED TO BUY"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
