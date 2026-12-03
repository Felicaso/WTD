"use client";

import { dateKey, type Task } from "./Tasks";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const CHART_HEIGHT = 64; // px, height of the tallest bar

export default function WeekChart({ tasks, today }: { tasks: Task[]; today: string }) {
  // "today" is filled in after the page loads
  if (!today) return null;

  const end = new Date(today + "T00:00:00");
  const days: { key: string; label: string; count: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    const key = dateKey(d);
    days.push({
      key,
      label: DAY_NAMES[d.getDay()],
      count: tasks.filter((t) => t.completedOn === key).length,
    });
  }

  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((sum, d) => sum + d.count, 0);

  return (
    <div
      style={{
        border: "2px solid var(--line)",
        borderRadius: 15,
        padding: 14,
        background: "var(--surface)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <span>This week 📊</span>
        <span style={{ fontSize: "0.8rem" }}>
          {total} {total === 1 ? "task" : "tasks"} done
        </span>
      </div>

      <div
        role="img"
        aria-label={
          "Tasks finished in the last 7 days: " +
          days.map((d) => `${d.label} ${d.count}`).join(", ")
        }
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 6,
          height: CHART_HEIGHT + 22,
        }}
      >
        {days.map((d) => {
          const isToday = d.key === today;
          const barHeight = d.count === 0 ? 4 : Math.max(8, (d.count / max) * CHART_HEIGHT);
          return (
            <div
              key={d.key}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 2,
                height: "100%",
              }}
            >
              <span style={{ fontSize: "0.7rem", height: 14 }}>{d.count > 0 ? d.count : ""}</span>
              <div
                style={{
                  width: "100%",
                  maxWidth: 28,
                  height: barHeight,
                  borderRadius: 6,
                  background: d.count === 0 ? "var(--line)" : isToday ? "var(--gold)" : "var(--blue)",
                  border: isToday ? "2px solid var(--gold-line)" : "2px solid transparent",
                  transition: "height 0.3s",
                }}
              />
              <span style={{ fontSize: "0.65rem", fontWeight: isToday ? 700 : 400 }}>{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}