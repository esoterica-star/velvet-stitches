/**
 * ─────────────────────────────────────────────────────────────
 *  SKETCH SIGILS — hand-drawn cybersigilism, traced from the
 *  owner's sketchbook: scratchy crescents, spiky roses, four-
 *  point stars, thorned stems and swirl flourishes.
 *
 *  Decorative only (aria-hidden). All line-work uses
 *  currentColor, so tint via text-* classes. Deterministic
 *  (seeded) generation — safe for SSR, no hydration drift.
 * ─────────────────────────────────────────────────────────────
 */

/* Seeded PRNG so the "random" spikes render identically on
   server and client. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** A spiky rose: uneven sharp petals radiating from a center. */
function makeBurst(seed: number) {
  const rnd = mulberry32(seed);
  const n = 12;
  const outer: [number, number][] = [];
  const inner: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.22;
    const ro = 40 + rnd() * 14;
    const ri = 13 + rnd() * 6;
    outer.push([Math.cos(a) * ro, Math.sin(a) * ro]);
    const ai = a + Math.PI / n;
    inner.push([Math.cos(ai) * ri, Math.sin(ai) * ri]);
  }
  let d = `M ${r2(outer[0][0])} ${r2(outer[0][1])}`;
  for (let i = 1; i < n; i++) {
    d += ` L ${r2(inner[i - 1][0])} ${r2(inner[i - 1][1])} L ${r2(outer[i][0])} ${r2(outer[i][1])}`;
  }
  d += ` L ${r2(inner[n - 1][0])} ${r2(inner[n - 1][1])} Z`;
  const veins: string[] = [];
  for (let i = 0; i < n; i += 3) {
    veins.push(`M 0 0 L ${r2(outer[i][0] * 0.92)} ${r2(outer[i][1] * 0.92)}`);
  }
  return { d, veins };
}

/* ── Group primitives (composable inside bigger SVGs) ─────── */

function SparkleG({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path
        d="M 0 -15 C 1.2 -6 2.4 -3.4 9.5 -1.8 C 2.6 -1.3 1.2 -0.2 0 15 C -1.2 -0.2 -2.6 -1.3 -9.5 -1.8 C -2.4 -3.4 -1.2 -6 0 -15 Z"
        fill="currentColor"
        stroke="none"
      />
    </g>
  );
}

function MoonG({ transform }: { transform?: string }) {
  return (
    <g transform={transform} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none">
      {/* crescent */}
      <path d="M 88 12 C 28 30 8 92 52 138 C 64 100 72 52 88 12" />
      {/* second sketchy pass */}
      <path
        d="M 88 12 C 28 30 8 92 52 138 C 64 100 72 52 88 12"
        transform="translate(2.5 -2) rotate(3 60 75)"
        opacity="0.45"
      />
      {/* hatching across the body */}
      <path
        d="M 48 36 L 68 44 M 34 62 L 62 72 M 32 95 L 56 104 M 38 118 L 52 124"
        opacity="0.7"
        strokeWidth="1.2"
      />
      {/* companion sparkle + dot */}
      <path
        d="M 0 -15 C 1.2 -6 2.4 -3.4 9.5 -1.8 C 2.6 -1.3 1.2 -0.2 0 15 C -1.2 -0.2 -2.6 -1.3 -9.5 -1.8 C -2.4 -3.4 -1.2 -6 0 -15 Z"
        transform="translate(100 10) scale(0.45)"
        fill="currentColor"
        stroke="none"
      />
      <circle cx="18" cy="70" r="1.6" fill="currentColor" stroke="none" opacity="0.8" />
    </g>
  );
}

function BurstG({ seed, transform }: { seed: number; transform?: string }) {
  const { d, veins } = makeBurst(seed);
  return (
    <g transform={transform} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} strokeWidth="1.3" />
      <path d={d} transform="rotate(14) scale(0.74)" strokeWidth="1.7" opacity="0.55" />
      <path d={d} transform="rotate(-11) scale(0.48)" strokeWidth="2.4" opacity="0.45" />
      {veins.map((v, i) => (
        <path key={i} d={v} strokeWidth="1" opacity="0.4" />
      ))}
      {/* stray scratches around the bloom */}
      <path
        d="M -52 -10 C -44 -18 -36 -20 -28 -16 M 34 46 C 42 52 50 52 56 46 M -20 50 C -12 56 -2 58 6 54"
        strokeWidth="1"
        opacity="0.35"
      />
    </g>
  );
}

function StemG({ transform }: { transform?: string }) {
  return (
    <g transform={transform} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* thorned spine */}
      <path d="M 76 432 C 42 340 96 258 62 170 C 40 112 74 58 58 34" />
      <path
        d="M 76 432 C 42 340 96 258 62 170 C 40 112 74 58 58 34"
        transform="translate(3 2) rotate(1.6 70 220)"
        opacity="0.4"
      />
      {/* curled tip */}
      <path d="M 58 34 C 52 18 60 6 74 8 C 64 12 58 22 60 32" />
      {/* thorn chevrons */}
      <path
        d="M 66 390 L 42 378 M 66 390 L 48 404 M 60 345 L 36 334 M 60 345 L 38 358 M 72 282 L 96 270 M 72 282 L 94 296 M 73 222 L 98 210 M 73 222 L 96 236 M 58 150 L 34 140 M 58 150 L 36 162 M 60 100 L 84 90 M 60 100 L 82 112"
        strokeWidth="1.2"
      />
      {/* leaves */}
      <path d="M 71 296 C 90 288 108 290 120 300 C 106 310 86 308 71 296 Z" strokeWidth="1.1" />
      <path d="M 71 296 C 88 300 104 302 120 300" strokeWidth="0.9" opacity="0.6" />
      <path d="M 58 152 C 40 142 22 142 10 150 C 24 160 44 160 58 152 Z" strokeWidth="1.1" />
      <path d="M 58 152 C 40 154 24 154 10 150" strokeWidth="0.9" opacity="0.6" />
      {/* drifting stars */}
      <SparkleG transform="translate(28 240) scale(0.45) rotate(12)" />
      <SparkleG transform="translate(110 140) scale(0.5) rotate(-15)" />
      <SparkleG transform="translate(34 66) scale(0.38) rotate(8)" />
    </g>
  );
}

function FlourishG({ transform }: { transform?: string }) {
  return (
    <g transform={transform} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* swirl */}
      <path d="M 172 26 C 120 4 58 10 36 44 C 20 70 36 94 62 90 C 82 87 88 66 74 58 C 64 52 54 60 58 70" />
      <path
        d="M 172 26 C 120 4 58 10 36 44 C 20 70 36 94 62 90 C 82 87 88 66 74 58 C 64 52 54 60 58 70"
        transform="translate(2 2.5) rotate(1.5 90 55)"
        opacity="0.4"
      />
      {/* thorn ticks off the back */}
      <path d="M 150 20 L 159 6 M 118 10 L 124 0 M 86 14 L 94 2 M 56 26 L 64 14" strokeWidth="1.1" />
      <SparkleG transform="translate(166 14) scale(0.4) rotate(-12)" />
    </g>
  );
}

/* ── Standalone ornaments ─────────────────────────────────── */

export function SketchSparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-16 -16 32 32" fill="none" aria-hidden className={className}>
      <SparkleG />
    </svg>
  );
}

export function SketchMoon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 150" fill="none" aria-hidden className={className}>
      <MoonG />
    </svg>
  );
}

export function SketchBurst({ seed = 1, className = "" }: { seed?: number; className?: string }) {
  return (
    <svg viewBox="-60 -60 120 120" fill="none" aria-hidden className={className}>
      <BurstG seed={seed} />
    </svg>
  );
}

export function SketchStem({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 440" fill="none" aria-hidden className={className}>
      <StemG />
    </svg>
  );
}

export function SketchFlourish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 110" fill="none" aria-hidden className={className}>
      <FlourishG />
    </svg>
  );
}

/* ── Ready-made backdrops ─────────────────────────────────── */

/** Stable variant picker so each product gets its own arrangement. */
export function variantForSlug(slug: string): number {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h) % 4;
}

/**
 * Watermark layer for 3:4 product tiles. `slice` keeps it
 * covering the box at any aspect ratio. Tint + opacity via
 * className, e.g. "absolute inset-0 h-full w-full text-white opacity-[0.14]".
 */
export function SigilWatermark({
  variant = 0,
  className = "",
}: {
  variant?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
      className={className}
    >
      {variant % 4 === 0 && (
        <>
          <MoonG transform="translate(192 6) scale(0.8) rotate(-6)" />
          <BurstG seed={3} transform="translate(56 316) scale(0.85)" />
          <SparkleG transform="translate(26 150) scale(1.05) rotate(18)" />
          <SparkleG transform="translate(150 212) scale(0.6) rotate(-12)" />
          <FlourishG transform="translate(112 336) scale(0.85)" />
        </>
      )}
      {variant % 4 === 1 && (
        <>
          <BurstG seed={7} transform="translate(234 64) scale(0.95)" />
          <MoonG transform="translate(10 244) scale(0.85) translate(120 0) scale(-1 1)" />
          <SparkleG transform="translate(272 292) scale(0.85) rotate(-10)" />
          <SparkleG transform="translate(42 116) scale(0.6) rotate(14)" />
          <FlourishG transform="translate(186 8) scale(-0.75 0.75)" />
        </>
      )}
      {variant % 4 === 2 && (
        <>
          <StemG transform="translate(-4 -16) scale(1.02)" />
          <BurstG seed={11} transform="translate(226 102) scale(0.8)" />
          <MoonG transform="translate(178 296) scale(0.66) rotate(8)" />
          <SparkleG transform="translate(200 36) scale(0.75) rotate(15)" />
          <SparkleG transform="translate(56 200) scale(0.5)" />
          <SparkleG transform="translate(258 336) scale(0.6) rotate(-20)" />
        </>
      )}
      {variant % 4 === 3 && (
        <>
          <FlourishG transform="translate(98 22) scale(0.9)" />
          <BurstG seed={5} transform="translate(64 314) scale(0.8)" />
          <MoonG transform="translate(198 238) scale(0.72) rotate(-8)" />
          <SparkleG transform="translate(34 84) scale(0.6) rotate(-10)" />
          <SparkleG transform="translate(268 172) scale(0.75)" />
          <SparkleG transform="translate(148 272) scale(0.45) rotate(24)" />
        </>
      )}
    </svg>
  );
}

/** Wide backdrop for the big collection tiles on the home page. */
export function SigilTileArt({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
      className={className}
    >
      <MoonG transform="translate(8 10) scale(0.75)" />
      <StemG transform="translate(292 -30) scale(0.78)" />
      <BurstG seed={9} transform="translate(176 218) scale(0.7)" />
      <FlourishG transform="translate(128 6) scale(0.72)" />
      <SparkleG transform="translate(180 130) scale(0.65) rotate(-12)" />
      <SparkleG transform="translate(300 60) scale(0.55) rotate(10)" />
      <SparkleG transform="translate(52 220) scale(0.5) rotate(-18)" />
    </svg>
  );
}
