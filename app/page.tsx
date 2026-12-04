"use client";

import { useEffect, useRef, useState } from "react";
import Celebration from "./Celebration";
import { LangButton, LangProvider, QUOTES, localeOf, useLang } from "./lang";
import Mascot from "./Mascot";
import Notifications from "./Notifications";
import Reminders from "./Reminders";
import Tasks, { Row, dateKey, normalizeTask, sortTasks, toggleDone, type Task } from "./Tasks";
import Timer from "./Timer";
import Verity from "./Verity";
import WeekChart from "./WeekChart";

type Tab = "home" | "tasks" | "ai";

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

function App() {
  const { t, lang } = useLang();
  const [tab, setTab] = useState<Tab>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [doneDays, setDoneDays] = useState<string[]>([]);
  const [xpIds, setXpIds] = useState<number[]>([]); // tasks that have earned XP
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState("");
  const [quoteIndex, setQuoteIndex] = useState(0);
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
    setToday(dateKey(new Date()));
    setQuoteIndex(Math.floor(Math.random() * QUOTES.en.length));
    try {
      const saved = localStorage.getItem("verity-tasks");
      if (saved) setTasks((JSON.parse(saved) as Partial<Task>[]).map(normalizeTask));
      const days = localStorage.getItem("verity-days");
      if (days) setDoneDays(JSON.parse(days) as string[]);
      const xp = localStorage.getItem("verity-xp");
      if (xp) setXpIds(JSON.parse(xp) as number[]);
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
      .map((x) => x.completedOn)
      .filter((d): d is string => !!d && !doneDays.includes(d));
    if (fresh.length) setDoneDays((prev) => Array.from(new Set([...prev, ...fresh])));
  }, [tasks, loaded, doneDays]);

  // if you uncheck a task and nothing else was finished that day, remove the day
  const previousTasks = useRef<Task[]>([]);
  useEffect(() => {
    if (!loaded) return;
    const before = previousTasks.current;
    previousTasks.current = tasks;
    const emptyDays = before
      .filter((old) => old.completedOn && tasks.some((x) => x.id === old.id && !x.completed))
      .map((old) => old.completedOn as string)
      .filter((day) => !tasks.some((x) => x.completedOn === day));
    if (emptyDays.length) setDoneDays((prev) => prev.filter((d) => !emptyDays.includes(d)));
  }, [tasks, loaded]);

  // finishing a task earns XP, unchecking takes it back, deleting keeps it
  useEffect(() => {
    if (!loaded) return;
    setXpIds((prev) => {
      const ids = new Set(prev);
      tasks.forEach((x) => (x.completed ? ids.add(x.id) : ids.delete(x.id)));
      const next = Array.from(ids);
      const same = next.length === prev.length && next.every((id) => prev.includes(id));
      return same ? prev : next;
    });
  }, [tasks, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("verity-xp", JSON.stringify(xpIds));
    } catch {}
  }, [xpIds, loaded]);

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((x) => (x.id === id ? toggleDone(x) : x)));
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
  const dateString = today
    ? new Date(today + "T00:00:00").toLocaleDateString(localeOf(lang), {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

  const done = tasks.filter((x) => x.completed).length;
  const percentage = tasks.length ? (done / tasks.length) * 100 : 0;
  const streak = calcStreak(doneDays, today);
  const nextTask = sortTasks(tasks).find((x) => !x.completed) ?? null;
  const dueTomorrow = tasks.filter((x) => !x.completed && x.dueDate === tomorrow);
  const todayWork = sortTasks(
    tasks.filter((x) => x.dueDate === today || (x.dueDate !== null && x.dueDate < today && !x.completed))
  );

  return (
    <div className="app">
      <Celebration tasks={tasks} ready={loaded} />

      <div className="app-head">
        <div>
          <h1 className="brand">
            VERITY<sup>TM</sup>
          </h1>
          <div className="tagline">{t("tagline")}</div>
        </div>
        <div className="head-right">
          <LangButton />
          <Notifications tasks={tasks} today={today} ready={loaded} />
          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("toLight") : t("toDark")}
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
        <div className="greet">
          <div className="date">{dateString || t("loadingDate")}</div>
          <div>
            <div className="greeting">{t("greeting")}</div>
          </div>
          <div className="subtext">{t("subtext")}</div>
          <div className="motivation">&quot;{QUOTES[lang][quoteIndex]}&quot;</div>
        </div>

        <Mascot
          done={done}
          total={tasks.length}
          xp={xpIds.length}
          overdue={tasks.filter((x) => !x.completed && x.dueDate !== null && x.dueDate < today).length}
        />

        <Reminders tasks={tasks} today={today} onOpen={() => setTab("tasks")} />

        <div className="streak">
          {t("streak", { n: streak })}
          <span>{streak === 0 ? t("streakHint") : ""}</span>
        </div>

        <div className="reminder">
          <div className="reminder-title">{t("reminderTitle")}</div>
          <div className="reminder-body">
            {dueTomorrow.length === 0 ? (
              <span>{t("nothingTomorrow")}</span>
            ) : (
              <>
                <span>
                  {dueTomorrow.length === 1
                    ? t("tomorrowOne")
                    : t("tomorrowMany", { n: dueTomorrow.length })}
                </span>
                <span className="arrow">➔</span>
                <span className="pill">{dueTomorrow[0].text}</span>
              </>
            )}
          </div>
        </div>

        <div className="work-box">
          <div className="box-title">{t("todayWork")}</div>
          <ul className="task-list">
            {todayWork.length === 0 ? (
              <li className="empty-msg">{t("nothingToday")}</li>
            ) : (
              todayWork.map((x) => <Row key={x.id} task={x} onToggle={() => toggleTask(x.id)} />)
            )}
          </ul>
        </div>

        <Timer taskName={nextTask ? nextTask.text : null} />

        <WeekChart tasks={tasks} today={today} />

        <div className="stats-row">
          <div>
            <span className="tasks-label">{t("tasksCompleted")}</span>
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
          {t("addTaskBtn")}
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
          <span>{t("navHome")}</span>
        </button>
        <button type="button" onClick={() => setTab("tasks")} aria-current={tab === "tasks" ? "page" : undefined}>
          <span>✅</span>
          <span>{t("navTask")}</span>
        </button>
        <button type="button" onClick={() => setTab("ai")} aria-current={tab === "ai" ? "page" : undefined}>
          <span>💬</span>
          <span>{t("navAi")}</span>
        </button>
      </nav>
    </div>
  );
}

export default function Home() {
  return (
    <LangProvider>
      <App />
    </LangProvider>
  );
}