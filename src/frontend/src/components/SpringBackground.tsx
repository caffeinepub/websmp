export default function SpringBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Deep space gradient sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.07 0.03 240) 0%, oklch(0.10 0.05 210) 35%, oklch(0.14 0.06 185) 65%, oklch(0.18 0.07 165) 100%)",
        }}
      />

      {/* Stars/particles */}
      {Array.from({ length: 28 }, (_, i) => i).map((i) => (
        <div
          key={`star-${i}`}
          className="absolute rounded-full"
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            top: `${(i * 23 + 3) % 55}%`,
            width: i % 4 === 0 ? 3 : 2,
            height: i % 4 === 0 ? 3 : 2,
            background:
              i % 5 === 0
                ? "oklch(0.75 0.18 200)"
                : i % 3 === 0
                  ? "oklch(0.65 0.16 145)"
                  : "oklch(0.90 0.02 220)",
            opacity: 0.5 + (i % 3) * 0.2,
            animation: `floatParticle ${4 + (i % 5)}s ease-in-out ${(i * 0.7) % 4}s infinite`,
          }}
        />
      ))}

      {/* Glowing orb (moon/sun) */}
      <div
        className="absolute"
        style={{
          top: "7%",
          right: "14%",
          width: 110,
          height: 110,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, oklch(0.92 0.10 75) 20%, oklch(0.82 0.18 75 / 0.5) 60%, transparent 100%)",
          boxShadow:
            "0 0 60px 20px oklch(0.82 0.18 75 / 0.35), 0 0 120px 40px oklch(0.82 0.18 75 / 0.15)",
        }}
      />

      {/* Aurora strip near horizon */}
      <div
        className="absolute left-0 right-0"
        style={{
          bottom: "28%",
          height: 80,
          background:
            "linear-gradient(90deg, transparent 0%, oklch(0.75 0.18 200 / 0.08) 20%, oklch(0.65 0.16 145 / 0.12) 50%, oklch(0.70 0.15 285 / 0.08) 80%, transparent 100%)",
          filter: "blur(12px)",
          animation: "auroraShift 6s ease-in-out infinite",
        }}
      />

      {/* Mountain silhouettes — back (farthest) */}
      <svg
        role="img"
        aria-label="Dark gaming mountains background"
        className="absolute bottom-0 left-0 w-full"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Dark gaming mountains background</title>
        {/* Far mountains */}
        <path
          d="M0,240 C80,160 160,200 240,170 C320,140 400,180 500,155 C600,130 680,175 760,150 C840,125 920,165 1020,140 C1120,115 1280,170 1440,145 L1440,320 L0,320 Z"
          fill="oklch(0.13 0.05 210)"
        />
        {/* Mid mountains */}
        <path
          d="M0,265 C100,195 200,235 320,205 C440,175 520,220 650,195 C780,170 860,210 980,185 C1100,160 1240,205 1440,180 L1440,320 L0,320 Z"
          fill="oklch(0.16 0.06 200)"
        />
        {/* Foreground hills */}
        <path
          d="M0,285 C120,240 240,268 380,248 C520,228 620,260 780,242 C940,224 1060,255 1200,238 C1320,224 1400,250 1440,240 L1440,320 L0,320 Z"
          fill="oklch(0.12 0.05 190)"
        />
        {/* Ground base */}
        <path
          d="M0,305 L1440,305 L1440,320 L0,320 Z"
          fill="oklch(0.10 0.04 185)"
        />
        {/* Neon horizon glow */}
        <path
          d="M0,300 C300,295 600,292 900,295 C1200,298 1380,294 1440,296 L1440,308 L0,308 Z"
          fill="oklch(0.65 0.16 145 / 0.25)"
        />
      </svg>

      {/* Bottom ground glow */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: 60,
          background:
            "linear-gradient(0deg, oklch(0.65 0.16 145 / 0.12) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}
