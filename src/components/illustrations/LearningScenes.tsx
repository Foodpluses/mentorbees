"use client";

import { motion } from "framer-motion";
import {
  portalDotOverlayStyle,
  portalSurfaceStyle,
} from "@/lib/portal-surface";
import { cn } from "@/lib/utils";

/** Soft school-style person (rounded head + body). Skin tones vary for diversity. */
function Person({
  x,
  y,
  scale = 1,
  facing = "right",
  skin = "#e8c4a8",
  hair = "#2a2218",
  shirt = "#162033",
  pants = "#3d4f6a",
  accent,
}: {
  x: number;
  y: number;
  scale?: number;
  facing?: "left" | "right";
  skin?: string;
  hair?: string;
  shirt?: string;
  pants?: string;
  accent?: string;
}) {
  const flip = facing === "left" ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip * scale} ${scale})`}>
      {/* head */}
      <circle cx="0" cy="-38" r="12" fill={skin} />
      {/* hair */}
      <path
        d="M-11 -42c2-10 20-12 22-2c-4-2-8-1-11 1c-2 2-5 3-11 1z"
        fill={hair}
      />
      {/* neck */}
      <rect x="-3" y="-28" width="6" height="6" rx="2" fill={skin} />
      {/* torso */}
      <path
        d="M-14 -22c0-2 4-5 14-5s14 3 14 5v22c0 4-6 7-14 7s-14-3-14-7z"
        fill={shirt}
      />
      {accent ? (
        <rect x="-6" y="-12" width="12" height="4" rx="1" fill={accent} opacity={0.9} />
      ) : null}
      {/* arm front */}
      <path
        d="M12 -16c8 4 12 12 10 18"
        stroke={shirt}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="22" cy="4" r="4" fill={skin} />
      {/* legs */}
      <path
        d="M-6 8c-1 14-2 26-2 32M6 8c1 14 2 26 2 32"
        stroke={pants}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      {/* shoes */}
      <ellipse cx="-8" cy="42" rx="8" ry="3.5" fill="#1a1f2a" />
      <ellipse cx="8" cy="42" rx="8" ry="3.5" fill="#1a1f2a" />
    </g>
  );
}

function SeatedPerson({
  x,
  y,
  scale = 1,
  skin = "#d7a98a",
  hair = "#1c1410",
  shirt = "#c9a227",
  facing = "right",
}: {
  x: number;
  y: number;
  scale?: number;
  skin?: string;
  hair?: string;
  shirt?: string;
  facing?: "left" | "right";
}) {
  const flip = facing === "left" ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip * scale} ${scale})`}>
      <circle cx="0" cy="-30" r="11" fill={skin} />
      <path
        d="M-10 -34c1-9 18-10 20-1c-5-2-9 0-12 2c-2 1-4 2-8 -1z"
        fill={hair}
      />
      <rect x="-3" y="-20" width="6" height="5" rx="2" fill={skin} />
      <path
        d="M-13 -15c0-2 4-5 13-5s13 3 13 5v16c0 3-5 5-13 5s-13-2-13-5z"
        fill={shirt}
      />
      {/* arm on desk */}
      <path
        d="M10 -8c10 2 16 6 18 10"
        stroke={shirt}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="28" cy="4" r="3.5" fill={skin} />
      {/* seated legs */}
      <path
        d="M-8 6c-2 4-4 8-2 12M8 6c8 2 16 2 20 0"
        stroke="#2c3a52"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="28" cy="8" rx="7" ry="3" fill="#1a1f2a" />
    </g>
  );
}

function Hexagon({
  x,
  y,
  size,
  fill,
  opacity = 1,
}: {
  x: number;
  y: number;
  size: number;
  fill: string;
  opacity?: number;
}) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${x + size * Math.cos(a)},${y + size * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill={fill} opacity={opacity} />;
}

/** Mentor + mentee under a hive / learning badge */
export function HiveScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 320 200"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      aria-hidden
    >
      <defs>
        <linearGradient id="hiveSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a2740" />
          <stop offset="100%" stopColor="#2a3d5c" />
        </linearGradient>
        <linearGradient id="hiveHoney" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8c35a" />
          <stop offset="100%" stopColor="#c9a227" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="24" fill="url(#hiveSky)" />
      <circle cx="260" cy="42" r="22" fill="#f7f1df" opacity="0.15" />
      <motion.g
        animate={{ y: [-3, 3, -3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <Hexagon x={248} y={58} size={18} fill="url(#hiveHoney)" opacity={0.9} />
        <Hexagon x={272} y={72} size={14} fill="#f0d78a" opacity={0.85} />
      </motion.g>
      {/* soft floor */}
      <ellipse cx="160" cy="168" rx="120" ry="12" fill="#0c1422" opacity="0.35" />
      <motion.g
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={118}
          y={118}
          scale={0.92}
          facing="right"
          skin="#c48a6a"
          hair="#1a1410"
          shirt="#e8c35a"
          pants="#24344d"
          accent="#162033"
        />
        <Person
          x={198}
          y={122}
          scale={0.86}
          facing="left"
          skin="#e8c4a8"
          hair="#3b2a1a"
          shirt="#ffffff"
          pants="#2c3a52"
          accent="#c9a227"
        />
      </motion.g>
      {/* chat bubble */}
      <motion.g
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: [0, -2, 0] }}
        transition={{ duration: 2.8, repeat: Infinity }}
      >
        <rect x="148" y="48" width="44" height="26" rx="10" fill="#fff" />
        <circle cx="160" cy="61" r="2.5" fill="#162033" />
        <circle cx="170" cy="61" r="2.5" fill="#162033" />
        <circle cx="180" cy="61" r="2.5" fill="#162033" />
      </motion.g>
    </motion.svg>
  );
}

/** Learner at a desk with laptop — school module vibe */
export function DeskScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 320 200"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      aria-hidden
    >
      <rect width="320" height="200" rx="24" fill="#eef2f6" />
      <circle cx="48" cy="40" r="28" fill="#c9a227" opacity="0.18" />
      <circle cx="280" cy="50" r="36" fill="#162033" opacity="0.06" />
      {/* desk */}
      <rect x="48" y="128" width="224" height="14" rx="4" fill="#162033" />
      <rect x="62" y="142" width="12" height="28" rx="2" fill="#24344d" />
      <rect x="246" y="142" width="12" height="28" rx="2" fill="#24344d" />
      {/* laptop */}
      <rect x="168" y="98" width="78" height="48" rx="4" fill="#2a3548" />
      <rect x="174" y="104" width="66" height="36" rx="2" fill="#8ec5ff" opacity="0.55" />
      <rect x="164" y="146" width="90" height="6" rx="2" fill="#1a2233" />
      {/* notebook */}
      <rect x="78" y="112" width="58" height="40" rx="3" fill="#fff" stroke="#d5dbe3" />
      <rect x="86" y="122" width="40" height="3" rx="1" fill="#c9a227" />
      <rect x="86" y="130" width="32" height="2" rx="1" fill="#d5dbe3" />
      <rect x="86" y="136" width="36" height="2" rx="1" fill="#d5dbe3" />
      <motion.g
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <SeatedPerson
          x={128}
          y={108}
          scale={0.95}
          skin="#e0b896"
          hair="#2a1c14"
          shirt="#c9a227"
          facing="right"
        />
      </motion.g>
      {/* standing mentor pointing */}
      <motion.g
        animate={{ x: [0, 2, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={248}
          y={96}
          scale={0.72}
          facing="left"
          skin="#b87958"
          hair="#0f0c0a"
          shirt="#162033"
          pants="#3d4f6a"
          accent="#e8c35a"
        />
      </motion.g>
    </motion.svg>
  );
}

/** Person scheduling with calendar */
export function CalendarScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 320 200"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      aria-hidden
    >
      <rect width="320" height="200" rx="24" fill="#f7f1df" />
      <rect x="42" y="36" width="140" height="118" rx="12" fill="#fff" stroke="#e5d9b2" />
      <rect x="42" y="36" width="140" height="26" rx="12" fill="#162033" />
      <rect x="42" y="48" width="140" height="14" fill="#162033" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={56 + col * 28}
            y={74 + row * 18}
            width="18"
            height="12"
            rx="2"
            fill={row === 1 && col === 2 ? "#c9a227" : "#eef2f6"}
          />
        )),
      )}
      <motion.circle
        cx="162"
        cy="52"
        r="5"
        fill="#e8c35a"
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      />
      <ellipse cx="230" cy="168" rx="55" ry="10" fill="#c9a227" opacity="0.2" />
      <motion.g
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={230}
          y={118}
          scale={0.9}
          facing="left"
          skin="#f0d0b0"
          hair="#4a3424"
          shirt="#162033"
          pants="#5a6d88"
          accent="#c9a227"
        />
      </motion.g>
      {/* checklist card in hand area */}
      <rect x="188" y="88" width="36" height="28" rx="4" fill="#fff" stroke="#d5dbe3" />
      <rect x="194" y="96" width="20" height="3" rx="1" fill="#c9a227" />
      <rect x="194" y="104" width="14" height="2" rx="1" fill="#d5dbe3" />
    </motion.svg>
  );
}

/** Two people celebrating growth / earnings */
export function GrowthScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 320 200"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.55 }}
      aria-hidden
    >
      <rect width="320" height="200" rx="24" fill="#e8eef5" />
      <path d="M36 150 H210" stroke="#c5d0de" strokeWidth="2" />
      <motion.path
        d="M48 140 C80 132, 95 100, 120 104 S160 136, 188 78"
        fill="none"
        stroke="#162033"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      />
      <circle cx="188" cy="78" r="7" fill="#c9a227" />
      <rect x="58" y="122" width="22" height="28" rx="3" fill="#9eb0c8" opacity="0.7" />
      <rect x="90" y="108" width="22" height="42" rx="3" fill="#6f849f" opacity="0.75" />
      <rect x="122" y="116" width="22" height="34" rx="3" fill="#162033" opacity="0.85" />
      <ellipse cx="250" cy="168" rx="50" ry="10" fill="#162033" opacity="0.08" />
      <motion.g
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={238}
          y={118}
          scale={0.88}
          facing="left"
          skin="#c48a6a"
          hair="#1a1410"
          shirt="#c9a227"
          pants="#24344d"
        />
      </motion.g>
      {/* raised-arm celebration spark */}
      <motion.g
        animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ transformOrigin: "268px 70px" }}
      >
        <circle cx="268" cy="70" r="4" fill="#e8c35a" />
        <circle cx="280" cy="62" r="2.5" fill="#162033" />
        <circle cx="258" cy="58" r="2" fill="#c9a227" />
      </motion.g>
    </motion.svg>
  );
}

/** Reader with books — learning library */
export function BooksScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 320 200"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      aria-hidden
    >
      <rect width="320" height="200" rx="24" fill="#f4f6f8" />
      <circle cx="60" cy="48" r="30" fill="#c9a227" opacity="0.12" />
      {/* shelf */}
      <rect x="36" y="148" width="248" height="10" rx="3" fill="#162033" />
      <motion.g
        animate={{ rotate: [0, -1.5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "90px 148px" }}
      >
        <rect x="48" y="88" width="22" height="60" rx="2" fill="#162033" />
        <rect x="74" y="100" width="20" height="48" rx="2" fill="#c9a227" />
        <rect x="98" y="92" width="24" height="56" rx="2" fill="#3d5a80" />
        <rect x="126" y="108" width="18" height="40" rx="2" fill="#8b3a3a" />
      </motion.g>
      {/* open book on floor/shelf front */}
      <path
        d="M150 148c18-18 36-18 54 0v4c-18-12-36-12-54 0z"
        fill="#fff"
        stroke="#d5dbe3"
      />
      <path d="M177 134v18" stroke="#c9a227" strokeWidth="2" />
      <ellipse cx="230" cy="168" rx="48" ry="9" fill="#162033" opacity="0.08" />
      <motion.g
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={230}
          y={116}
          scale={0.9}
          facing="left"
          skin="#d7a98a"
          hair="#2a1c14"
          shirt="#ffffff"
          pants="#2c3a52"
          accent="#c9a227"
        />
      </motion.g>
      {/* floating knowledge dots */}
      <motion.circle
        cx="200"
        cy="56"
        r="5"
        fill="#e8c35a"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      <circle cx="214" cy="48" r="3" fill="#162033" opacity="0.5" />
    </motion.svg>
  );
}

export function DashboardHeroBand({
  title,
  subtitle,
  scene = "hive",
  children,
}: {
  title: string;
  subtitle: string;
  scene?: "hive" | "desk" | "calendar" | "growth" | "books";
  children?: React.ReactNode;
}) {
  const Scene =
    scene === "desk"
      ? DeskScene
      : scene === "calendar"
        ? CalendarScene
        : scene === "growth"
          ? GrowthScene
          : scene === "books"
            ? BooksScene
            : HiveScene;

  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-white/10 shadow-[0_16px_40px_rgba(12,20,34,0.18)]"
      style={portalSurfaceStyle}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={portalDotOverlayStyle}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(232,195,90,0.55), transparent)",
        }}
      />
      <div className="relative grid md:grid-cols-[1.15fr_0.85fr]">
        <div className="px-6 py-8 sm:px-8 sm:py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-honey">
            Mentorbees desk
          </p>
          <h1 className="mt-3 font-display text-3xl tracking-[-0.02em] text-white md:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
            {subtitle}
          </p>
          {children ? <div className="mt-6 flex flex-wrap gap-3">{children}</div> : null}
        </div>
        <div className="border-t border-white/10 bg-black/15 p-4 md:border-l md:border-t-0 md:p-5">
          <Scene className="max-h-[200px]" />
        </div>
      </div>
    </section>
  );
}
