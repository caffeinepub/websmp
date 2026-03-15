import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useSaveUserProfile } from "../hooks/useQueries";

interface Props {
  open: boolean;
  onComplete: () => void;
}

export default function ProfileSetupModal({ open, onComplete }: Props) {
  const [name, setName] = useState("");
  const save = useSaveUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await save.mutateAsync({ name: name.trim() });
    onComplete();
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-sm" data-ocid="profile.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            🌸 Welcome to WebSmp!
          </DialogTitle>
          <DialogDescription>
            Set up your player profile to get started.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="player-name">Your Name</Label>
            <Input
              id="player-name"
              data-ocid="profile.input"
              placeholder="Enter your name…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={!name.trim() || save.isPending}
            data-ocid="profile.submit_button"
          >
            {save.isPending ? "Saving…" : "Let's Go! 🌿"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
