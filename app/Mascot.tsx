"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./lang";

type Mood = "sleepy" | "happy" | "hyped";

const LINES = {
  en: {
    sleepy: ["Zzz... finish a task to wake me up.", "On standby. Give me one task."],
    happy: ["Solid work. Keep pushing.", "I've got your back. Next one."],
    hyped: ["FULL POWER! You crushed it!", "Mission complete. Rest up."],
  },
  id: {
    sleepy: ["Zzz... selesaikan satu tugas untuk membangunkanku.", "Siaga. Kasih aku satu tugas."],
    happy: ["Kerja mantap. Gas terus.", "Aku jaga kamu. Lanjut berikutnya."],
    hyped: ["DAYA PENUH! Kamu libas semua!", "Misi selesai. Istirahat dulu."],
  },
};

// finished tasks needed for each level, and the gear that level unlocks
const LEVELS = [
  { need: 0, en: "", id: "" },
  { need: 5, en: "Shades", id: "Kacamata" },
  { need: 15, en: "Headphones", id: "Headphone" },
  { need: 30, en: "Cape", id: "Jubah" },
  { need: 50, en: "Gold crown", id: "Mahkota emas" },
];

const START = 50; // power before anything happens
const GAIN = 5; // power added for each finished task
const LOSS = 15; // power removed for each overdue task

export default function Mascot({ done, total, overdue, xp }: { done: number; total: number; overdue: number; xp: number }) {
  const { lang } = useLang();
  const [line, setLine] = useState(0);
  const [jumping, setJumping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mood: Mood = done === 0 ? "sleepy" : done === total ? "hyped" : "happy";
  const power = Math.max(0, Math.min(100, START + done * GAIN - overdue * LOSS));

  const level = LEVELS.filter((l) => xp >= l.need).length;
  const next = LEVELS[level]; // undefined at the top level
  const from = LEVELS[level - 1].need;
  const levelPercent = next ? ((xp - from) / (next.need - from)) * 100 : 100;

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function pet() {
    setLine((n) => n + 1);
    setJumping(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJumping(false), 500);
  }

  return (
    <div className={`mascot ${mood}`}>
      <style>{`
        .mascot { display: flex; align-items: center; gap: 10px; }
        .mascot-btn { background: none; border: 0; padding: 0; cursor: pointer; flex-shrink: 0; border-radius: 20px; }
        .mascot-btn svg { display: block; overflow: visible; }
        .mascot-bubble { flex: 1; background: var(--sky-soft); border: 2px solid var(--sky); border-radius: 16px 16px 16px 4px; padding: 10px 12px; font-size: 0.85rem; }
        .mascot-power { margin-top: 6px; font-size: 0.7rem; opacity: 0.75; }
        .mc-body, .mc-tail, .mc-eyes, .mc-light, .mc-z { transform-box: fill-box; }
        .mc-eyes, .mc-light { transform-origin: center; }
        .mc-tail { transform-origin: left bottom; }
        @media (prefers-reduced-motion: no-preference) {
          .mc-body { animation: mc-float 3s ease-in-out infinite; }
          .mc-tail { animation: mc-wag 2s ease-in-out infinite; }
          .happy .mc-eyes { animation: mc-blink 4s infinite; }
          .mc-light { animation: mc-pulse 1.5s ease-in-out infinite; }
          .sleepy .mc-tail { animation-duration: 5s; }
          .sleepy .mc-z { animation: mc-snooze 2.5s ease-out infinite; }
          .hyped .mc-body { animation: mc-float 0.7s ease-in-out infinite; }
          .hyped .mc-tail { animation-duration: 0.5s; }
          .mascot-btn:hover svg { transform: rotate(-4deg) scale(1.06); }
          .mascot-btn svg { transition: transform 0.2s; }
          .mascot-btn.jump svg { animation: mc-jump 0.5s ease-out; }
        }
        @keyframes mc-float { 50% { transform: translateY(-4px); } }
        @keyframes mc-wag { 50% { transform: rotate(14deg); } }
        @keyframes mc-blink { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
        @keyframes mc-pulse { 50% { opacity: 0.45; transform: scale(0.8); } }
        @keyframes mc-snooze { from { opacity: 1; transform: translate(0, 0); } to { opacity: 0; transform: translate(8px, -14px); } }
        @keyframes mc-jump { 40% { transform: translateY(-14px) scale(1.05, 0.95); } }
      `}</style>

      <button type="button" className={"mascot-btn" + (jumping ? " jump" : "")} onClick={pet} aria-label="Bolt">
        <svg width="104" height="104" viewBox="0 0 120 120" aria-hidden="true">
          {/* level 4: cape */}
          {level >= 4 && (
            <path d="M30 84 H90 L114 116 L92 110 L78 118 H42 L28 110 L6 116 Z" fill="#d9394a" stroke="#141b26" strokeWidth="3" strokeLinejoin="round" />
          )}

          {/* tail */}
          <path className="mc-tail" d="M82 102 L104 90 L111 72 L101 77 L96 86 L80 92 Z" fill="#46566b" stroke="#141b26" strokeWidth="3" strokeLinejoin="round" />

          <g className="mc-body">
            {/* broad chest and paws */}
            <path d="M25 83 H95 L86 111 H34 Z" fill="#46566b" stroke="#141b26" strokeWidth="3" strokeLinejoin="round" />
            <rect x="31" y="104" width="21" height="12" rx="4" fill="#8696ab" stroke="#141b26" strokeWidth="3" />
            <rect x="68" y="104" width="21" height="12" rx="4" fill="#8696ab" stroke="#141b26" strokeWidth="3" />

            {/* sharp upright ears */}
            <path d="M23 45 L19 3 L49 27 Z" fill="#46566b" stroke="#141b26" strokeWidth="3" strokeLinejoin="round" />
            <path d="M97 45 L101 3 L71 27 Z" fill="#46566b" stroke="#141b26" strokeWidth="3" strokeLinejoin="round" />
            <path d="M27 32 L25 14 L40 27 Z M93 32 L95 14 L80 27 Z" fill="#ff8a3d" />

            {/* angular head with a strong jaw */}
            <path d="M33 23 H87 L102 39 V66 L84 87 H36 L18 66 V39 Z" fill="#8696ab" stroke="#141b26" strokeWidth="3" strokeLinejoin="round" />
            <path d="M54 24 H66 L63 37 H57 Z" fill="#46566b" />

            {/* visor */}
            <path d="M27 39 H93 L89 58 H31 Z" fill="#111826" stroke="#141b26" strokeWidth="2" strokeLinejoin="round" />
            <g className="mc-eyes" stroke="#ffb13d" strokeWidth="4" strokeLinecap="square" fill="none">
              {mood === "sleepy" && <path d="M38 50 H50 M70 50 H82" />}
              {mood === "happy" && <path d="M39 47 L50 50 M81 47 L70 50" strokeWidth="6" />}
              {mood === "hyped" && <path d="M38 52 L45 44 L52 52 M68 52 L75 44 L82 52" />}
            </g>
            <path d="M33 35 L53 39 M87 35 L67 39" stroke="#141b26" strokeWidth="5" strokeLinecap="round" />

            {/* muzzle, nose and mouth */}
            <path d="M43 60 H77 L82 74 L72 84 H48 L38 74 Z" fill="#c3cddb" stroke="#141b26" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M52 62 H68 L60 71 Z" fill="#141b26" stroke="#141b26" strokeWidth="2" strokeLinejoin="round" />
            <path
              d={mood === "sleepy" ? "M60 71 V76 M53 78 H67" : mood === "happy" ? "M60 71 V76 M50 76 Q60 80 71 74" : "M60 71 V75 M49 75 Q60 85 71 75 Z"}
              stroke="#141b26" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              fill={mood === "hyped" ? "#141b26" : "none"}
            />

            {/* level 2: shades pushed up on the forehead */}
            {level >= 2 && (
              <g fill="#111826" stroke="#ffd23d" strokeWidth="2" strokeLinejoin="round">
                <path d="M35 27 H56 L53 36 H39 Z M64 27 H85 L81 36 H67 Z" />
                <path d="M56 29 H64" fill="none" />
              </g>
            )}

            {/* level 3: headphones */}
            {level >= 3 && (
              <g stroke="#141b26" strokeWidth="2.5">
                <path d="M16 47 C16 8 104 8 104 47" fill="none" strokeWidth="8" />
                <path d="M16 47 C16 8 104 8 104 47" fill="none" stroke="#ff8a3d" strokeWidth="4" />
                <rect x="9" y="42" width="15" height="27" rx="7" fill="#ff8a3d" />
                <rect x="96" y="42" width="15" height="27" rx="7" fill="#ff8a3d" />
              </g>
            )}

            {/* level 5: gold crown */}
            {level >= 5 && (
              <path d="M43 22 L41 2 L52 11 L60 -3 L68 11 L79 2 L77 22 Z" fill="#ffd23d" stroke="#141b26" strokeWidth="2.5" strokeLinejoin="round" />
            )}

            {/* collar with power tag */}
            <path d="M34 88 H86 L83 96 H37 Z" fill="#ff8a3d" stroke="#141b26" strokeWidth="2.5" strokeLinejoin="round" />
            <path className="mc-light" d="M60 93 L68 99 L60 108 L52 99 Z" fill={mood === "sleepy" ? "#8696ab" : "#ffd23d"} stroke="#141b26" strokeWidth="2.5" strokeLinejoin="round" />
          </g>

          {mood === "sleepy" && (
            <text className="mc-z" x="101" y="26" fontSize="18" fontWeight="700" fill="var(--blue)">z</text>
          )}
        </svg>
      </button>

      <div className="mascot-bubble" aria-live="polite">
        <strong style={{ display: "block", color: "var(--blue)" }}>Bolt</strong>
        {LINES[lang][mood][line % 2]}
        <div className="mascot-power">⚡ {power}%</div>
        <div className="mascot-power">
          Level {level} ·{" "}
          {next
            ? lang === "id"
              ? `${next.need - xp} tugas lagi: ${next.id}`
              : `${next.need - xp} more for ${next.en}`
            : lang === "id"
              ? "Level maksimal!"
              : "Max level!"}
        </div>
        <div className="progress" style={{ height: 8, marginTop: 4 }}>
          <div className="progress-fill" style={{ width: `${levelPercent}%` }} />
        </div>
      </div>
    </div>
  );
}