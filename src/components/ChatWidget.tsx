"use client";

import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { profile } from "@/lib/data";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

type Message = { role: "user" | "assistant"; content: string };

const starterQuestions = [
  {
    en: { label: "Projects", question: "What projects has Reynaldi worked on?" },
    id: { label: "Proyek", question: "Apa saja proyek Reynaldi?" },
  },
  {
    en: { label: "Skills", question: "What are Reynaldi’s skills?" },
    id: { label: "Keahlian", question: "Apa saja keahlian Reynaldi?" },
  },
  {
    en: { label: "Experience", question: "What is Reynaldi’s work experience?" },
    id: { label: "Pengalaman", question: "Bagaimana pengalaman kerja Reynaldi?" },
  },
];

export default function ChatWidget() {
  const { locale } = useLanguage();
  const id = locale === "id";
  const reduceMotion = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [chatError, setChatError] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadPhone, setLeadPhone] = useState("");
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadMessage, setLeadMessage] = useState("");
  const [leadFallbackUrl, setLeadFallbackUrl] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const historyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const clientId = useRef("");

  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const history = historyRef.current;
    history?.scrollTo({ top: history.scrollHeight, behavior: reduceMotion ? "instant" : "smooth" });
  }, [messages, loading, chatError, open, reduceMotion]);

  useEffect(() => {
    const sessionId = window.crypto.randomUUID();
    clientId.current = sessionId;
    try {
      const savedId = window.localStorage.getItem("portfolio-chat-client-id");
      if (savedId) clientId.current = savedId;
      else window.localStorage.setItem("portfolio-chat-client-id", sessionId);
    } catch {
      // Chat still works for this page when browser storage is unavailable.
    }
  }, []);

  function closeChat() {
    setOpen(false);
    launcherRef.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    closeChat();
  }

  async function sendMessage(text: string, retry = false) {
    const content = text.trim();
    if (!content || loading || paused) return;
    const next: Message[] = retry ? messages : [...messages, { role: "user", content }];
    if (!retry) {
      setMessages(next);
      setInput("");
    }
    setChatError(false);
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12), clientId: clientId.current, locale }),
        signal: AbortSignal.timeout(32_000),
      });
      const data = await response.json();
      const paused = data?.paused === true;
      const reply = response.ok ? data?.reply : paused ? data?.message : undefined;
      if (typeof reply !== "string" || !reply.trim()) throw new Error("Chat returned no reply");

      if (paused) setPaused(true);
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
    } catch {
      setChatError(true);
    } finally {
      setLoading(false);
    }
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function retryLastMessage() {
    const lastMessage = messages.at(-1);
    if (lastMessage?.role === "user") void sendMessage(lastMessage.content, true);
  }

  async function sendLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = leadPhone.trim();
    if (!phone || !leadConsent || leadLoading) return;
    setLeadLoading(true);
    setLeadMessage("");
    setLeadFallbackUrl("");
    try {
      const response = await fetch("/api/openwa/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, consent: leadConsent, submissionId: window.crypto.randomUUID() }),
      });
      const data = await response.json();
      setLeadMessage(data.message || (id ? "Permintaan belum bisa diproses." : "Your request couldn't be processed."));
      setLeadFallbackUrl(data.fallbackUrl || "");
      if (response.ok) {
        setLeadPhone("");
        setLeadConsent(false);
      }
    } catch {
      setLeadMessage(id
        ? "WhatsApp otomatis sedang mengalami kendala. Silakan hubungi Reynaldi lewat bagian Contact di situs ini."
        : "WhatsApp automation is unavailable. Please contact Reynaldi through the Contact section of this site.");
      setLeadFallbackUrl(`mailto:${profile.email}`);
    } finally {
      setLeadLoading(false);
    }
  }

  return (
    <div className="chat-widget" onKeyDown={onKeyDown}>
      {open && (
        <section className="chat-panel" id="portfolio-assistant" role="dialog" aria-labelledby="portfolio-assistant-title">
          <header className="chat-header">
            <div className="chat-avatar" aria-hidden="true">R</div>
            <div className="chat-heading">
              <strong id="portfolio-assistant-title">{id ? "Asisten virtual Reynaldi" : "Reynaldi’s virtual assistant"}</strong>
            </div>
            <button ref={closeRef} className="chat-close" type="button" onClick={closeChat} aria-label={id ? "Tutup chat" : "Close chat"}>×</button>
          </header>
          <div className="chat-history" ref={historyRef} role="log" aria-label={id ? "Percakapan" : "Conversation"}>
            <div className="chat-bubble assistant-bubble">
              {id
                ? "Halo! Saya asisten virtual Reynaldi. Saya bisa membantu menjawab pertanyaan tentang proyek, keahlian, dan pengalamannya."
                : "Hi! I’m Reynaldi’s virtual assistant. I can answer questions about his projects, skills, and experience."}
            </div>
            {messages.length === 0 && (
              <div className="chat-starters" role="group" aria-label={id ? "Saran pertanyaan" : "Suggested questions"}>
                {starterQuestions.map((starter) => {
                  const { label, question } = starter[locale];
                  return (
                    <button key={label} type="button" onClick={() => void sendMessage(question)} disabled={loading}>
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
            {messages.map((message, index) => (
              <div key={`${index}-${message.role}`} className={`chat-bubble ${message.role === "user" ? "user-bubble" : "assistant-bubble"}`}>
                {message.content}
              </div>
            ))}
            {loading && <div className="chat-bubble assistant-bubble chat-typing">{id ? "Sedang mengetik…" : "Typing…"}</div>}
            {chatError && (
              <div className="chat-retry" role="status">
                <span>{id ? "Belum ada balasan." : "A reply didn’t come through."}</span>
                <button type="button" onClick={retryLastMessage}>{id ? "Coba lagi" : "Try again"}</button>
              </div>
            )}
          </div>
          <form className="chat-form" onSubmit={send}>
            <label className="sr-only" htmlFor="chat-message">{id ? "Tulis pesan" : "Write a message"}</label>
            <input id="chat-message" value={input} onChange={(event) => setInput(event.target.value)} maxLength={1200} disabled={paused} placeholder={paused ? (id ? "Batas chat hari ini tercapai" : "Daily chat limit reached") : id ? "Tulis pertanyaan…" : "Ask a question…"} autoComplete="off" />
            <button type="submit" disabled={!input.trim() || loading || paused} aria-label={id ? "Kirim pesan" : "Send message"}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 4 16 8-16 8 3-8-3-8Zm3 8h13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </form>
          <button className="chat-lead-toggle" type="button" aria-expanded={leadOpen} aria-controls={leadOpen ? "chat-whatsapp" : undefined} onClick={() => setLeadOpen((value) => !value)}>
            {leadOpen
              ? (id ? "Tutup formulir WhatsApp" : "Close WhatsApp form")
              : (id ? "Minta dihubungi via WhatsApp" : "Request a WhatsApp follow-up")}
          </button>
          {leadOpen && (
            <form className="chat-lead-form" id="chat-whatsapp" onSubmit={sendLead}>
              <label className="sr-only" htmlFor="lead-whatsapp-number">{id ? "Nomor WhatsApp" : "WhatsApp number"}</label>
              <input
                id="lead-whatsapp-number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={24}
                value={leadPhone}
                onChange={(event) => setLeadPhone(event.target.value)}
                placeholder={id ? "Contoh: 081234567890" : "Example: +6281234567890"}
                required
              />
              <label className="chat-lead-consent">
                <input type="checkbox" checked={leadConsent} onChange={(event) => setLeadConsent(event.target.checked)} />
                <span>{id
                  ? "Saya setuju menerima satu pesan sapaan. Nomor dikirim ke OpenWA untuk pengiriman dan dapat tercatat pada riwayat WhatsApp/OpenWA."
                  : "I agree to receive one greeting. My number will be sent to OpenWA and may appear in WhatsApp/OpenWA message history."}</span>
              </label>
              <button type="submit" disabled={!leadPhone.trim() || !leadConsent || leadLoading}>
                {leadLoading ? (id ? "Mengirim…" : "Sending…") : (id ? "Kirim pesan sapaan" : "Send greeting")}
              </button>
              {leadMessage && <p className="chat-lead-status" role="status">{leadMessage}{leadFallbackUrl ? <> <a href={leadFallbackUrl}>{id ? "Hubungi manual" : "Contact manually"}</a></> : null}</p>}
            </form>
          )}
          <p className="chat-caption">{id ? "Asisten portofolio · Jangan kirim info sensitif" : "Portfolio assistant · Don’t share sensitive info"}</p>
        </section>
      )}
      <button ref={launcherRef} className="chat-launcher" type="button" onClick={open ? closeChat : () => setOpen(true)} aria-expanded={open} aria-controls={open ? "portfolio-assistant" : undefined} aria-label={open ? (id ? "Tutup chat" : "Close chat") : (id ? "Buka chat" : "Open chat")}>
        {open ? <span aria-hidden="true">×</span> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8.2 8.2 0 0 1-3.5-.8L4 20l1.3-4A7.4 7.4 0 0 1 5 12a7.5 7.5 0 1 1 15-.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>}
      </button>
    </div>
  );
}
