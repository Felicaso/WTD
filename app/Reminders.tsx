"use client";

import { useState } from "react";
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
  const [dismissed, setDismissed] = useState(false);

  // "today" is filled in after the page loads
  if (!today || dismissed) return null;

  const overdue = tasks.filter((t) => !t.completed && t.dueDate !== null && t.dueDate < today);
  const dueToday = tasks.filter((t) => !t.completed && t.dueDate === today);
  if (overdue.length === 0 && dueToday.length === 0) return null;

  const urgent = overdue.length > 0;
  const first = urgent ? overdue[0] : dueToday[0];

  const parts: string[] = [];
  if (overdue.length) parts.push(`${overdue.length} overdue`);
  if (dueToday.length) parts.push(`${dueToday.length} due today`);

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
          {urgent ? "Late: " : "Next: "}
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
        View tasks
      </button>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Close reminder"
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