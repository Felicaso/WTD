"use client";

import { useEffect, useRef, useState } from "react";
import "./verity.css";

type Msg = { role: "user" | "assistant"; content: string };

const GREETING =
  "Hello, it's me, Verity! Tell me where you are right now and I'll help you figure out what to do next.";
const SUGGESTIONS = ["I don't know what to do next", "Help me pick a first step", "Who are you?"];

export default function Verity() {
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: GREETING }]);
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
      // skip the greeting: the API conversation must start with a user message
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1) }),
      });
      if (!res.ok) throw new Error("Request failed");
      const { reply } = await res.json();
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...next,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="phone">
      <header>
        <h1 className="logo">
          VERITY<sup>TM</sup>
        </h1>
        <div className="face" aria-hidden="true">
          <i></i>
        </div>
      </header>

      <div id="log" ref={logRef} aria-live="polite">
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
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => send(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(text)}
          placeholder="What are you stuck on?"
          aria-label="Message Verity"
        />
        <button className="send" type="button" aria-label="Send" onClick={() => send(text)}>
          &#10148;
        </button>
      </div>
    </main>
  );
}