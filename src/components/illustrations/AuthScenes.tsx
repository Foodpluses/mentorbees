"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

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
      <circle cx="0" cy="-38" r="12" fill={skin} />
      <path
        d="M-11 -42c2-10 20-12 22-2c-4-2-8-1-11 1c-2 2-5 3-11 1z"
        fill={hair}
      />
      <rect x="-3" y="-28" width="6" height="6" rx="2" fill={skin} />
      <path
        d="M-14 -22c0-2 4-5 14-5s14 3 14 5v22c0 4-6 7-14 7s-14-3-14-7z"
        fill={shirt}
      />
      {accent ? (
        <rect x="-6" y="-12" width="12" height="4" rx="1" fill={accent} opacity={0.9} />
      ) : null}
      <path
        d="M12 -16c8 4 12 12 10 18"
        stroke={shirt}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="22" cy="4" r="4" fill={skin} />
      <path
        d="M-6 8c-1 14-2 26-2 32M6 8c1 14 2 26 2 32"
        stroke={pants}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="-8" cy="42" rx="8" ry="3.5" fill="#1a1f2a" />
      <ellipse cx="8" cy="42" rx="8" ry="3.5" fill="#1a1f2a" />
    </g>
  );
}

/** Compact welcome illustration for sign-in */
export function SignInScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 280 140"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      aria-hidden
    >
      <defs>
        <linearGradient id="authSignSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eef2f6" />
          <stop offset="100%" stopColor="#e4ebf3" />
        </linearGradient>
      </defs>
      <rect width="280" height="140" rx="20" fill="url(#authSignSky)" />
      <circle cx="236" cy="28" r="22" fill="#c9a227" opacity="0.16" />
      <circle cx="36" cy="112" r="28" fill="#162033" opacity="0.05" />
      {/* doorway / portal */}
      <rect x="178" y="34" width="58" height="78" rx="12" fill="#162033" />
      <rect x="186" y="42" width="42" height="62" rx="8" fill="#2a3d5c" />
      <motion.circle
        cx="218"
        cy="74"
        r="4"
        fill="#e8c35a"
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      <ellipse cx="110" cy="118" rx="78" ry="8" fill="#0c1422" opacity="0.12" />
      <motion.g
        animate={{ x: [0, 3, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={108}
          y={78}
          scale={0.78}
          facing="right"
          skin="#d7a98a"
          hair="#1c1410"
          shirt="#c9a227"
          pants="#24344d"
          accent="#162033"
        />
      </motion.g>
    </motion.svg>
  );
}

/** Envelope + code for OTP verification */
export function OtpMailScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 280 140"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      aria-hidden
    >
      <rect width="280" height="140" rx="20" fill="#eef2f6" />
      <circle cx="42" cy="30" r="20" fill="#162033" opacity="0.06" />
      <circle cx="248" cy="108" r="26" fill="#c9a227" opacity="0.14" />
      <motion.g
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* envelope */}
        <rect x="78" y="48" width="124" height="78" rx="12" fill="#ffffff" stroke="#d5dbe3" />
        <path
          d="M78 60l62 38 62-38"
          fill="none"
          stroke="#c9a227"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="98" y="78" width="84" height="28" rx="8" fill="#162033" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.circle
            key={i}
            cx={112 + i * 12}
            cy={92}
            r="2.4"
            fill="#e8c35a"
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.12,
            }}
          />
        ))}
      </motion.g>
      {/* tiny bee spark */}
      <motion.g
        animate={{ x: [0, 8, 0], y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <ellipse cx="214" cy="40" rx="7" ry="4.5" fill="#e8c35a" />
        <ellipse cx="208" cy="36" rx="4" ry="2.5" fill="#fff" opacity="0.75" />
        <ellipse cx="220" cy="36" rx="4" ry="2.5" fill="#fff" opacity="0.75" />
      </motion.g>
    </motion.svg>
  );
}

/** Compact mentee role card art */
export function MenteeChoiceScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 220 120"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      aria-hidden
    >
      <rect width="220" height="120" rx="16" fill="#eef2f6" />
      <circle cx="188" cy="24" r="18" fill="#c9a227" opacity="0.16" />
      {/* desk + laptop */}
      <rect x="108" y="78" width="86" height="8" rx="3" fill="#162033" />
      <rect x="128" y="54" width="48" height="30" rx="4" fill="#2a3548" />
      <rect x="133" y="58" width="38" height="20" rx="2" fill="#8ec5ff" opacity="0.5" />
      <motion.g
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={78}
          y={68}
          scale={0.62}
          facing="right"
          skin="#e0b896"
          hair="#2a1c14"
          shirt="#ffffff"
          pants="#2c3a52"
          accent="#c9a227"
        />
      </motion.g>
      {/* mentor silhouette guiding */}
      <Person
        x={178}
        y={62}
        scale={0.48}
        facing="left"
        skin="#c48a6a"
        hair="#1a1410"
        shirt="#162033"
        pants="#24344d"
        accent="#e8c35a"
      />
    </motion.svg>
  );
}

/** Waiting for mentor approval — calm review scene */
export function MentorPendingScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 320 200"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55 }}
      aria-hidden
    >
      <defs>
        <linearGradient id="pendingSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eef2f6" />
          <stop offset="100%" stopColor="#e7edf5" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="24" fill="url(#pendingSky)" />
      <circle cx="48" cy="40" r="28" fill="#c9a227" opacity="0.14" />
      <circle cx="280" cy="160" r="36" fill="#162033" opacity="0.05" />

      {/* soft document / clipboard */}
      <motion.g
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="118" y="36" width="84" height="108" rx="14" fill="#ffffff" stroke="#d5dbe3" />
        <rect x="136" y="28" width="48" height="16" rx="8" fill="#162033" />
        <rect x="134" y="62" width="52" height="6" rx="3" fill="#e8c35a" />
        <rect x="134" y="76" width="44" height="4" rx="2" fill="#d5dbe3" />
        <rect x="134" y="88" width="48" height="4" rx="2" fill="#d5dbe3" />
        <rect x="134" y="100" width="36" height="4" rx="2" fill="#d5dbe3" />
        {/* stamp */}
        <circle cx="160" cy="126" r="16" fill="#eef2f6" stroke="#c9a227" strokeWidth="2" strokeDasharray="3 3" />
        <motion.path
          d="M152 126l5 5 11-12"
          fill="none"
          stroke="#c9a227"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 1, 1, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.g>

      <Person
        x={78}
        y={128}
        scale={0.7}
        facing="right"
        skin="#d7a98a"
        hair="#1c1410"
        shirt="#c9a227"
        pants="#24344d"
        accent="#162033"
      />
      <Person
        x={248}
        y={132}
        scale={0.64}
        facing="left"
        skin="#e8c4a8"
        hair="#3b2a1a"
        shirt="#ffffff"
        pants="#2c3a52"
        accent="#c9a227"
      />
    </motion.svg>
  );
}

/** Compact mentor role card art */
export function MentorChoiceScene({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 220 120"
      className={cn("h-auto w-full", className)}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.05 }}
      aria-hidden
    >
      <rect width="220" height="120" rx="16" fill="#162033" />
      <circle cx="28" cy="96" r="22" fill="#c9a227" opacity="0.18" />
      <circle cx="196" cy="22" r="16" fill="#fff" opacity="0.06" />
      {/* honeycomb accent */}
      <motion.g
        animate={{ y: [-2, 2, -2] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <polygon
          points="178,34 190,41 190,55 178,62 166,55 166,41"
          fill="#e8c35a"
          opacity="0.85"
        />
      </motion.g>
      <motion.g
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Person
          x={88}
          y={66}
          scale={0.66}
          facing="right"
          skin="#c48a6a"
          hair="#1a1410"
          shirt="#e8c35a"
          pants="#24344d"
          accent="#162033"
        />
        <Person
          x={138}
          y={70}
          scale={0.56}
          facing="left"
          skin="#e8c4a8"
          hair="#3b2a1a"
          shirt="#ffffff"
          pants="#2c3a52"
          accent="#c9a227"
        />
      </motion.g>
    </motion.svg>
  );
}
