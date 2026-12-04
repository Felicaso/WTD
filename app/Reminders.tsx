"use client";

import { useState } from "react";
import { useLang } from "./lang";
import type { Task } from "./Tasks";

export default function Reminders({
  tasks,
  today,
  onOpen,
}: {
  tasks: Task[];
  today: string;
  onOpen: () => void;
}) {
  const { t } = useLang();
  const [dismissed, setDismissed] = useState(false);

  // "today" is filled in after the page loads
  if (!today || dismissed) return null;

  const overdue = tasks.filter((x) => !x.completed && x.dueDate !== null && x.dueDate < today);
  const dueToday = tasks.filter((x) => !x.completed && x.dueDate === today);
  if (overdue.length === 0 && dueToday.length === 0) return null;

  const urgent = overdue.length > 0;
  const first = urgent ? overdue[0] : dueToday[0];

  const parts: string[] = [];
  if (overdue.length) parts.push(t("overdueCount", { n: overdue.length }));
  if (dueToday.length) parts.push(t("dueTodayCount", { n: dueToday.length }));

  return (
    <div
      role="alert"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 14,
        border: urgent ? "2px solid var(--red-line)" : "2px solid var(--line)",
        background: urgent ? "var(--red-soft)" : "var(--yellow-soft)",
        color: "var(--ink)",
      }}
    >
      <span style={{ fontSize: 22 }} aria-hidden="true">
        {urgent ? "⚠️" : "⏰"}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "0.95rem" }}>{parts.join(" · ")}</div>
        <div style={{ fontSize: "0.8rem", overflowWrap: "anywhere" }}>
          {urgent ? t("lateLabel") : t("nextLabel")}
          {first.text}
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        style={{
          fontFamily: "inherit",
          fontSize: "0.8rem",
          color: "var(--ink)",
          background: "var(--surface)",
          border: "2px solid var(--line)",
          borderRadius: 10,
          padding: "4px 10px",
          cursor: "pointer",
        }}
      >
        {t("viewTasks")}
      </button>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={t("closeReminder")}
        style={{
          fontFamily: "inherit",
          fontSize: 16,
          color: "var(--ink)",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          padding: 2,
        }}
      >
        ✕
      </button>
    </div>
  );
}