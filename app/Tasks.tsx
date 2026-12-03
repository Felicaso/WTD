"use client";

import { useState } from "react";

export type Priority = "high" | "medium" | "low";

export type Task = {
  id: number;
  text: string;
  dueDate: string | null; // "YYYY-MM-DD"
  completed: boolean;
  priority: Priority;
  category: string;
  completedOn: string | null; // day it was finished, used for the streak
};

export const CATEGORIES = ["School", "Home", "Personal", "Other"];

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
const PRIORITY_LABEL: Record<Priority, string> = {
  high: "🔴 High",
  medium: "🟡 Medium",
  low: "🔵 Low",
};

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
}: {
  task: Task;
  onToggle: () => void;
  onDelete?: () => void;
  onSave?: (changes: Partial<Task>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(task.text);
  const [date, setDate] = useState(task.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [category, setCategory] = useState(task.category);

  function startEdit() {
    setText(task.text);
    setDate(task.dueDate ?? "");
    setPriority(task.priority);
    setCategory(task.category);
    setEditing(true);
  }

  function save() {
    const value = text.trim();
    if (!value) {
      alert("The task name can't be empty!");
      return;
    }
    onSave?.({ text: value, dueDate: date || null, priority, category });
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
            aria-label="Task name"
            autoFocus
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Due date"
          />
          <div className="edit-row">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              aria-label="Priority"
            >
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🔵 Low</option>
            </select>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="edit-row">
            <button type="button" className="btn" onClick={save}>
              Save
            </button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={"task-item" + (task.completed ? " completed" : "")}>
      <button
        type="button"
        className={"checkbox" + (task.completed ? " checked" : "")}
        onClick={onToggle}
        aria-label={task.completed ? "Mark as not done" : "Mark as done"}
      />
      <div className="task-content">
        <span className="task-text">{task.text}</span>
        {task.dueDate && (
          <span className="task-date">
            due {new Date(task.dueDate + "T00:00:00").toLocaleDateString()}
          </span>
        )}
        <div className="badges">
          <span className={"badge " + task.priority}>{PRIORITY_LABEL[task.priority]}</span>
          <span className="badge">{task.category}</span>
        </div>
      </div>
      {onSave && (
        <button type="button" className="edit-btn" onClick={startEdit} title="Edit task" aria-label="Edit task">
          ✏️
        </button>
      )}
      {onDelete && (
        <button type="button" className="delete-btn" onClick={onDelete} title="Delete task">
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
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [filter, setFilter] = useState("All");

  function addTask() {
    const value = text.trim();
    if (!value) {
      alert("Please enter a task!");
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
        category,
        completedOn: null,
      },
    ]);
    setText("");
    setDate("");
  }

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((t) => (t.id === id ? toggleDone(t) : t)));
  }

  function editTask(id: number, changes: Partial<Task>) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  }

  function deleteTask(task: Task) {
    if (confirm(`Are you sure you want to delete "${task.text}"?`)) {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    }
  }

  const shown = sortTasks(tasks).filter((t) => filter === "All" || t.category === filter);

  return (
    <>
      <div className="input-area">
        <input
          type="text"
          placeholder="New task..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          aria-label="New task"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Due date"
        />
        <button type="button" className="btn add-btn" onClick={addTask} aria-label="Add task">
          +
        </button>
      </div>

      <div className="options-row">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label="Priority"
        >
          <option value="high">🔴 High priority</option>
          <option value="medium">🟡 Medium priority</option>
          <option value="low">🔵 Low priority</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="chips">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="box grow">
        <div className="box-title">
          <span>All tasks ༼ つ ◕_◕ ༽つ</span>
        </div>
        <ul className="task-list">
          {shown.length === 0 ? (
            <li className="empty-msg">
              {tasks.length === 0 ? "No tasks yet. Add one above!" : "No tasks in this category."}
            </li>
          ) : (
            shown.map((task) => (
              <Row
                key={task.id}
                task={task}
                onToggle={() => toggleTask(task.id)}
                onDelete={() => deleteTask(task)}
                onSave={(changes) => editTask(task.id, changes)}
              />
            ))
          )}
        </ul>
      </div>
    </>
  );
}