"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./lang";
import type { Task } from "./Tasks";
import { notifyEnabled, notifySupported, sendNotification } from "./notify";

export default function Notifications({
  tasks,
  today,
  ready,
}: {
  tasks: Task[];
  today: string;
  ready: boolean;
}) {
  const { t } = useLang();
  const [on, setOn] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // load the saved setting
  useEffect(() => {
    setOn(notifyEnabled());
  }, []);

  useEffect(() => {
    return () => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
  }, []);

  function showHint(message: string) {
    setHint(message);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(null), 4000);
  }

  async function toggle() {
    if (!notifySupported()) {
      showHint(t("notifUnsupported"));
      return;
    }

    if (on) {
      try {
        localStorage.setItem("verity-notify", "off");
      } catch {}
      setOn(false);
      showHint(t("notifIsOff"));
      return;
    }

    let permission: NotificationPermission = Notification.permission;
    if (permission === "default") permission = await Notification.requestPermission();

    if (permission === "granted") {
      try {
        localStorage.setItem("verity-notify", "on");
      } catch {}
      setOn(true);
      showHint(t("notifIsOn"));
    } else {
      showHint(t("notifBlocked"));
    }
  }

  // once a day: tell the user about overdue and due-today tasks
  useEffect(() => {
    if (!ready || !today || !on) return;

    const overdue = tasks.filter((x) => !x.completed && x.dueDate !== null && x.dueDate < today);
    const dueToday = tasks.filter((x) => !x.completed && x.dueDate === today);
    if (overdue.length === 0 && dueToday.length === 0) return;

    let last: string | null = null;
    try {
      last = localStorage.getItem("verity-notified");
    } catch {}
    if (last === today) return;
    try {
      localStorage.setItem("verity-notified", today);
    } catch {}

    const parts: string[] = [];
    if (overdue.length) parts.push(t("overdueCount", { n: overdue.length }));
    if (dueToday.length) parts.push(t("dueTodayCount", { n: dueToday.length }));
    const first = overdue[0] ?? dueToday[0];

    sendNotification(
      t("notifDailyTitle"),
      t("notifStart", { parts: parts.join(" · "), task: first.text })
    );
  }, [ready, today, on, tasks, t]);

  return (
    <>
      <button
        type="button"
        className="theme-btn"
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? t("notifOn") : t("notifOff")}
        title={on ? t("notifTitleOn") : t("notifTitleOff")}
      >
        {on ? "🔔" : "🔕"}
      </button>

      {hint && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1002,
            width: "calc(100% - 32px)",
            maxWidth: 340,
            padding: "10px 14px",
            borderRadius: 14,
            border: "2px solid var(--blue)",
            background: "var(--surface)",
            color: "var(--ink)",
            fontSize: "0.85rem",
            textAlign: "center",
            boxShadow: "3px 3px 0 var(--blue)",
          }}
        >
          {hint}
        </div>
      )}
    </>
  );
}