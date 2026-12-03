import { NextResponse } from "next/server";

type Msg = { role: "user" | "assistant"; content: string };
type Task = {
  text: string;
  dueDate: string | null;
  completed: boolean;
  priority?: "high" | "medium" | "low";
  category?: string;
};

const RANK = { high: 0, medium: 1, low: 2 };

function taskAdvice(tasks: Task[], today: string): string {
  if (tasks.length === 0)
    return "You have no tasks yet. Add one in the Task tab with a due date, and I'll tell you what to do first.";

  const pending = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const da = a.dueDate ?? "9999-99-99";
      const db = b.dueDate ?? "9999-99-99";
      if (da !== db) return da.localeCompare(db);
      return RANK[a.priority ?? "medium"] - RANK[b.priority ?? "medium"];
    });

  if (pending.length === 0) return "You finished all your tasks! Take a break, or add a new one.";

  const first = pending[0];
  let when = "";
  if (first.dueDate) {
    if (first.dueDate < today) when = " It is already overdue.";
    else if (first.dueDate === today) when = " It is due today.";
    else when = ` It is due on ${first.dueDate}.`;
  }
  const info = ` (${first.priority ?? "medium"} priority, ${first.category ?? "Other"})`;
  const after = pending.length > 1 ? ` After that: "${pending[1].text}".` : "";
  return `Your next task is "${first.text}"${info}.${when} Start the focus timer on the Home screen for 25 minutes, then take a break.${after}`;
}

function dummyReply(text: string, turn: number, tasks: Task[], today: string): string {
  const t = text.toLowerCase();

  if (/(emergency|danger|hurt|accident)/.test(t))
    return "If you or someone else is in danger, contact your local emergency services right away. Tell me after you're safe and we'll work out what's next.";
  if (/\b(hi|hello|hey)\b/.test(t))
    return "Hello! Ask me what to do next and I'll check your tasks.";
  if (t.includes("who are you") || t.includes("your name"))
    return "I'm Verity. I help people work out what to do next.";
  if (/(next|start|task|to-do|todo|due|tomorrow|first step)/.test(t))
    return taskAdvice(tasks, today);
  if (/(sad|stress|anxious|tired|overwhelmed|angry)/.test(t))
    return "That sounds hard. Next step: take 5 minutes to breathe and drink some water. Then tell one person you trust how you feel.";
  if (/(school|exam|homework|study)/.test(t))
    return "Add each school task in the Task tab with its due date, then ask me what to do next.";

  const generic = [
    "Thanks for telling me. Can you say in one sentence what you want to happen?",
    "Let's make it smaller. What is one thing you could finish in the next 10 minutes?",
    "Try adding it as a task, then ask me what to do next.",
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