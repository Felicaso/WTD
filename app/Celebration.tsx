"use client";

import { useEffect, useRef, useState } from "react";
import { useLang, type Key } from "./lang";
import type { Task } from "./Tasks";

const CHEER_KEYS: Key[] = ["cheer1", "cheer2", "cheer3", "cheer4", "cheer5"];
const COLORS = ["#6ba3d6", "#fbdf8d", "#ff9f97", "#b3e5fc", "#f5d46f", "#8fd0f0"];

type Piece = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  drift: number;
  round: boolean;
};

type Toast = { cheer: string; task: string; all: boolean };

function makePieces(): Piece[] {
  return Array.from({ length: 36 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    duration: 1.8 + Math.random() * 1.4,
    size: 6 + Math.random() * 6,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    drift: Math.round((Math.random() - 0.5) * 160),
    round: Math.random() > 0.6,
  }));
}

export default function Celebration({ tasks, ready }: { tasks: Task[]; ready: boolean }) {
  const { t } = useLang();
  const prev = useRef<Set<number> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);

  // watch for tasks that just became finished
  useEffect(() => {
    if (!ready) return;

    const now = new Set(tasks.filter((x) => x.completed).map((x) => x.id));
    const before = prev.current;
    prev.current = now;

    // the first run only remembers what was already done (saved tasks loading)
    if (!before) return;

    const fresh = tasks.filter((x) => x.completed && !before.has(x.id));
    if (fresh.length === 0) return;

    const all = tasks.length > 0 && tasks.every((x) => x.completed);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cheerKey = CHEER_KEYS[Math.floor(Math.random() * CHEER_KEYS.length)];

    setToast({
      cheer: all ? t("cheerAll") : t(cheerKey),
      task: fresh[fresh.length - 1].text,
      all,
    });
    setPieces(reduceMotion ? [] : makePieces());

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setToast(null);
      setPieces([]);
    }, 3600);
  }, [tasks, ready, t]);

  // stop the timer if the page closes
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <>
      <style>{`
        @keyframes verity-fall {
          0%   { transform: translate3d(0, -20px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--drift), 105vh, 0) rotate(720deg); opacity: 0.9; }
        }
        @keyframes verity-pop {
          0%   { transform: translate(-50%, -20px) scale(0.9); opacity: 0; }
          100% { transform: translate(-50%, 0) scale(1); opacity: 1; }
        }
      `}</style>

      {pieces.length > 0 && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            overflow: "hidden",
            zIndex: 1000,
          }}
        >
          {pieces.map((p) => (
            <span
              key={p.id}
              style={
                {
                  position: "absolute",
                  top: 0,
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.round ? p.size : p.size * 1.6,
                  background: p.color,
                  borderRadius: p.round ? "50%" : 2,
                  animation: `verity-fall ${p.duration}s ease-in ${p.delay}s forwards`,
                  "--drift": `${p.drift}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1001,
            width: "calc(100% - 32px)",
            maxWidth: 340,
            padding: "12px 16px",
            borderRadius: 16,
            border: "2px solid var(--blue)",
            background: "var(--surface)",
            color: "var(--ink)",
            boxShadow: "4px 4px 0 var(--blue)",
            animation: "verity-pop 0.25s ease-out",
          }}
        >
          <div style={{ fontSize: toast.all ? "1.05rem" : "1rem" }}>
            {t("verityCheer", { cheer: toast.cheer })}
          </div>
          <div style={{ fontSize: "0.8rem", marginTop: 4, overflowWrap: "anywhere", opacity: 0.85 }}>
            {t("youFinished", { task: toast.task })}
          </div>
        </div>
      )}
    </>
  );
}