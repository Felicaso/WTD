"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "./lang";
import { dateKey, type Task } from "./Tasks";

type Msg = { role: "user" | "assistant"; content: string };

export default function Verity({ tasks }: { tasks: Task[] }) {
  const { t, lang } = useLang();
  // the greeting is shown separately so it changes when the language changes
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, loading]);

  async function send(value: string) {
    const content = value.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setText("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next,
          tasks,
          today: dateKey(new Date()),
          lang,
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      const { reply } = await res.json();
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...next, { role: "assistant", content: t("chatError") }]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [t("sug1"), t("sug2"), t("sug3")];

  return (
    <>
      <div className="chat-log" ref={logRef} aria-live="polite">
        <div className="msg verity">{t("chatGreeting")}</div>
        {messages.map((m, i) => (
          <div key={i} className={"msg " + (m.role === "user" ? "me" : "verity")}>
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="msg verity typing">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </div>

      <div className="chips">
        {suggestions.map((s) => (
          <button key={s} type="button" onClick={() => send(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="chat-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(text)}
          placeholder={t("chatPlaceholder")}
          aria-label={t("chatInputLabel")}
        />
        <button type="button" className="btn" aria-label={t("sendLabel")} onClick={() => send(text)}>
          &#10148;
        </button>
      </div>
    </>
  );
}