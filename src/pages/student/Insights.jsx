import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useClasses from "../../hooks/useClasses";
import useQuizResults from "../../hooks/useQuizResults";
import { getStorageData } from "../../utils/localStorage";
import { computeLeaderboard, dayKey, streakFromDates } from "../../utils/gamification";

function Insights() {
  const user = getStorageData("currentUser", null);
  const { quizResults } = useQuizResults();
  const { classes, submissions } = useClasses();

  const mine = quizResults.filter((r) => r.studentId === user.id);
  const groups = {};
  mine.forEach((r) => {
    const name = `${r.subjectName} · ${r.topicName}`;
    const g = groups[name] || { name, total: 0, attempts: 0, lastQuizId: r.quizId };
    g.total += r.percentage;
    g.attempts += 1;
    g.lastQuizId = r.quizId;
    groups[name] = g;
  });
  const topics = Object.values(groups).map((g) => ({ ...g, avg: Math.round(g.total / g.attempts) })).sort((a, b) => a.avg - b.avg);
  const weak = topics.filter((t) => t.avg < 60);
  const strong = topics.filter((t) => t.avg >= 80);

  const myClasses = classes.filter((c) => c.members.some((m) => m.id === user.id));
  const badges = new Set();
  myClasses.forEach((c) => {
    const row = computeLeaderboard(c, quizResults, submissions).find((r) => r.member.id === user.id);
    row?.badges.forEach((b) => badges.add(b));
  });
  const activity = [
    ...mine.map((r) => dayKey(r.attemptedAt)),
    ...submissions.filter((s) => s.studentId === user.id).map((s) => dayKey(s.submittedAt)),
    ...getStorageData("studySessions", []).filter((s) => s.userId === user.id).map((s) => s.date),
  ];
  const streak = streakFromDates(activity);
  const recent = mine.slice(-10);

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">MY INSIGHTS</p>
          <h2>How you’re doing</h2>
          <p>Your weak topics, badges and activity streak, based on your quiz results.</p>
        </div>
      </div>

      <div className="class-grid">
        <div className="glass-card orb-card"><h1 className="streak-number">🔥 {streak}</h1><h3>day activity streak</h3><span className="muted">Quizzes, work and study sessions</span></div>
        <div className="glass-card orb-card"><h1 className="streak-number">{mine.length}</h1><h3>quizzes attempted</h3><span className="muted">{mine.length ? `Average ${Math.round(mine.reduce((n, r) => n + r.percentage, 0) / mine.length)}%` : "Take your first quiz"}</span></div>
      </div>

      <h3 className="section-title">🏅 Badges</h3>
      <div className="glass-card">
        {badges.size === 0 ? <p className="muted">No badges yet. Join a class and attempt quizzes to earn them.</p> : <div className="badge-row">{[...badges].map((b) => <span className="badge" key={b}>{b}</span>)}</div>}
      </div>

      <h3 className="section-title">⚠️ Topics to revise</h3>
      {mine.length === 0 ? <EmptyState message="Attempt a quiz to see which topics need work." action={{ to: "/student/quiz-list", label: "Find a quiz" }} /> : weak.length === 0 ? (
        <div className="glass-card"><p>Nice! No weak topics right now. Keep it up. 🎉</p></div>
      ) : (
        weak.map((t) => (
          <div className="glass-card" key={t.name}>
            <div className="post-head"><strong>{t.name}</strong><span className="pill pill-warn">{t.avg}% average</span></div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${t.avg}%` }} /></div>
            <p className="muted">You struggled with this topic across {t.attempts} attempt(s). Revise, then try again.</p>
            <div className="row-gap">
              <Link className="btn btn-outline" to="/student/material">Open study material</Link>
              <Link className="btn btn-outline" to="/student/summary">Make a summary</Link>
              <Link className="btn btn-primary" to={`/student/quiz/${t.lastQuizId}`}>Retake quiz</Link>
            </div>
          </div>
        ))
      )}

      {strong.length > 0 && (<><h3 className="section-title">💪 Strong topics</h3><div className="glass-card">{strong.map((t) => <p key={t.name}>✅ {t.name} <span className="muted">({t.avg}%)</span></p>)}</div></>)}

      {recent.length > 0 && (
        <>
          <h3 className="section-title">📈 Recent quiz scores</h3>
          <div className="glass-card"><div className="week-bars">{recent.map((r, i) => (
            <div key={i} className="week-col" title={`${r.quizTitle}: ${r.percentage}%`}><div className="week-bar" style={{ height: `${r.percentage}%` }} /><small>{r.percentage}%</small></div>
          ))}</div></div>
        </>
      )}
    </section>
  );
}

export default Insights;
