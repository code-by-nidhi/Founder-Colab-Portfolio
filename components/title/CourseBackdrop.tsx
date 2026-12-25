// An animated, themed backdrop for a series: its title page, episode reader and cards.
// The ventures' scenes are in VentureScenes.tsx; the courses' are here. Each course gets a pattern that matches its subject; all strokes and fills use the course colours
// (--c1, --c2), and all motion is plain CSS, switched off for visitors who prefer reduced motion.
import type { CourseTheme } from "@/lib/brands";
import { Campus, Classroom, Code, Globe, Journey, Neural, Studio, Workflow } from "./VentureScenes";

type Props = { theme: CourseTheme; variant?: "hero" | "player" | "tile" };

// Deterministic pseudo-random numbers, so server and client render the same positions.
// Rounded because Math.sin differs in its last digits between Node and browsers.
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const delay = (s: number) => ({ animationDelay: `${Number(s.toFixed(3))}s` }) as React.CSSProperties;

// NextGen Entrepreneur: a constellation of ideas, connecting and lighting up.
function Spark() {
  const pts = range(22).map((i) => ({ x: 720 + rand(i + 1) * 840, y: 90 + rand(i + 51) * 700 }));
  const links = pts.flatMap((p, i) => {
    const q = pts[(i * 7 + 3) % pts.length];
    return i % 2 === 0 ? [{ p, q, i }] : [];
  });
  return (
    <>
      <circle className="cb-glow" cx="1150" cy="420" r="260" />
      {links.map(({ p, q, i }) => (
        <line key={i} className="cb-line cb-draw" x1={p.x} y1={p.y} x2={q.x} y2={q.y} style={delay(i * 0.35)} />
      ))}
      {pts.map((p, i) => (
        <circle key={i} className="cb-dot cb-twinkle" cx={p.x} cy={p.y} r={3 + rand(i + 99) * 5} style={delay(rand(i + 7) * 4)} />
      ))}
    </>
  );
}

// Founder 30: a 30-day calendar whose days are ticked off one by one.
function Calendar() {
  const cols = 6;
  const size = 104;
  const gap = 16;
  const x0 = 820;
  const y0 = 150;
  return (
    <>
      {range(30).map((d) => {
        const x = x0 + (d % cols) * (size + gap);
        const y = y0 + Math.floor(d / cols) * (size + gap);
        return (
          <g key={d}>
            <rect className="cb-cell" x={x} y={y} width={size} height={size} rx="12" />
            <rect className="cb-cell-on" x={x} y={y} width={size} height={size} rx="12" style={delay(d * 0.5)} />
            <text className="cb-num" x={x + 14} y={y + 32}>
              {d + 1}
            </text>
          </g>
        );
      })}
    </>
  );
}

// The Entrepreneur's Playbook: a growth chart drawing itself over a ledger grid.
function Chart() {
  const bars = range(10).map((i) => 120 + i * 48 + rand(i + 3) * 90);
  const line = bars.map((h, i) => `${i === 0 ? "M" : "L"}${780 + i * 80 + 30},${820 - h - 40}`).join(" ");
  return (
    <>
      {range(9).map((i) => (
        <line key={`h${i}`} className="cb-grid" x1="700" x2="1600" y1={140 + i * 85} y2={140 + i * 85} />
      ))}
      {bars.map((h, i) => (
        <rect key={i} className="cb-bar" x={780 + i * 80} y={820 - h} width="60" height={h} rx="6" style={delay(i * 0.25)} />
      ))}
      <path className="cb-trend cb-draw" d={line} />
      <circle className="cb-dot cb-pulse" cx={780 + 9 * 80 + 30} cy={820 - bars[9] - 40} r="10" />
    </>
  );
}

// The AI Startup Playbook: circuit traces with pulses of data running along them.
function Circuit() {
  const traces = [
    "M700,180 H980 V320 H1240 V160 H1600",
    "M760,460 H900 V380 H1180 V520 H1600",
    "M700,700 H1020 V600 H1300 V760 H1600",
    "M1080,0 V240 H1380 V420 H1520 V900",
    "M880,900 V640 H1120 V440",
    "M1260,0 V120 H1460 V300",
  ];
  const nodes = [
    [980, 320], [1240, 160], [900, 380], [1180, 520], [1020, 600], [1300, 760],
    [1380, 240], [1520, 420], [1120, 640], [1120, 440], [1460, 120],
  ];
  return (
    <>
      <circle className="cb-glow" cx="1180" cy="440" r="240" />
      {traces.map((d, i) => (
        <g key={i}>
          <path className="cb-line" d={d} />
          <path className="cb-flow" d={d} style={delay(i * 0.7)} />
        </g>
      ))}
      {nodes.map(([x, y], i) => (
        <circle key={i} className="cb-node cb-twinkle" cx={x} cy={y} r="9" style={delay(i * 0.4)} />
      ))}
      <rect className="cb-chip" x="1130" y="390" width="100" height="100" rx="14" />
      <text className="cb-chip-text" x="1180" y="452" textAnchor="middle">
        AI
      </text>
    </>
  );
}

// Pitch to Win: stage spotlights sweeping over a stage, with dust drifting in the beams.
function Spotlight() {
  return (
    <>
      <defs>
        <linearGradient id="cb-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--c1)", stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: "var(--c1)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {[900, 1180, 1460].map((x, i) => (
        <polygon
          key={x}
          className="cb-beam"
          points={`${x - 18},-20 ${x + 18},-20 ${x + 260},900 ${x - 260},900`}
          style={{ ...delay(i * -2.5), transformOrigin: `${x}px 0px` }}
        />
      ))}
      <ellipse className="cb-stage" cx="1180" cy="860" rx="520" ry="70" />
      {range(28).map((i) => (
        <circle
          key={i}
          className="cb-dust"
          cx={760 + rand(i + 11) * 840}
          cy={150 + rand(i + 31) * 650}
          r={1.5 + rand(i + 61) * 3}
          style={delay(rand(i + 5) * -12)}
        />
      ))}
    </>
  );
}

// Startup Launchpad: a rocket climbing through a moving star field, leaving a trail.
function Rocket() {
  return (
    <>
      <g className="cb-stars">
        {range(60).map((i) => (
          <circle key={i} className="cb-star" cx={700 + rand(i + 2) * 900} cy={rand(i + 77) * 1800 - 900} r={1 + rand(i + 9) * 2.4} />
        ))}
      </g>
      <path className="cb-trail" d="M760,900 C980,820 1080,640 1180,470 S1320,240 1360,180" />
      <path className="cb-trail-core cb-draw" d="M760,900 C980,820 1080,640 1180,470 S1320,240 1360,180" />
      <g className="cb-rocket" transform="translate(1360 180) rotate(35)">
        <path className="cb-rocket-body" d="M0,-70 C26,-40 28,10 20,40 H-20 C-28,10 -26,-40 0,-70 Z" />
        <circle className="cb-rocket-window" cx="0" cy="-18" r="11" />
        <path className="cb-rocket-fin" d="M-20,20 L-42,52 L-20,44 Z M20,20 L42,52 L20,44 Z" />
        <path className="cb-flame" d="M-12,44 Q0,96 12,44 Z" />
      </g>
    </>
  );
}

// From Skill to Startup: steps that light up from "Skill" to "Business".
function Stairs() {
  const steps = ["Skill", "Service", "Portfolio", "Clients", "Systems", "Business"];
  const w = 140;
  const rise = 100;
  return (
    <>
      <circle className="cb-glow" cx="1400" cy="260" r="240" />
      {steps.map((label, i) => {
        const x = 760 + i * w;
        const h = 120 + i * rise;
        return (
          <g key={label}>
            <rect className="cb-step" x={x} y={880 - h} width={w - 14} height={h} rx="10" />
            <rect className="cb-step-on" x={x} y={880 - h} width={w - 14} height={h} rx="10" style={delay(i * 0.6)} />
            <text className="cb-step-text" x={x + (w - 14) / 2} y={880 - h + 40} textAnchor="middle">
              {label}
            </text>
          </g>
        );
      })}
      <path className="cb-trend cb-draw" d="M780,700 L1600,140" />
      <path className="cb-arrow" d="M1540,140 L1600,140 L1580,196" />
    </>
  );
}

const SCENES: Record<CourseTheme, () => React.ReactElement> = {
  spark: Spark,
  calendar: Calendar,
  chart: Chart,
  circuit: Circuit,
  spotlight: Spotlight,
  rocket: Rocket,
  stairs: Stairs,
  journey: Journey,
  classroom: Classroom,
  neural: Neural,
  workflow: Workflow,
  code: Code,
  globe: Globe,
  studio: Studio,
  campus: Campus,
};

export default function CourseBackdrop({ theme, variant = "hero" }: Props) {
  const Scene = SCENES[theme];
  return (
    <div className={`cb cb--${theme} cb--${variant}`} aria-hidden>
      {/* The scenes are drawn on the right of the frame; a card shows just that part, centred. */}
      <svg
        viewBox={variant === "tile" ? "680 40 920 820" : "0 0 1600 900"}
        preserveAspectRatio={variant === "tile" ? "xMidYMid slice" : "xMaxYMid slice"}
      >
        <Scene />
      </svg>
    </div>
  );
}
