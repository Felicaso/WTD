import { NextResponse } from "next/server";

type Msg = { role: "user" | "assistant"; content: string };
type Priority = "high" | "medium" | "low";
type Task = {
  text: string;
  dueDate: string | null;
  completed: boolean;
  priority?: Priority;
  category?: string;
};

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

// unfinished tasks, most urgent first: earliest date, then highest priority
function pendingTasks(tasks: Task[]): Task[] {
  return tasks
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const da = a.dueDate ?? "9999-99-99";
      const db = b.dueDate ?? "9999-99-99";
      if (da !== db) return da.localeCompare(db);
      return RANK[a.priority ?? "medium"] - RANK[b.priority ?? "medium"];
    });
}

function describe(t: Task): string {
  return `"${t.text}" (${t.priority ?? "medium"} priority, ${t.category ?? "Other"})`;
}

function nextTaskReply(tasks: Task[], today: string): string {
  if (tasks.length === 0)
    return "You have no tasks yet. Add one in the Task tab with a due date, and I'll tell you what to do first.";

  const pending = pendingTasks(tasks);
  if (pending.length === 0) return "You finished all your tasks! Take a break, or add a new one.";

  const overdue = pending.filter((t) => t.dueDate !== null && t.dueDate < today);

  if (overdue.length > 0) {
    const first = overdue[0];
    const more = overdue.length > 1 ? ` You have ${overdue.length} overdue tasks, but take them one at a time.` : "";
    return `First, a late one: ${describe(first)} was due on ${first.dueDate}.${more} Start the focus timer for just 10 minutes on it. Starting is the hardest part!`;
  }

  const first = pending[0];
  let when = "";
  if (first.dueDate === today) when = " It is due today.";
  else if (first.dueDate) when = ` It is due on ${first.dueDate}.`;
  const after = pending.length > 1 ? ` After that: "${pending[1].text}".` : "";
  return `Your next task is ${describe(first)}.${when} Start the focus timer for 25 minutes, then take a break.${after}`;
}

function progressReply(tasks: Task[]): string {
  if (tasks.length === 0) return "You have no tasks yet, so you're at a fresh start. Add one and let's begin!";

  const done = tasks.filter((t) => t.completed).length;
  const left = tasks.length - done;
  const percent = Math.round((done / tasks.length) * 100);
  const count = `You finished ${done} of ${tasks.length} tasks (${percent}%).`;

  if (done === tasks.length) return `${count} Everything is done. Amazing work! 🎉`;
  if (percent >= 50) return `${count} More than half is done, great job! ${left} to go.`;
  if (done > 0) return `${count} You've already started, and that's the hardest part. ${left} to go, one at a time.`;
  return `${count} You haven't finished one yet, and that's okay. Pick the smallest task and try 10 minutes on it.`;
}

function finishedReply(tasks: Task[], today: string): string {
  const pending = pendingTasks(tasks);
  if (pending.length === 0) return "Nice work! 🎉 That was your last task. Take a proper break, you earned it.";
  const first = pending[0];
  const overdue = first.dueDate !== null && first.dueDate < today;
  return `Nice work! 🎉 Take a short break first. When you're ready, your next ${
    overdue ? "late " : ""
  }task is "${first.text}".`;
}

function dummyReply(text: string, turn: number, tasks: Task[], today: string): string {
  const t = text.toLowerCase();

  if (/(emergency|danger|hurt|accident)/.test(t))
    return "If you or someone else is in danger, contact your local emergency services right away. Tell me after you're safe and we'll work out what's next.";
  if (/\b(hi|hello|hey)\b/.test(t))
    return "Hello! Ask me what to do next, or how you're doing, and I'll check your tasks.";
  if (t.includes("who are you") || t.includes("your name"))
    return "I'm Verity. I help people work out what to do next.";
  if (/(how am i doing|progress|how many|how far)/.test(t)) return progressReply(tasks);
  if (/(i finished|i did it|i completed|i'm done|im done|done with|just finished)/.test(t))
    return finishedReply(tasks, today);
  if (/(overdue|late|behind|missed)/.test(t)) {
    const late = pendingTasks(tasks).filter((x) => x.dueDate !== null && x.dueDate < today);
    if (late.length === 0) return "Good news: nothing is overdue right now. Keep it up!";
    return `You have ${late.length} overdue ${late.length === 1 ? "task" : "tasks"}. Start with ${describe(late[0])}. Just 10 minutes, then see how you feel.`;
  }
  if (/(next|start|task|to-do|todo|due|tomorrow|first step|where to begin)/.test(t))
    return nextTaskReply(tasks, today);
  if (/(break|rest|can't focus|cant focus|distract|bored)/.test(t))
    return "Take a 5 minute break: stand up, drink some water and look away from the screen. Then try the 10 minute focus timer. Short rounds are easier than a long push.";
  if (/(sad|stress|anxious|tired|overwhelmed|angry)/.test(t))
    return "That sounds hard. Next step: take 5 minutes to breathe and drink some water. Then pick just one small task. You don't have to do everything today.";
  if (/(school|exam|homework|study)/.test(t))
    return "Add each school task in the Task tab with its due date, then ask me what to do next.";

  const generic = [
    "Thanks for telling me. Can you say in one sentence what you want to happen?",
    "Let's make it smaller. What is one thing you could finish in the next 10 minutes?",
    "Try asking me \"What should I do next?\" or \"How am I doing?\".",
  ];
  return generic[turn % generic.length];
}

export async function POST(req: Request) {
  try {
    const { messages, tasks = [], today = "" } = (await req.json()) as {
      messages: Msg[];
      tasks: Task[];
      today: string;
    };
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "No messages" }, { status: 400 });
    }

    const last = messages[messages.length - 1].content;
    const turn = messages.filter((m) => m.role === "user").length;

    await new Promise((r) => setTimeout(r, 800)); // fake thinking time

    return NextResponse.json({ reply: dummyReply(last, turn, tasks, today) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}