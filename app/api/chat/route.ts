import { NextResponse } from "next/server";

type Msg = { role: "user" | "assistant"; content: string };

function dummyReply(text: string, turn: number): string {
  const t = text.toLowerCase();

  if (/\b(hi|hello|hey)\b/.test(t))
    return "Hello! Tell me what's going on and I'll help you find your next step.";

  if (t.includes("who are you") || t.includes("your name"))
    return "I'm Verity. I help people work out what to do next.";

  if (t.includes("first step") || t.includes("don't know") || t.includes("dont know"))
    return "No problem. Tell me two things: 1) What is the situation? 2) What would a good result look like? Then I'll suggest one small step for today.";

  if (/(school|exam|homework|study|class|assignment)/.test(t))
    return "Next step: write down every task you have, then pick the one with the nearest deadline. Spend 25 minutes on only that task, then take a 5 minute break.";

  if (/(job|work|career|interview|cv|resume)/.test(t))
    return "Next step: write down the one job or role you want most. Then spend 20 minutes updating your CV for it, and tomorrow send one application.";

  if (/(money|broke|budget|save|saving)/.test(t))
    return "Next step: list what you earn and what you spend this month on one page. Once you can see it, circle the one expense you can cut first.";

  if (/(sad|stress|stressed|anxious|tired|overwhelmed|angry)/.test(t))
    return "That sounds hard. Next step: take 5 minutes to breathe and drink some water. Then tell one person you trust how you feel. If it keeps getting worse, talk to a counselor or a doctor.";

  if (/(emergency|danger|hurt|help me now|accident)/.test(t))
    return "If you or someone else is in danger, contact your local emergency services right away. Tell me after you're safe and we'll work out what's next.";

  const generic = [
    "Thanks for telling me. Can you say in one sentence what you want to happen?",
    "Next step: write down the problem in one sentence. Clear words make the answer easier to find.",
    "Let's make it smaller. What is one thing you could finish in the next 10 minutes?",
  ];
  return generic[turn % generic.length];
}

export async function POST(req: Request) {
  try {
    const { messages } = (await req.json()) as { messages: Msg[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "No messages" }, { status: 400 });
    }

    const last = messages[messages.length - 1].content;
    const turn = messages.filter((m) => m.role === "user").length;

    // fake thinking time so the typing dots show
    await new Promise((r) => setTimeout(r, 800));

    return NextResponse.json({ reply: dummyReply(last, turn) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}