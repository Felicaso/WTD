"use client";

import { useState } from "react";
import { localeOf, useLang, type Key } from "./lang";

export type Priority = "high" | "medium" | "low";

export type Task = {
  id: number;
  text: string;
  dueDate: string | null; // "YYYY-MM-DD"
  completed: boolean;
  priority: Priority;
  category: string; // saved in English: School, Home, Personal, Other
  completedOn: string | null; // day it was finished, used for the streak
};

export const CATEGORIES = ["School", "Home", "Personal", "Other"];

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

// turn what the user typed into the category we save
function finalCategory(selected: string, custom: string) {
  if (selected !== "Other") return selected;
  const name = custom.trim();
  if (!name || name.toLowerCase() === "all") return "Other";
  return CATEGORIES.find((c) => c.toLowerCase() === name.toLowerCase()) ?? name;
}

export function dateKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// old saved tasks don't have the new fields, so fill them in
export function normalizeTask(raw: Partial<Task>): Task {
  return {
    id: raw.id ?? Date.now(),
    text: String(raw.text ?? ""),
    dueDate: raw.dueDate ?? null,
    completed: !!raw.completed,
    priority: raw.priority && raw.priority in PRIORITY_RANK ? raw.priority : "medium",
    category: raw.category ?? "Other",
    completedOn: raw.completedOn ?? null,
  };
}

export function toggleDone(t: Task): Task {
  const nowDone = !t.completed;
  return { ...t, completed: nowDone, completedOn: nowDone ? dateKey(new Date()) : null };
}

// unfinished first, then earliest due date, then highest priority
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const da = a.dueDate ?? "9999-99-99";
    const db = b.dueDate ?? "9999-99-99";
    if (da !== db) return da.localeCompare(db);
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });
}

export function Row({
  task,
  onToggle,
  onDelete,
  onSave,
  leaving,
}: {
  task: Task;
  onToggle: () => void;
  onDelete?: () => void;
  onSave?: (changes: Partial<Task>) => void;
  leaving?: boolean;
}) {
  const { t, lang, catLabel } = useLang();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(task.text);
  const [date, setDate] = useState(task.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [category, setCategory] = useState(task.category);
  const [custom, setCustom] = useState("");

  function startEdit() {
    setText(task.text);
    setDate(task.dueDate ?? "");
    setPriority(task.priority);
    const builtIn = CATEGORIES.includes(task.category);
    setCategory(builtIn ? task.category : "Other");
    setCustom(builtIn ? "" : task.category);
    setEditing(true);
  }

  function save() {
    const value = text.trim();
    if (!value) {
      alert(t("nameEmpty"));
      return;
    }
    onSave?.({ text: value, dueDate: date || null, priority, category: finalCategory(category, custom) });
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="task-item editing">
        <div className="edit-form">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") setEditing(false);
            }}
            aria-label={t("taskNameLabel")}
            autoFocus
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label={t("dueDateLabel")}
          />
          <div className="edit-row">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              aria-label={t("priorityLabel")}
            >
              <option value="high">{t("priority_high")}</option>
              <option value="medium">{t("priority_medium")}</option>
              <option value="low">{t("priority_low")}</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={t("categoryLabel")}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {catLabel(c)}
                </option>
              ))}
            </select>
          </div>
          {category === "Other" && (
            <input
              type="text"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
              placeholder={lang === "id" ? "Ketik kategorimu..." : "Type your category..."}
              aria-label={t("categoryLabel")}
              maxLength={20}
            />
          )}
          <div className="edit-row">
            <button type="button" className="btn" onClick={save}>
              {t("save")}
            </button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>
              {t("cancel")}
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={"task-item" + (task.completed ? " completed" : "") + (leaving ? " leaving" : "")}>
      <button
        type="button"
        className={"checkbox" + (task.completed ? " checked" : "")}
        onClick={onToggle}
        aria-label={task.completed ? t("markUndone") : t("markDone")}
      />
      <div className="task-content">
        <span className="task-text">{task.text}</span>
        {task.dueDate && (
          <span className="task-date">
            {t("due", {
              date: new Date(task.dueDate + "T00:00:00").toLocaleDateString(localeOf(lang)),
            })}
          </span>
        )}
        <div className="badges">
          <span className={"badge " + task.priority}>{t(`priority_${task.priority}` as Key)}</span>
          <span className="badge">{catLabel(task.category)}</span>
        </div>
      </div>
      {onSave && (
        <button
          type="button"
          className="edit-btn"
          onClick={startEdit}
          title={t("editTask")}
          aria-label={t("editTask")}
        >
          ✏️
        </button>
      )}
      {onDelete && (
        <button type="button" className="delete-btn" onClick={onDelete} title={t("deleteTask")}>
          ✕
        </button>
      )}
    </li>
  );
}

type Props = {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
};

export default function Tasks({ tasks, setTasks }: Props) {
  const { t, lang, catLabel } = useLang();
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [custom, setCustom] = useState("");
  const [filter, setFilter] = useState("All");
  const [removingId, setRemovingId] = useState<number | null>(null);

  function addTask() {
    const value = text.trim();
    if (!value) {
      alert(t("enterTask"));
      return;
    }
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: value,
        dueDate: date || null,
        completed: false,
        priority,
        category: finalCategory(category, custom),
        completedOn: null,
      },
    ]);
    setText("");
    setDate("");
    setCustom("");
  }

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((x) => (x.id === id ? toggleDone(x) : x)));
  }

  function editTask(id: number, changes: Partial<Task>) {
    setTasks((prev) => prev.map((x) => (x.id === id ? { ...x, ...changes } : x)));
  }

  function deleteTask(task: Task) {
    if (confirm(t("confirmDelete", { name: task.text }))) {
      setRemovingId(task.id); // play the slide-out animation first
      setTimeout(() => {
        setTasks((prev) => prev.filter((x) => x.id !== task.id));
        setRemovingId(null);
      }, 250);
    }
  }

  // built-in categories, plus any custom ones your tasks use
  const allCategories = Array.from(new Set([...CATEGORIES, ...tasks.map((x) => x.category)]));
  // if the last task of a custom category is gone, go back to "All"
  const activeFilter = allCategories.includes(filter) ? filter : "All";
  const shown = sortTasks(tasks).filter((x) => activeFilter === "All" || x.category === activeFilter);

  return (
    <>
      <div className="input-area">
        <input
          type="text"
          placeholder={t("taskNamePlaceholder")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          aria-label={t("taskNamePlaceholder")}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label={t("dueDateLabel")}
        />
        <button type="button" className="btn add-btn" onClick={addTask} aria-label={t("addTaskLabel")}>
          +
        </button>
      </div>

      <div className="options-row">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label={t("priorityLabel")}
        >
          <option value="high">{t("prioOpt_high")}</option>
          <option value="medium">{t("prioOpt_medium")}</option>
          <option value="low">{t("prioOpt_low")}</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label={t("categoryLabel")}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {catLabel(c)}
            </option>
          ))}
        </select>
      </div>

      {category === "Other" && (
        <div className="input-area">
          <input
            type="text"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder={lang === "id" ? "Ketik kategorimu..." : "Type your category..."}
            aria-label={t("categoryLabel")}
            maxLength={20}
          />
        </div>
      )}

      <div className="chips">
        {["All", ...allCategories].map((c) => (
          <button key={c} type="button" aria-pressed={activeFilter === c} onClick={() => setFilter(c)}>
            {c === "All" ? t("filterAll") : catLabel(c)}
          </button>
        ))}
      </div>

      <div className="box grow">
        <div className="box-title">
          <span>{t("allTasks")}</span>
        </div>
        <ul className="task-list">
          {shown.length === 0 ? (
            <li className="empty-msg">{tasks.length === 0 ? t("noTasks") : t("noTasksCat")}</li>
          ) : (
            shown.map((task) => (
              <Row
                key={task.id}
                task={task}
                onToggle={() => toggleTask(task.id)}
                onDelete={() => deleteTask(task)}
                onSave={(changes) => editTask(task.id, changes)}
                leaving={removingId === task.id}
              />
            ))
          )}
        </ul>
      </div>
    </>
  );
}