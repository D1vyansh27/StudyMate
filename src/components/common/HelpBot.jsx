import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { answerFor, starterTopics, topicById } from "../../data/helpBot";
import { getStorageData } from "../../utils/localStorage";

function Robot({ size = 40 }) {
  return (
    <svg className="bot-svg" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <line x1="32" y1="6" x2="32" y2="15" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle className="bot-antenna" cx="32" cy="5" r="4" fill="#ffd23f" />
      <rect x="9" y="15" width="46" height="36" rx="13" fill="#fff" />
      <rect x="14" y="21" width="36" height="24" rx="9" fill="#2a1245" />
      <ellipse className="bot-eye" cx="24" cy="32" rx="4.5" ry="5.5" fill="#00e0c6" />
      <ellipse className="bot-eye" cx="40" cy="32" rx="4.5" ry="5.5" fill="#00e0c6" />
      <path d="M26 40q6 4 12 0" stroke="#ff9e7a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <rect x="3" y="28" width="6" height="12" rx="3" fill="#fff" opacity=".85" />
      <rect x="55" y="28" width="6" height="12" rx="3" fill="#fff" opacity=".85" />
    </svg>
  );
}

function HelpBot() {
  const navigate = useNavigate();
  useLocation(); // re-check the logged-in role after every page change
  const user = getStorageData("currentUser", null);
  const role = user?.role || "guest";

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  const push = (message) => setMessages((all) => [...all, message]);

  useEffect(() => {
    if (open && messages.length === 0) {
      const first = user?.name ? user.name.split(" ")[0] : "there";
      push({ from: "bot", text: `Hi ${first}! 👋 I'm your StudyMate helper. Ask me anything about how to use StudyMate, or tap a question below.`, chips: starterTopics(role) });
    }
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ask = (text, topicId) => {
    const clean = text.trim();
    if (!clean || typing) return;
    push({ from: "user", text: clean });
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const topic = topicId ? topicById(topicId) : null;
      const reply = topic
        ? { text: topic.answer, go: topic.go, chips: (topic.related || []).map(topicById).filter(Boolean) }
        : answerFor(clean, role);
      push({ from: "bot", ...reply });
      setTyping(false);
    }, 550);
  };

  const goTo = (go) => {
    const path = typeof go === "string" ? go : go?.[role];
    if (path) navigate(path);
  };

  return (
    <>
      {open && (
        <section className="bot-panel" role="dialog" aria-label="StudyMate helper">
          <header className="bot-head">
            <span className="bot-avatar"><Robot size={34} /></span>
            <div>
              <strong>StudyMate Helper</strong>
              <small>● Online · here to help</small>
            </div>
            <button type="button" className="bot-close" onClick={() => setOpen(false)} aria-label="Close helper">✕</button>
          </header>

          <div className="bot-body" ref={bodyRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bot-msg bot-${m.from}`}>
                <p>{m.text}</p>
                {m.go && (typeof m.go === "string" || m.go[role]) && (
                  <button type="button" className="bot-go" onClick={() => goTo(m.go)}>Take me there →</button>
                )}
                {m.chips?.length > 0 && (
                  <div className="bot-chips">
                    {m.chips.map((t) => (
                      <button key={t.id} type="button" onClick={() => ask(t.title, t.id)}>{t.title}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {typing && <div className="bot-msg bot-bot"><p className="bot-dots"><span /><span /><span /></p></div>}
          </div>

          <form className="bot-input" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask how to do something…" aria-label="Type your question" />
            <button type="submit" aria-label="Send" disabled={!input.trim() || typing}>➤</button>
          </form>
        </section>
      )}

      <button type="button" className="bot-fab" onClick={() => setOpen(!open)} aria-label={open ? "Close helper" : "Open StudyMate helper"} aria-expanded={open}>
        <Robot size={38} />
        <span className="bot-q">?</span>
        {!open && <span className="bot-tip">Need help?</span>}
      </button>
    </>
  );
}

export default HelpBot;
