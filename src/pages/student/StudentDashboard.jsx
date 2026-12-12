import { useMemo } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import { Icon } from "../../components/common/Sidebar";
import ProgressBar from "../../components/common/ProgressBar";
import useSubjects from "../../hooks/useSubjects";
import { getStorageData } from "../../utils/localStorage";
import { dayKey, streakFromDates } from "../../utils/gamification";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const SHORTCUTS = [
  { to: "/student/flashcards", icon: "flashcards", title: "Flashcards", text: "Revise your notes card by card" },
  { to: "/student/questions", icon: "questions", title: "Questions", text: "Practise easy to hard questions" },
  { to: "/student/quiz-list", icon: "quizzes", title: "Quizzes", text: "Test yourself and see your score" },
  { to: "/student/insights", icon: "insights", title: "My insights", text: "Find your weak and strong topics" },
];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const hoursText = (minutes) => {
  if (!minutes) return "0 min";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m} min`;
};

// Last seven days of completed focus sessions, oldest first, plus the current streak.
function weekOfFocus(userId) {
  const sessions = getStorageData("studySessions", []).filter((s) => s.userId === userId);
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    const minutes = sessions.filter((s) => s.date === key).reduce((n, s) => n + (s.minutes || 0), 0);
    days.push({ key, minutes, name: DAY_NAMES[d.getDay()], today: i === 0 });
  }
  return {
    days,
    total: days.reduce((n, d) => n + d.minutes, 0),
    streak: streakFromDates(sessions.map((s) => s.date)),
  };
}

// Assignments and quizzes with a due date that this student has not finished yet.
function upcomingWork(userId) {
  const results = getStorageData("quizResults", []);
  const submissions = getStorageData("classSubmissions", []);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const items = [];

  getStorageData("classes", [])
    .filter((c) => c.members.some((m) => m.id === userId))
    .forEach((c) => {
      c.posts.forEach((p) => {
        if (!p.due || (p.type !== "assignment" && p.type !== "quiz")) return;
        const done = p.type === "quiz"
          ? results.some((r) => r.quizId === p.quizId && r.studentId === userId)
          : submissions.some((s) => s.postId === p.id && s.studentId === userId);
        if (done) return;
        const days = Math.round((new Date(`${p.due}T00:00:00`) - startOfToday) / 86400000);
        items.push({ id: p.id, title: p.title, className: c.name, classId: c.id, type: p.type, days });
      });
    });

  return items.sort((a, b) => a.days - b.days);
}

const dueLabel = (days) =>
  days < 0 ? `${-days} day${days === -1 ? "" : "s"} overdue` : days === 0 ? "Due today" : days === 1 ? "Due tomorrow" : `Due in ${days} days`;

function StudentDashboard() {
  const { subjects, getProgress } = useSubjects();
  const user = getStorageData("currentUser", null);
  const firstName = (user?.name || "there").split(" ")[0];

  const week = useMemo(() => weekOfFocus(user?.id), [user?.id]);
  const work = useMemo(() => upcomingWork(user?.id), [user?.id]);

  const totals = useMemo(() => {
    const topics = subjects.reduce((n, s) => n + s.topics.length, 0);
    const done = subjects.reduce((n, s) => n + s.topics.filter((t) => t.status === "completed").length, 0);
    return { topics, done };
  }, [subjects]);

  const peak = Math.max(60, ...week.days.map((d) => d.minutes));
  const soon = work.filter((w) => w.days <= 2);

  let line;
  if (soon.length) {
    line = `${soon[0].title} in ${soon[0].className} is ${dueLabel(soon[0].days).toLowerCase()}.`;
  } else if (totals.topics > totals.done) {
    line = `${totals.topics - totals.done} topic${totals.topics - totals.done === 1 ? "" : "s"} left across your subjects.`;
  } else {
    line = "Nothing is due soon. A good day to get ahead.";
  }

  return (
    <section className="student-page dash">
      <div className="dash-hero">
        <div className="dash-hello">
          <h2>{greeting()}, {firstName}.</h2>
          <p>{line}</p>
          <div className="dash-actions">
            <Link to="/student/timer" className="btn btn-primary">Start a focus session</Link>
            <Link to="/student/subjects" className="btn btn-outline">Manage subjects</Link>
          </div>
        </div>

        <figure className="ribbon" aria-label="Focus time over the last seven days">
          <figcaption>
            <strong>{hoursText(week.total)}</strong> focused this week
            {week.streak > 0 && <span className="ribbon-streak">{week.streak}-day streak</span>}
          </figcaption>
          <div className="ribbon-bars">
            {week.total === 0 && <p className="ribbon-hint">Finish one 25-minute focus session and your first bar appears here.</p>}
            {week.days.map((d) => (
              <div className={d.today ? "ribbon-col ribbon-today" : "ribbon-col"} key={d.key} title={`${d.name}: ${hoursText(d.minutes)}`}>
                <span className="ribbon-bar" style={{ height: `${Math.max(d.minutes ? 12 : 4, (d.minutes / peak) * 100)}%` }} />
                <span className="ribbon-day">{d.name}</span>
              </div>
            ))}
          </div>
        </figure>
      </div>

      <div className="dash-grid">
        <section className="dash-panel" aria-labelledby="upnext">
          <div className="section-heading-row">
            <h3 id="upnext">Up next</h3>
            <Link to="/student/calendar" className="text-link">Calendar</Link>
          </div>
          {work.length === 0 ? (
            <EmptyState message="No assignments or quizzes with a due date. Join a class to see work here." action={{ to: "/student/classes", label: "Go to classes" }} />
          ) : (
            <ul className="due-list">
              {work.slice(0, 5).map((w) => (
                <li key={w.id}>
                  <Link to={`/student/classes/${w.classId}`} className="due-row">
                    <span className="due-main"><strong>{w.title}</strong><small>{w.className} · {w.type === "quiz" ? "Quiz" : "Assignment"}</small></span>
                    <span className={w.days < 0 ? "due-when due-late" : w.days <= 1 ? "due-when due-soon" : "due-when"}>{dueLabel(w.days)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-panel" aria-labelledby="continue">
          <div className="section-heading-row">
            <h3 id="continue">Continue studying</h3>
            {subjects.length > 0 && <Link to="/student/subjects" className="text-link">All subjects</Link>}
          </div>
          {subjects.length === 0 ? (
            <EmptyState message="No subjects yet. Add one to start tracking topics." action={{ to: "/student/subjects", label: "Add a subject" }} />
          ) : (
            <ul className="subject-rows">
              {subjects.slice(0, 5).map((s) => {
                const done = s.topics.filter((t) => t.status === "completed").length;
                return (
                  <li key={s.id}>
                    <Link to={`/student/subjects/${s.id}`} className="subject-row">
                      <span className="subject-row-top"><strong>{s.name}</strong><small>{done} of {s.topics.length} topics</small></span>
                      <ProgressBar progress={getProgress(s)} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <nav className="shortcuts" aria-label="Study tools">
        {SHORTCUTS.map((s) => (
          <Link key={s.to} to={s.to} className="shortcut">
            <span className="shortcut-icon"><Icon name={s.icon} /></span>
            <strong>{s.title}</strong>
            <small>{s.text}</small>
          </Link>
        ))}
      </nav>
    </section>
  );
}

export default StudentDashboard;
