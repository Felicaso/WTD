"use client";

import { useEffect, useState } from "react";
import Tasks, { Row, dateKey, type Task } from "./Tasks";
import Verity from "./Verity";

type Tab = "home" | "tasks" | "ai";

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Small steps still move you forward.",
  "Do it for just 10 minutes. That's all.",
  "Done is better than perfect.",
];
const FACES = ["😵", "😲", "🤯", "😎", "🤪", "😜", "🙃"];

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [dateString, setDateString] = useState("");
  const [quote, setQuote] = useState(QUOTES[0]);
  const [face, setFace] = useState("😊");
  const [spinning, setSpinning] = useState(false);
  const [today, setToday] = useState("");
  const [tomorrow, setTomorrow] = useState("");

  // run once: set the date, pick a quote, load saved tasks
  useEffect(() => {
    const now = new Date();
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    setToday(dateKey(now));
    setTomorrow(dateKey(tomorrowDate));
    setDateString(
      new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
    );
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    try {
      const saved = localStorage.getItem("verity-tasks");
      if (saved) setTasks(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  // save tasks every time they change
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("verity-tasks", JSON.stringify(tasks));
    } catch {}
  }, [tasks, loaded]);

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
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

  // numbers for the Home screen (today/tomorrow are set in the useEffect above)

  const done = tasks.filter((t) => t.completed).length;
  const percentage = tasks.length ? (done / tasks.length) * 100 : 0;
  const dueTomorrow = tasks.filter((t) => !t.completed && t.dueDate === tomorrow);
  const todayWork = tasks.filter(
    (t) => t.dueDate === today || (t.dueDate !== null && t.dueDate < today && !t.completed)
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
        <div className={"smiley" + (spinning ? " animating" : "")} onClick={gimmick}>
          {face}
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