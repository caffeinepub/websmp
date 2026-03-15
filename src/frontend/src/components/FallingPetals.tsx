import { useMemo } from "react";

const PETAL_SHAPES = ["🌸", "🌺", "🌼", "🌷", "🍀", "🌸", "🌺", "🌼"];

interface PetalConfig {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  shape: string;
  swayDuration: number;
}

export default function FallingPetals({ count = 24 }: { count?: number }) {
  const petals = useMemo<PetalConfig[]>(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: (i * 4.17) % 100,
      size: 12 + (i % 5) * 4,
      delay: (i * 0.6) % 12,
      duration: 8 + (i % 6) * 1.5,
      shape: PETAL_SHAPES[i % PETAL_SHAPES.length],
      swayDuration: 3 + (i % 4),
    }));
  }, [count]);

  return (
    <div className="pointer-events-none" aria-hidden="true">
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal select-none"
          style={{
            left: `${p.left}%`,
            fontSize: `${p.size}px`,
            animationDuration: `${p.duration}s, ${p.swayDuration}s`,
            animationDelay: `${p.delay}s, ${p.delay * 0.5}s`,
            opacity: 0,
          }}
        >
          {p.shape}
        </span>
      ))}
    </div>
  );
}
