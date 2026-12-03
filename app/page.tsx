"use client";

import { useEffect, useState } from "react";
import Tasks, { Row, dateKey, normalizeTask, sortTasks, toggleDone, type Task } from "./Tasks";
import Reminders from "./Reminders";
import Timer from "./Timer";
import WeekChart from "./WeekChart";
import Verity from "./Verity";

type Tab = "home" | "tasks" | "ai";

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Small steps still move you forward.",
  "Do it for just 10 minutes. That's all.",
  "Done is better than perfect.",
];
const FACES = ["😵", "😲", "🤯", "😎", "🤪", "😜", "🙃"];

// the day after a "YYYY-MM-DD" date
function nextDay(key: string): string {
  const d = new Date(key + "T00:00:00");
  d.setDate(d.getDate() + 1);
  return dateKey(d);
}

// how many days in a row (ending today or yesterday) you finished a task
function calcStreak(days: string[], today: string): number {
  if (!today) return 0;
  const set = new Set(days);
  const d = new Date(today + "T00:00:00");
  if (!set.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dateKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [doneDays, setDoneDays] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState("");
  const [dateString, setDateString] = useState("");
  const [quote, setQuote] = useState(QUOTES[0]);
  const [face, setFace] = useState("😊");
  const [spinning, setSpinning] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // load the saved theme (or follow the computer's setting)
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("verity-theme");
    } catch {}
    if (saved === "dark" || saved === "light") setTheme(saved);
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setTheme("dark");
  }, []);

  // apply the theme to the whole page
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("verity-theme", next);
    } catch {}
  }

  // run once: set the date, pick a quote, load saved data
  useEffect(() => {
    const now = new Date();
    setToday(dateKey(now));
    setDateString(now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }));
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    try {
      const saved = localStorage.getItem("verity-tasks");
      if (saved) setTasks((JSON.parse(saved) as Partial<Task>[]).map(normalizeTask));
      const days = localStorage.getItem("verity-days");
      if (days) setDoneDays(JSON.parse(days) as string[]);
    } catch {}
    setLoaded(true);
  }, []);

  // save tasks and streak days whenever they change
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("verity-tasks", JSON.stringify(tasks));
    } catch {}
  }, [tasks, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("verity-days", JSON.stringify(doneDays));
    } catch {}
  }, [doneDays, loaded]);

  // remember every day you finished something (so deleting tasks keeps your streak)
  useEffect(() => {
    if (!loaded) return;
    const fresh = tasks
      .map((t) => t.completedOn)
      .filter((d): d is string => !!d && !doneDays.includes(d));
    if (fresh.length) setDoneDays((prev) => Array.from(new Set([...prev, ...fresh])));
  }, [tasks, loaded, doneDays]);

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((t) => (t.id === id ? toggleDone(t) : t)));
  }

  function gimmick() {
    if (spinning) return;
    setSpinning(true);
    let n = 0;
    const id = setInterval(() => {
      setFace(FACES[Math.floor(Math.random() * FACES.length)]);
      n++;
      if (n >= 10) {
        clearInterval(id);
        setFace("😊");
        setSpinning(false);
      }
    }, 150);
  }

  // numbers for the Home screen
  const tomorrow = today ? nextDay(today) : "";

  const done = tasks.filter((t) => t.completed).length;
  const percentage = tasks.length ? (done / tasks.length) * 100 : 0;
  const streak = calcStreak(doneDays, today);
  const nextTask = sortTasks(tasks).find((t) => !t.completed) ?? null;
  const dueTomorrow = tasks.filter((t) => !t.completed && t.dueDate === tomorrow);
  const todayWork = sortTasks(
    tasks.filter((t) => t.dueDate === today || (t.dueDate !== null && t.dueDate < today && !t.completed))
  );

  return (
    <div className="app">
      <div className="app-head">
        <div>
          <h1 className="brand">
            VERITY<sup>TM</sup>
          </h1>
          <div className="tagline">your personal helper friend</div>
        </div>
        <div className="head-right">
          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <div className={"smiley" + (spinning ? " animating" : "")} onClick={gimmick}>
            {face}
          </div>
        </div>
      </div>

      {/* ---------- HOME ---------- */}
      <section className="view" hidden={tab !== "home"}>
        <div className="date">{dateString || "Loading date..."}</div>
        <div>
          <div className="greeting">HI NOT LAZY!</div>
        </div>
        <div className="subtext">Ready to start ur tasks?</div>
        <div className="motivation">"{quote}"</div>

        <Reminders tasks={tasks} today={today} onOpen={() => setTab("tasks")} />

        <div className="streak">
          🔥 {streak} day streak
          <span>{streak === 0 ? " – finish a task today to start one!" : ""}</span>
        </div>

        <div className="reminder">
          <div className="reminder-title">REMINDER (*/ω＼*)</div>
          <div className="reminder-body">
            {dueTomorrow.length === 0 ? (
              <span>Nothing due tomorrow! (¬‿¬)</span>
            ) : (
              <>
                <span>
                  Hey! you have {dueTomorrow.length === 1 ? "a task" : `${dueTomorrow.length} tasks`}{" "}
                  due tomorrow
                </span>
                <span className="arrow">➔</span>
                <span className="pill">{dueTomorrow[0].text}</span>
              </>
            )}
          </div>
        </div>

        <div className="work-box">
          <div className="box-title">Today's work:╰(*°▽°*)╯</div>
          <ul className="task-list">
            {todayWork.length === 0 ? (
              <li className="empty-msg">Nothing due today!</li>
            ) : (
              todayWork.map((t) => <Row key={t.id} task={t} onToggle={() => toggleTask(t.id)} />)
            )}
          </ul>
        </div>

        <Timer taskName={nextTask ? nextTask.text : null} />

        <WeekChart tasks={tasks} today={today} />

        <div className="stats-row">
          <div>
            <span className="tasks-label">Tasks Completed</span>
            <span className="tasks-count">
              {done} / {tasks.length}
            </span>
          </div>
          <div className="tasks-count">{percentage.toFixed(1)}%</div>
        </div>
        <div className="progress">
          <div className="progress-fill" style={{ width: `${percentage}%` }} />
        </div>

        <button type="button" className="btn" onClick={() => setTab("tasks")}>
          + Add Task
        </button>
      </section>

      {/* ---------- TASKS ---------- */}
      <section className="view" hidden={tab !== "tasks"}>
        <Tasks tasks={tasks} setTasks={setTasks} />
      </section>

      {/* ---------- AI FRIEND ---------- */}
      <section className="view chat" hidden={tab !== "ai"}>
        <Verity tasks={tasks} />
      </section>

      {/* ---------- BOTTOM NAV ---------- */}
      <nav className="nav">
        <button type="button" onClick={() => setTab("home")} aria-current={tab === "home" ? "page" : undefined}>
          <span>🏠</span>
          <span>Home</span>
        </button>
        <button type="button" onClick={() => setTab("tasks")} aria-current={tab === "tasks" ? "page" : undefined}>
          <span>✅</span>
          <span>Task</span>
        </button>
        <button type="button" onClick={() => setTab("ai")} aria-current={tab === "ai" ? "page" : undefined}>
          <span>💬</span>
          <span>AI Friend</span>
        </button>
      </nav>
    </div>
  );
}