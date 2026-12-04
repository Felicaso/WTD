"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./lang";
import { sendNotification } from "./notify";

const OPTIONS = [10, 25, 45]; // minutes

function fmt(secs: number) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function Timer({ taskName }: { taskName: string | null }) {
  const { t } = useLang();
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const endRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const secs = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(secs);
      if (secs === 0) {
        setRunning(false);
        setFinished(true);
        sendNotification(t("timerNotifTitle"), t("timerNotifBody"));
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, t]);

  function start() {
    const secs = left === 0 ? minutes * 60 : left;
    setLeft(secs);
    endRef.current = Date.now() + secs * 1000;
    setFinished(false);
    setRunning(true);
  }

  function reset(m: number) {
    setRunning(false);
    setFinished(false);
    setMinutes(m);
    setLeft(m * 60);
  }

  const percent = ((minutes * 60 - left) / (minutes * 60)) * 100;

  return (
    <div className="timer-box">
      <div className="box-title">
        <span>{t("timerTitle")}</span>
        <span>{taskName ? "" : t("noTaskYet")}</span>
      </div>
      {taskName && <div className="timer-task">{t("workOn", { task: taskName })}</div>}

      <div className="timer-time" aria-live="off">
        {fmt(left)}
      </div>
      <div className="progress">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>

      {finished && <div className="timer-done">{t("timeUp")}</div>}

      <div className="timer-actions">
        {OPTIONS.map((m) => (
          <button
            key={m}
            type="button"
            className="chip-btn"
            aria-pressed={minutes === m}
            disabled={running}
            onClick={() => reset(m)}
          >
            {t("minShort", { m })}
          </button>
        ))}
      </div>
      <div className="timer-actions">
        {running ? (
          <button type="button" className="btn" onClick={() => setRunning(false)}>
            {t("pause")}
          </button>
        ) : (
          <button type="button" className="btn" onClick={start}>
            {left < minutes * 60 && left > 0 ? t("resume") : t("start")}
          </button>
        )}
        <button type="button" className="btn" onClick={() => reset(minutes)}>
          {t("reset")}
        </button>
      </div>
    </div>
  );
}