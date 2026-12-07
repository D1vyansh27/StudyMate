import { useEffect, useState } from "react";
import Ring from "../../components/common/Ring";
import { getStorageData, setStorageData } from "../../utils/localStorage";
import { dayKey, streakFromDates } from "../../utils/gamification";

const MODES = { focus: { label: "Focus", minutes: 25 }, short: { label: "Short break", minutes: 5 }, long: { label: "Long break", minutes: 15 } };
const GOAL = 60;

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.15;
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, 600);
  } catch { /* sound is optional */ }
}

function StudyTimer() {
  const user = getStorageData("currentUser", null);
  const [mode, setMode] = useState("focus");
  const [seconds, setSeconds] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(() => getStorageData("studySessions", []));
  const [message, setMessage] = useState("");

  const mine = sessions.filter((s) => s.userId === user.id);
  const today = dayKey();
  const todayMinutes = mine.filter((s) => s.date === today).reduce((n, s) => n + s.minutes, 0);
  const streak = streakFromDates(mine.map((s) => s.date));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = dayKey(d);
    return { label: d.toLocaleDateString(undefined, { weekday: "short" }), minutes: mine.filter((s) => s.date === key).reduce((n, s) => n + s.minutes, 0) };
  });
  const maxMinutes = Math.max(25, ...week.map((w) => w.minutes));

  const switchMode = (next) => { setMode(next); setSeconds(MODES[next].minutes * 60); setRunning(false); setMessage(""); };

  useEffect(() => {
    if (!running) return undefined;
    if (seconds <= 0) {
      setRunning(false);
      beep();
      if (mode === "focus") {
        const next = [...getStorageData("studySessions", []), { userId: user.id, date: dayKey(), minutes: MODES.focus.minutes }];
        setStorageData("studySessions", next);
        setSessions(next);
        setMessage("Great focus session! Take a short break. 🎉");
      } else {
        setMessage("Break over. Ready for another round?");
      }
      setSeconds(MODES[mode].minutes * 60);
      return undefined;
    }
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, seconds]);

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  useEffect(() => {
    document.title = running ? `${clock} · StudyMate` : "StudyMate";
    return () => { document.title = "StudyMate"; };
  }, [running, clock]);

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">STUDY TIMER</p>
          <h2>Pomodoro timer</h2>
          <p>Focus for 25 minutes, then rest. Finished focus sessions build your daily streak.</p>
        </div>
      </div>

      <div className="glass-card timer-card">
        <div className="tabs">
          {Object.entries(MODES).map(([key, m]) => (
            <button key={key} type="button" className={`tab ${mode === key ? "tab-on" : ""}`} onClick={() => switchMode(key)}>{m.label}</button>
          ))}
        </div>
        <div className="timer-clock" role="timer" aria-live="off">{clock}</div>
        <div className="row-gap timer-actions">
          <button type="button" className="btn btn-primary" onClick={() => { setRunning(!running); setMessage(""); }}>{running ? "Pause" : "Start"}</button>
          <button type="button" className="btn btn-outline" onClick={() => switchMode(mode)}>Reset</button>
        </div>
        {message && <p className="class-message" role="status">{message}</p>}
      </div>

      <div className="class-grid">
        <div className="glass-card orb-card">
          <div className="orb"><Ring value={Math.min(1, todayMinutes / GOAL)} /></div>
          <h3>{todayMinutes} / {GOAL} min today</h3>
          <span className="muted">Daily goal</span>
        </div>
        <div className="glass-card orb-card">
          <h1 className="streak-number">🔥 {streak}</h1>
          <h3>day streak</h3>
          <span className="muted">Study at least one session a day</span>
        </div>
        <div className="glass-card">
          <h3>Last 7 days</h3>
          <div className="week-bars">
            {week.map((w, i) => (
              <div key={i} className="week-col" title={`${w.minutes} min`}>
                <div className="week-bar" style={{ height: `${(w.minutes / maxMinutes) * 100}%` }} />
                <small>{w.label}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default StudyTimer;
