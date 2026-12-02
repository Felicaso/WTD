"use client";

import { useState } from "react";

export type Task = {
  id: number;
  text: string;
  dueDate: string | null; // "YYYY-MM-DD"
  completed: boolean;
};

export function dateKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function Row({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete?: () => void;
}) {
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
      </div>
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

  function addTask() {
    const value = text.trim();
    if (!value) {
      alert("Please enter a task!");
      return;
    }
    setTasks((prev) => [
      ...prev,
      { id: Date.now(), text: value, dueDate: date || null, completed: false },
    ]);
    setText("");
    setDate("");
  }

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function deleteTask(task: Task) {
    if (confirm(`Are you sure you want to delete "${task.text}"?`)) {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    }
  }

  const sorted = [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  });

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

      <div className="box grow">
        <div className="box-title">
          <span>All tasks ༼ つ ◕_◕ ༽つ</span>
        </div>
        <ul className="task-list">
          {sorted.length === 0 ? (
            <li className="empty-msg">No tasks yet. Add one above!</li>
          ) : (
            sorted.map((task) => (
              <Row
                key={task.id}
                task={task}
                onToggle={() => toggleTask(task.id)}
                onDelete={() => deleteTask(task)}
              />
            ))
          )}
        </ul>
      </div>
    </>
  );
}