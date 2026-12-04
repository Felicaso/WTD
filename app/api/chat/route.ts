import { NextResponse } from "next/server";

type Lang = "en" | "id";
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

const CAT: Record<Lang, Record<string, string>> = {
  en: { School: "School", Home: "Home", Personal: "Personal", Other: "Other" },
  id: { School: "Sekolah", Home: "Rumah", Personal: "Pribadi", Other: "Lainnya" },
};
const PRIO: Record<Lang, Record<Priority, string>> = {
  en: { high: "high", medium: "medium", low: "low" },
  id: { high: "tinggi", medium: "sedang", low: "rendah" },
};

// pick the English or Indonesian text
const L = (lang: Lang, en: string, id: string) => (lang === "id" ? id : en);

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

function describe(t: Task, lang: Lang): string {
  const p = t.priority ?? "medium";
  const c = t.category ?? "Other";
  const cat = CAT[lang][c] ?? c;
  return L(lang, `"${t.text}" (${PRIO.en[p]} priority, ${cat})`, `"${t.text}" (prioritas ${PRIO.id[p]}, ${cat})`);
}

function nextTaskReply(tasks: Task[], today: string, lang: Lang): string {
  if (tasks.length === 0)
    return L(
      lang,
      "You have no tasks yet. Add one in the Task tab with a due date, and I'll tell you what to do first.",
      "Kamu belum punya tugas. Tambahkan satu di tab Tugas lengkap dengan tanggalnya, lalu aku akan bilang mana yang dikerjakan dulu."
    );

  const pending = pendingTasks(tasks);
  if (pending.length === 0)
    return L(
      lang,
      "You finished all your tasks! Take a break, or add a new one.",
      "Semua tugasmu sudah selesai! Istirahatlah, atau tambahkan tugas baru."
    );

  const overdue = pending.filter((t) => t.dueDate !== null && t.dueDate < today);

  if (overdue.length > 0) {
    const first = overdue[0];
    const more =
      overdue.length > 1
        ? L(
            lang,
            ` You have ${overdue.length} overdue tasks, but take them one at a time.`,
            ` Kamu punya ${overdue.length} tugas terlambat, tapi kerjakan satu per satu.`
          )
        : "";
    return L(
      lang,
      `First, a late one: ${describe(first, lang)} was due on ${first.dueDate}.${more} Start the focus timer for just 10 minutes on it. Starting is the hardest part!`,
      `Pertama, yang terlambat: ${describe(first, lang)} jatuh tempo pada ${first.dueDate}.${more} Mulai timer fokus hanya 10 menit untuk tugas ini. Memulai adalah bagian tersulit!`
    );
  }

  const first = pending[0];
  let when = "";
  if (first.dueDate === today) when = L(lang, " It is due today.", " Jatuh tempo hari ini.");
  else if (first.dueDate)
    when = L(lang, ` It is due on ${first.dueDate}.`, ` Jatuh tempo pada ${first.dueDate}.`);
  const after =
    pending.length > 1
      ? L(lang, ` After that: "${pending[1].text}".`, ` Setelah itu: "${pending[1].text}".`)
      : "";
  return L(
    lang,
    `Your next task is ${describe(first, lang)}.${when} Start the focus timer for 25 minutes, then take a break.${after}`,
    `Tugas berikutnya: ${describe(first, lang)}.${when} Mulai timer fokus 25 menit, lalu istirahat.${after}`
  );
}

function progressReply(tasks: Task[], lang: Lang): string {
  if (tasks.length === 0)
    return L(
      lang,
      "You have no tasks yet, so you're at a fresh start. Add one and let's begin!",
      "Kamu belum punya tugas, jadi ini awal yang baru. Tambahkan satu dan mari mulai!"
    );

  const done = tasks.filter((t) => t.completed).length;
  const left = tasks.length - done;
  const percent = Math.round((done / tasks.length) * 100);
  const count = L(
    lang,
    `You finished ${done} of ${tasks.length} tasks (${percent}%).`,
    `Kamu sudah menyelesaikan ${done} dari ${tasks.length} tugas (${percent}%).`
  );

  if (done === tasks.length)
    return L(lang, `${count} Everything is done. Amazing work! 🎉`, `${count} Semuanya selesai. Luar biasa! 🎉`);
  if (percent >= 50)
    return L(
      lang,
      `${count} More than half is done, great job! ${left} to go.`,
      `${count} Lebih dari setengah sudah selesai, kerja bagus! Tinggal ${left} lagi.`
    );
  if (done > 0)
    return L(
      lang,
      `${count} You've already started, and that's the hardest part. ${left} to go, one at a time.`,
      `${count} Kamu sudah mulai, dan itu bagian tersulit. Tinggal ${left} lagi, satu per satu.`
    );
  return L(
    lang,
    `${count} You haven't finished one yet, and that's okay. Pick the smallest task and try 10 minutes on it.`,
    `${count} Kamu belum menyelesaikan satu pun, dan tidak apa-apa. Pilih tugas terkecil dan coba 10 menit.`
  );
}

function finishedReply(tasks: Task[], today: string, lang: Lang): string {
  const pending = pendingTasks(tasks);
  if (pending.length === 0)
    return L(
      lang,
      "Nice work! 🎉 That was your last task. Take a proper break, you earned it.",
      "Kerja bagus! 🎉 Itu tugas terakhirmu. Istirahatlah yang cukup, kamu pantas mendapatkannya."
    );
  const first = pending[0];
  const overdue = first.dueDate !== null && first.dueDate < today;
  return L(
    lang,
    `Nice work! 🎉 Take a short break first. When you're ready, your next ${overdue ? "late " : ""}task is "${first.text}".`,
    `Kerja bagus! 🎉 Istirahat sebentar dulu. Kalau sudah siap, tugas ${overdue ? "terlambat " : ""}berikutnya adalah "${first.text}".`
  );
}

function dummyReply(text: string, turn: number, tasks: Task[], today: string, lang: Lang): string {
  const t = text.toLowerCase();

  if (/(emergency|danger|hurt|accident|darurat|bahaya|terluka|kecelakaan)/.test(t))
    return L(
      lang,
      "If you or someone else is in danger, contact your local emergency services right away. Tell me after you're safe and we'll work out what's next.",
      "Jika kamu atau orang lain dalam bahaya, segera hubungi layanan darurat setempat (di Indonesia: 112). Kabari aku setelah kamu aman, lalu kita pikirkan langkah selanjutnya."
    );
  if (/\b(hi|hello|hey|halo|hai|hei)\b/.test(t))
    return L(
      lang,
      "Hello! Ask me what to do next, or how you're doing, and I'll check your tasks.",
      "Halo! Tanyakan apa yang harus dikerjakan selanjutnya, atau bagaimana kemajuanmu, dan aku akan cek tugasmu."
    );
  if (/(who are you|your name|siapa kamu|siapa namamu|namamu)/.test(t))
    return L(
      lang,
      "I'm Verity. I help people work out what to do next.",
      "Aku Verity. Aku membantu orang menentukan langkah selanjutnya."
    );
  if (/(how am i doing|progress|how many|how far|kemajuan|perkembangan|berapa banyak|sudah berapa)/.test(t))
    return progressReply(tasks, lang);
  if (
    /(i finished|i did it|i completed|i'm done|im done|done with|just finished|aku selesai|saya selesai|sudah selesai|udah selesai|selesai mengerjakan)/.test(
      t
    )
  )
    return finishedReply(tasks, today, lang);
  if (/(overdue|late|behind|missed|terlambat|telat|tertinggal)/.test(t)) {
    const late = pendingTasks(tasks).filter((x) => x.dueDate !== null && x.dueDate < today);
    if (late.length === 0)
      return L(
        lang,
        "Good news: nothing is overdue right now. Keep it up!",
        "Kabar baik: tidak ada yang terlambat sekarang. Pertahankan ya!"
      );
    return L(
      lang,
      `You have ${late.length} overdue ${late.length === 1 ? "task" : "tasks"}. Start with ${describe(late[0], lang)}. Just 10 minutes, then see how you feel.`,
      `Kamu punya ${late.length} tugas terlambat. Mulai dari ${describe(late[0], lang)}. Cukup 10 menit, lalu lihat bagaimana rasanya.`
    );
  }
  if (
    /(next|start|task|to-do|todo|due|tomorrow|first step|where to begin|selanjutnya|berikutnya|mulai|tugas|jatuh tempo|besok|harus|langkah pertama)/.test(
      t
    )
  )
    return nextTaskReply(tasks, today, lang);
  if (/(break|rest|can't focus|cant focus|distract|bored|istirahat|rehat|susah fokus|tidak bisa fokus|bosan)/.test(t))
    return L(
      lang,
      "Take a 5 minute break: stand up, drink some water and look away from the screen. Then try the 10 minute focus timer. Short rounds are easier than a long push.",
      "Istirahat 5 menit: berdiri, minum air, dan alihkan pandangan dari layar. Lalu coba timer fokus 10 menit. Putaran singkat lebih mudah daripada memaksa lama."
    );
  if (/(sad|stress|anxious|tired|overwhelmed|angry|sedih|stres|cemas|capek|lelah|kewalahan|marah)/.test(t))
    return L(
      lang,
      "That sounds hard. Next step: take 5 minutes to breathe and drink some water. Then pick just one small task. You don't have to do everything today.",
      "Kedengarannya berat. Langkah selanjutnya: tarik napas dan minum air selama 5 menit. Lalu pilih satu tugas kecil saja. Kamu tidak harus menyelesaikan semuanya hari ini."
    );
  if (/(school|exam|homework|study|sekolah|ujian|belajar)/.test(t))
    return L(
      lang,
      "Add each school task in the Task tab with its due date, then ask me what to do next.",
      "Tambahkan setiap tugas sekolah di tab Tugas lengkap dengan tanggalnya, lalu tanya aku apa yang harus dikerjakan selanjutnya."
    );

  const generic = [
    L(
      lang,
      "Thanks for telling me. Can you say in one sentence what you want to happen?",
      "Terima kasih sudah cerita. Bisa kamu jelaskan dalam satu kalimat apa yang kamu inginkan?"
    ),
    L(
      lang,
      "Let's make it smaller. What is one thing you could finish in the next 10 minutes?",
      "Mari kita kecilkan. Apa satu hal yang bisa kamu selesaikan dalam 10 menit ke depan?"
    ),
    L(
      lang,
      'Try asking me "What should I do next?" or "How am I doing?".',
      'Coba tanya aku "Apa yang harus kulakukan?" atau "Bagaimana kemajuanku?".'
    ),
  ];
  return generic[turn % generic.length];
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages: Msg[];
      tasks?: Task[];
      today?: string;
      lang?: Lang;
    };
    const { messages, tasks = [], today = "" } = body;
    const lang: Lang = body.lang === "id" ? "id" : "en";

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "No messages" }, { status: 400 });
    }

    const last = messages[messages.length - 1].content;
    const turn = messages.filter((m) => m.role === "user").length;

    await new Promise((r) => setTimeout(r, 800)); // fake thinking time

    return NextResponse.json({ reply: dummyReply(last, turn, tasks, today, lang) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}