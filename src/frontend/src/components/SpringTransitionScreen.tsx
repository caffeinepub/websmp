import { useEffect, useState } from "react";
import FallingPetals from "./FallingPetals";

interface Props {
  onDone: () => void;
}

export default function SpringTransitionScreen({ onDone }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 60);
    const timer = setTimeout(() => {
      onDone();
    }, 3200);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.07 0.03 240) 0%, oklch(0.14 0.06 185) 100%)",
      }}
    >
      <FallingPetals count={30} />
      <div className="text-center space-y-6 px-8 max-w-md relative z-10">
        <div
          className="text-7xl"
          style={{ animation: "neonPulse 1.5s ease-in-out infinite" }}
        >
          🌸
        </div>
        <h2
          className="font-display text-3xl font-bold"
          style={{ color: "oklch(0.95 0.02 220)" }}
        >
          Redirecting You To Official Discord Purchase System…
        </h2>
        <p style={{ color: "oklch(0.55 0.04 220)" }} className="text-lg">
          Your purchase ticket has been created! You'll be redirected to our
          Discord to complete your order.
        </p>
        <div
          className="w-full rounded-full h-3 overflow-hidden"
          style={{ background: "oklch(0.20 0.05 220)" }}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, oklch(0.75 0.18 200), oklch(0.65 0.16 145))",
              boxShadow: "0 0 12px oklch(0.75 0.18 200 / 0.6)",
            }}
          />
        </div>
        <p className="text-sm" style={{ color: "oklch(0.45 0.04 220)" }}>
          🌿 Opening Discord…
        </p>
      </div>
    </div>
  );
}
