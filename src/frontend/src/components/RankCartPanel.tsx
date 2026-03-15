import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddCart,
  useCart,
  useCreatePurchaseTicket,
  useRemoveCart,
} from "../hooks/useQueries";
import SpringTransitionScreen from "./SpringTransitionScreen";

export interface RankInfo {
  name: string;
  emoji: string;
  price: number;
  homes: number;
  kit: string;
  badge: string | null;
  commands: string;
  perks: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  selectedRank: RankInfo | null;
}

export default function RankCartPanel({
  isOpen,
  onClose,
  selectedRank,
}: Props) {
  const addCart = useAddCart();
  const removeCart = useRemoveCart();
  const createTicket = useCreatePurchaseTicket();
  const { data: cart } = useCart();
  const [showTransition, setShowTransition] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddAndShow = async () => {
    if (!selectedRank) return;
    setIsAdding(true);
    try {
      await addCart.mutateAsync(selectedRank.name);
      toast.success(`${selectedRank.emoji} ${selectedRank.name} rank added!`);
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setIsAdding(false);
    }
  };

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
    onClose();
  };

  if (showTransition) {
    return <SpringTransitionScreen onDone={handleTransitionDone} />;
  }

  const displayRank = cart
    ? {
        name: cart.rank.name,
        emoji: selectedRank?.emoji ?? "⭐",
        price: Number(cart.rank.price),
        homes: Number(cart.rank.homes),
        kit: cart.rank.kit,
      }
    : selectedRank
      ? {
          name: selectedRank.name,
          emoji: selectedRank.emoji,
          price: selectedRank.price,
          homes: selectedRank.homes,
          kit: selectedRank.kit,
        }
      : null;

  return (
    <>
      {/* Backdrop (no blur) */}
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 cursor-default"
          onClick={onClose}
          aria-label="Close cart panel"
        />
      )}

      {/* Slide panel */}
      <div
        data-ocid="cart.panel"
        className="fixed top-0 right-0 h-full z-50 flex flex-col"
        style={{
          width: "min(420px, 100vw)",
          background: "oklch(0.13 0.05 220)",
          borderLeft: "1px solid oklch(0.75 0.18 200 / 0.25)",
          boxShadow: "-8px 0 48px oklch(0.05 0.02 220 / 0.8)",
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid oklch(0.75 0.18 200 / 0.15)" }}
        >
          <div className="flex items-center gap-2">
            <ShoppingCart
              className="w-5 h-5"
              style={{ color: "oklch(0.75 0.18 200)" }}
            />
            <span
              className="font-display font-bold text-lg"
              style={{ color: "oklch(0.95 0.02 220)" }}
            >
              Your Cart
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="cart.close_button"
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: "oklch(0.55 0.04 220)" }}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!displayRank ? (
            <div className="text-center py-16" data-ocid="cart.empty_state">
              <ShoppingCart
                className="w-12 h-12 mx-auto mb-4"
                style={{ color: "oklch(0.35 0.06 220)" }}
              />
              <p
                className="font-display text-lg font-semibold"
                style={{ color: "oklch(0.95 0.02 220)" }}
              >
                Cart is empty
              </p>
              <p
                className="text-sm mt-1"
                style={{ color: "oklch(0.55 0.04 220)" }}
              >
                Select a rank to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Rank card in cart */}
              <div
                className="rounded-2xl p-5"
                style={{
                  background: "oklch(0.18 0.05 220)",
                  border: "1px solid oklch(0.75 0.18 200 / 0.2)",
                }}
              >
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-5xl">{displayRank.emoji}</span>
                  <div>
                    <p
                      className="font-display font-bold text-xl"
                      style={{ color: "oklch(0.95 0.02 220)" }}
                    >
                      {displayRank.name} Rank
                    </p>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: "oklch(0.75 0.18 200 / 0.15)",
                        color: "oklch(0.75 0.18 200)",
                        border: "1px solid oklch(0.75 0.18 200 / 0.3)",
                      }}
                    >
                      Valid: 2 Months
                    </span>
                  </div>
                </div>
                <div
                  className="space-y-2.5"
                  style={{
                    borderTop: "1px solid oklch(0.25 0.05 220)",
                    paddingTop: "1rem",
                  }}
                >
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "oklch(0.55 0.04 220)" }}>Plan</span>
                    <span
                      className="font-medium"
                      style={{ color: "oklch(0.95 0.02 220)" }}
                    >
                      {displayRank.name}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "oklch(0.55 0.04 220)" }}>
                      Validity
                    </span>
                    <span
                      className="font-medium"
                      style={{ color: "oklch(0.95 0.02 220)" }}
                    >
                      2 Months
                    </span>
                  </div>
                  {displayRank.homes > 0 && (
                    <div className="flex justify-between text-sm">
                      <span style={{ color: "oklch(0.55 0.04 220)" }}>
                        Homes/Vaults
                      </span>
                      <span
                        className="font-medium"
                        style={{ color: "oklch(0.95 0.02 220)" }}
                      >
                        {displayRank.homes}
                      </span>
                    </div>
                  )}
                  <div
                    className="flex justify-between items-center pt-3"
                    style={{ borderTop: "1px solid oklch(0.25 0.05 220)" }}
                  >
                    <span
                      className="font-display font-bold text-lg"
                      style={{ color: "oklch(0.95 0.02 220)" }}
                    >
                      Total
                    </span>
                    <span
                      className="font-display font-extrabold text-2xl"
                      style={{ color: "oklch(0.75 0.18 200)" }}
                    >
                      ₹{displayRank.price}
                    </span>
                  </div>
                </div>
              </div>

              {/* Add to cart button if not yet added */}
              {!cart && selectedRank && (
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleAddAndShow}
                  disabled={isAdding || addCart.isPending}
                  data-ocid="cart.secondary_button"
                >
                  {isAdding ? "Adding…" : "🛒 Add to Cart"}
                </Button>
              )}

              {/* Remove button if cart has item */}
              {cart && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeCart.mutate()}
                  disabled={removeCart.isPending}
                  className="gap-2 w-full"
                  data-ocid="cart.delete_button"
                >
                  <Trash2 className="w-4 h-4" /> Remove from Cart
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Footer with proceed button */}
        <div
          className="px-6 py-5"
          style={{ borderTop: "1px solid oklch(0.75 0.18 200 / 0.15)" }}
        >
          <button
            type="button"
            className="donut-btn w-full"
            onClick={handleProceed}
            disabled={!cart || createTicket.isPending}
            data-ocid="cart.primary_button"
          >
            {createTicket.isPending ? "Creating Ticket…" : "PROCEED TO BUY"}
          </button>
          {!cart && (
            <p
              className="text-center text-xs mt-2"
              style={{ color: "oklch(0.45 0.04 220)" }}
            >
              Add a rank to proceed
            </p>
          )}
        </div>
      </div>
    </>
  );
}
