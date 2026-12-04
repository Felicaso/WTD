"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "id";

const EN = {
  // home
  tagline: "your personal helper friend",
  loadingDate: "Loading date...",
  greeting: "HI NOT LAZY!",
  subtext: "Ready to start ur tasks?",
  streak: "🔥 {n} day streak",
  streakHint: " – finish a task today to start one!",
  reminderTitle: "REMINDER (*/ω＼*)",
  nothingTomorrow: "Nothing due tomorrow! (¬‿¬)",
  tomorrowOne: "Hey! you have a task due tomorrow",
  tomorrowMany: "Hey! you have {n} tasks due tomorrow",
  todayWork: "Today's work:╰(*°▽°*)╯",
  nothingToday: "Nothing due today!",
  tasksCompleted: "Tasks Completed",
  addTaskBtn: "+ Add Task",
  navHome: "Home",
  navTask: "Task",
  navAi: "AI Friend",
  toDark: "Switch to dark mode",
  toLight: "Switch to light mode",
  switchLang: "Ganti ke Bahasa Indonesia",

  // tasks
  taskNamePlaceholder: "New task...",
  taskNameLabel: "Task name",
  dueDateLabel: "Due date",
  priorityLabel: "Priority",
  categoryLabel: "Category",
  addTaskLabel: "Add task",
  enterTask: "Please enter a task!",
  nameEmpty: "The task name can't be empty!",
  confirmDelete: 'Are you sure you want to delete "{name}"?',
  allTasks: "All tasks ༼ つ ◕_◕ ༽つ",
  noTasks: "No tasks yet. Add one above!",
  noTasksCat: "No tasks in this category.",
  filterAll: "All",
  save: "Save",
  cancel: "Cancel",
  editTask: "Edit task",
  deleteTask: "Delete task",
  markDone: "Mark as done",
  markUndone: "Mark as not done",
  due: "due {date}",
  priority_high: "🔴 High",
  priority_medium: "🟡 Medium",
  priority_low: "🔵 Low",
  prioOpt_high: "🔴 High priority",
  prioOpt_medium: "🟡 Medium priority",
  prioOpt_low: "🔵 Low priority",
  cat_School: "School",
  cat_Home: "Home",
  cat_Personal: "Personal",
  cat_Other: "Other",

  // timer
  timerTitle: "Focus timer ⏱️",
  noTaskYet: "no task yet",
  workOn: "Work on: {task}",
  timeUp: "Time's up! Take a 5 minute break 🎉",
  minShort: "{m} min",
  start: "Start",
  pause: "Pause",
  resume: "Resume",
  reset: "Reset",
  timerNotifTitle: "Time's up! ⏱️",
  timerNotifBody: "Focus time is over. Take a 5 minute break!",

  // reminders
  overdueCount: "{n} overdue",
  dueTodayCount: "{n} due today",
  lateLabel: "Late: ",
  nextLabel: "Next: ",
  viewTasks: "View tasks",
  closeReminder: "Close reminder",

  // celebration
  cheer1: "Nice work!",
  cheer2: "You did it!",
  cheer3: "One down, keep going!",
  cheer4: "Look at you go!",
  cheer5: "That's how it's done!",
  cheerAll: "ALL tasks done! Take a real break, you earned it!",
  youFinished: "You finished “{task}”",
  verityCheer: "🎉 Verity: {cheer}",

  // notifications
  notifOn: "Turn notifications off",
  notifOff: "Turn notifications on",
  notifTitleOn: "Notifications on",
  notifTitleOff: "Notifications off",
  notifUnsupported: "This browser can't show notifications.",
  notifIsOff: "Notifications are off.",
  notifIsOn: "Notifications are on! You'll get a daily reminder and a timer alert.",
  notifBlocked: "Blocked. Allow notifications for this site in your browser settings.",
  notifDailyTitle: "Verity ⏰",
  notifStart: "{parts}. Start with: {task}",

  // week chart
  weekTitle: "This week 📊",
  weekOne: "1 task done",
  weekMany: "{n} tasks done",
  weekAria: "Tasks finished in the last 7 days: {list}",

  // chat
  chatGreeting:
    "Hello, it's me, Verity! Tell me where you are right now and I'll help you figure out what to do next.",
  sug1: "What should I do next?",
  sug2: "How am I doing?",
  sug3: "I need a break",
  chatPlaceholder: "What are you stuck on?",
  chatInputLabel: "Message Verity",
  sendLabel: "Send",
  chatError: "Something went wrong. Please try again.",
};

export type Key = keyof typeof EN;
type Dict = { [K in Key]: string };

const ID: Dict = {
  // home
  tagline: "teman penolong pribadimu",
  loadingDate: "Memuat tanggal...",
  greeting: "HI NOT LAZY!",
  subtext: "Siap mulai tugasmu?",
  streak: "🔥 Beruntun {n} hari",
  streakHint: " – selesaikan satu tugas hari ini untuk memulai!",
  reminderTitle: "PENGINGAT (*/ω＼*)",
  nothingTomorrow: "Tidak ada tugas untuk besok! (¬‿¬)",
  tomorrowOne: "Hei! kamu punya satu tugas yang jatuh tempo besok",
  tomorrowMany: "Hei! kamu punya {n} tugas yang jatuh tempo besok",
  todayWork: "Tugas hari ini:╰(*°▽°*)╯",
  nothingToday: "Tidak ada tugas untuk hari ini!",
  tasksCompleted: "Tugas Selesai",
  addTaskBtn: "+ Tambah Tugas",
  navHome: "Beranda",
  navTask: "Tugas",
  navAi: "Teman AI",
  toDark: "Ganti ke mode gelap",
  toLight: "Ganti ke mode terang",
  switchLang: "Switch to English",

  // tasks
  taskNamePlaceholder: "Tugas baru...",
  taskNameLabel: "Nama tugas",
  dueDateLabel: "Tanggal jatuh tempo",
  priorityLabel: "Prioritas",
  categoryLabel: "Kategori",
  addTaskLabel: "Tambah tugas",
  enterTask: "Tulis tugasnya dulu ya!",
  nameEmpty: "Nama tugas tidak boleh kosong!",
  confirmDelete: 'Yakin ingin menghapus "{name}"?',
  allTasks: "Semua tugas ༼ つ ◕_◕ ༽つ",
  noTasks: "Belum ada tugas. Tambahkan satu di atas!",
  noTasksCat: "Tidak ada tugas di kategori ini.",
  filterAll: "Semua",
  save: "Simpan",
  cancel: "Batal",
  editTask: "Ubah tugas",
  deleteTask: "Hapus tugas",
  markDone: "Tandai selesai",
  markUndone: "Tandai belum selesai",
  due: "jatuh tempo {date}",
  priority_high: "🔴 Tinggi",
  priority_medium: "🟡 Sedang",
  priority_low: "🔵 Rendah",
  prioOpt_high: "🔴 Prioritas tinggi",
  prioOpt_medium: "🟡 Prioritas sedang",
  prioOpt_low: "🔵 Prioritas rendah",
  cat_School: "Sekolah",
  cat_Home: "Rumah",
  cat_Personal: "Pribadi",
  cat_Other: "Lainnya",

  // timer
  timerTitle: "Timer fokus ⏱️",
  noTaskYet: "belum ada tugas",
  workOn: "Kerjakan: {task}",
  timeUp: "Waktu habis! Istirahat 5 menit dulu 🎉",
  minShort: "{m} mnt",
  start: "Mulai",
  pause: "Jeda",
  resume: "Lanjut",
  reset: "Ulang",
  timerNotifTitle: "Waktu habis! ⏱️",
  timerNotifBody: "Waktu fokus selesai. Istirahat 5 menit dulu ya!",

  // reminders
  overdueCount: "{n} terlambat",
  dueTodayCount: "{n} jatuh tempo hari ini",
  lateLabel: "Terlambat: ",
  nextLabel: "Berikutnya: ",
  viewTasks: "Lihat tugas",
  closeReminder: "Tutup pengingat",

  // celebration
  cheer1: "Kerja bagus!",
  cheer2: "Kamu berhasil!",
  cheer3: "Satu selesai, lanjut terus!",
  cheer4: "Hebat sekali!",
  cheer5: "Begitu dong!",
  cheerAll: "SEMUA tugas selesai! Istirahatlah, kamu pantas mendapatkannya!",
  youFinished: "Kamu menyelesaikan “{task}”",
  verityCheer: "🎉 Verity: {cheer}",

  // notifications
  notifOn: "Matikan notifikasi",
  notifOff: "Nyalakan notifikasi",
  notifTitleOn: "Notifikasi menyala",
  notifTitleOff: "Notifikasi mati",
  notifUnsupported: "Browser ini tidak bisa menampilkan notifikasi.",
  notifIsOff: "Notifikasi dimatikan.",
  notifIsOn: "Notifikasi menyala! Kamu akan dapat pengingat harian dan tanda saat timer selesai.",
  notifBlocked: "Diblokir. Izinkan notifikasi untuk situs ini di pengaturan browser.",
  notifDailyTitle: "Verity ⏰",
  notifStart: "{parts}. Mulai dengan: {task}",

  // week chart
  weekTitle: "Minggu ini 📊",
  weekOne: "1 tugas selesai",
  weekMany: "{n} tugas selesai",
  weekAria: "Tugas yang selesai dalam 7 hari terakhir: {list}",

  // chat
  chatGreeting:
    "Halo, ini aku, Verity! Ceritakan kamu sedang di mana sekarang, dan aku akan bantu kamu menentukan langkah selanjutnya.",
  sug1: "Apa yang harus kulakukan?",
  sug2: "Bagaimana kemajuanku?",
  sug3: "Aku mau istirahat",
  chatPlaceholder: "Kamu lagi bingung soal apa?",
  chatInputLabel: "Kirim pesan ke Verity",
  sendLabel: "Kirim",
  chatError: "Ada yang salah. Coba lagi ya.",
};

const STRINGS: Record<Lang, Dict> = { en: EN, id: ID };

export const QUOTES: Record<Lang, string[]> = {
  en: [
    "The secret of getting ahead is getting started.",
    "Small steps still move you forward.",
    "Do it for just 10 minutes. That's all.",
    "Done is better than perfect.",
  ],
  id: [
    "Rahasia untuk maju adalah memulai.",
    "Langkah kecil tetap membawamu maju.",
    "Lakukan hanya 10 menit. Itu saja.",
    "Selesai lebih baik daripada sempurna.",
  ],
};

export const DAY_NAMES: Record<Lang, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  id: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
};

export function localeOf(lang: Lang): string {
  return lang === "id" ? "id-ID" : "en-US";
}

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  catLabel: (category: string) => string;
};

const LangContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (key) => EN[key],
  catLabel: (c) => c,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  // load the saved language (or follow the browser's language)
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("verity-lang");
    } catch {}
    if (saved === "en" || saved === "id") setLangState(saved);
    else if (navigator.language && navigator.language.toLowerCase().startsWith("id")) setLangState("id");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("verity-lang", l);
    } catch {}
  }, []);

  const t = useCallback(
    (key: Key, vars?: Record<string, string | number>) => {
      let text: string = STRINGS[lang][key] ?? EN[key] ?? key;
      if (vars) {
        for (const name of Object.keys(vars)) {
          text = text.split(`{${name}}`).join(String(vars[name]));
        }
      }
      return text;
    },
    [lang]
  );

  const catLabel = useCallback(
    (category: string) => {
      const key = `cat_${category}` as Key;
      return key in EN ? t(key) : category;
    },
    [t]
  );

  const value = useMemo(() => ({ lang, setLang, t, catLabel }), [lang, setLang, t, catLabel]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

// the EN / ID button in the header
export function LangButton() {
  const { lang, setLang, t } = useLang();
  return (
    <button
      type="button"
      className="theme-btn"
      onClick={() => setLang(lang === "en" ? "id" : "en")}
      aria-label={t("switchLang")}
      title={t("switchLang")}
      style={{ fontSize: 12, fontWeight: 700 }}
    >
      {lang === "en" ? "EN" : "ID"}
    </button>
  );
}