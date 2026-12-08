import { useState } from "react";
import { getStorageData } from "../../utils/localStorage";
import useClasses from "../../hooks/useClasses";
import useLiveClasses from "../../hooks/useLiveClasses";
import { dayKey } from "../../utils/gamification";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ICON = { assignment: "📝", quiz: "🧠", live: "🔴" };

function googleCalendarLink(event) {
  const start = event.date.replaceAll("-", "");
  const next = new Date(`${event.date}T00:00:00`);
  next.setDate(next.getDate() + 1);
  const end = dayKey(next).replaceAll("-", "");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${start}/${end}&details=${encodeURIComponent(event.className)}`;
}

function Calendar({ role }) {
  const user = getStorageData("currentUser", null);
  const { classes } = useClasses();
  const { live } = useLiveClasses();
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(dayKey());

  const mine = classes.filter((c) => (role === "teacher" ? c.teacherId === user.id : c.members.some((m) => m.id === user.id)));
  const events = [];
  mine.forEach((c) =>
    c.posts
      .filter((p) => p.due && (p.type === "assignment" || p.type === "quiz"))
      .forEach((p) => events.push({ date: p.due, title: p.title, className: c.name, type: p.type }))
  );
  live
    .filter((l) => mine.some((c) => c.id === l.classId))
    .forEach((l) => events.push({ date: dayKey(l.startedAt), title: `Live class: ${l.subjectName}`, className: l.subjectName, type: "live" }));

  const byDay = {};
  events.forEach((e) => { (byDay[e.date] = byDay[e.date] || []).push(e); });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const cells = [...Array(cursor.getDay()).fill(null), ...Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => i + 1)];
  const keyFor = (day) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const move = (delta) => setCursor(new Date(year, month + delta, 1));
  const chosen = byDay[selected] || [];

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">CALENDAR</p>
          <h2>Deadlines and live classes</h2>
          <p>Every assignment, quiz and live class from your classes in one place.</p>
        </div>
      </div>

      <div className="glass-card">
        <div className="cal-head">
          <button type="button" className="btn btn-outline" onClick={() => move(-1)} aria-label="Previous month">‹</button>
          <h3>{MONTHS[month]} {year}</h3>
          <button type="button" className="btn btn-outline" onClick={() => move(1)} aria-label="Next month">›</button>
        </div>

        <div className="cal-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div className="cal-dow" key={d}>{d}</div>)}
          {cells.map((day, i) =>
            day === null ? (
              <div key={`e${i}`} />
            ) : (
              <button type="button" key={day} className={`cal-day ${keyFor(day) === dayKey() ? "cal-today" : ""} ${keyFor(day) === selected ? "cal-selected" : ""}`} onClick={() => setSelected(keyFor(day))}>
                <span>{day}</span>
                {(byDay[keyFor(day)] || []).slice(0, 3).map((e, j) => <i key={j} className={`cal-dot cal-${e.type}`} />)}
              </button>
            )
          )}
        </div>
      </div>

      <h3 className="section-title">{selected}</h3>
      <div className="glass-card">
        {chosen.length === 0 ? <p className="muted">Nothing on this day.</p> : chosen.map((e, i) => (
          <div className="deadline-row" key={i}>
            <span>{ICON[e.type]} <strong>{e.title}</strong> <span className="muted">· {e.className}</span></span>
            {e.type !== "live" && <a className="btn btn-outline" href={googleCalendarLink(e)} target="_blank" rel="noreferrer">Add to Google Calendar</a>}
          </div>
        ))}
      </div>
    </section>
  );
}

export default Calendar;
