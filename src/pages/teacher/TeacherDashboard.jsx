
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";
import useTeacherMaterials from "../../hooks/useTeacherMaterials";
import useTeacherSubjects from "../../hooks/useTeacherSubjects";
import useSubjectClasses from "../../hooks/useSubjectClasses";
import useLiveClasses from "../../hooks/useLiveClasses";
import useClasses from "../../hooks/useClasses";
import StartLive from "../../components/common/StartLive";
import { getStorageData } from "../../utils/localStorage";

function TeacherDashboard() {
  const { teacherSubjects } = useTeacherSubjects();
  const { teacherMaterials } = useTeacherMaterials();
  const { quizzes } = useQuizzes();
  const { live } = useLiveClasses();
  const { classes } = useClasses();
  const user = getStorageData("currentUser", null);
  const myClasses = classes.filter((c) => c.teacherId === user?.id);
  useSubjectClasses(teacherSubjects); // still makes one class per subject automatically

  // Work waiting for a grade and the next deadline, from the classes this teacher owns.
  const today = useMemo(() => {
    const mine = getStorageData("classes", []).filter((c) => c.teacherId === user?.id);
    const subs = getStorageData("classSubmissions", []);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const toGrade = [];
    const deadlines = [];
    mine.forEach((c) => {
      c.posts.forEach((p) => {
        if (p.type !== "assignment" && p.type !== "quiz") return;
        const waiting = subs.filter((x) => x.postId === p.id && (x.score === null || x.score === undefined));
        if (waiting.length) toGrade.push({ id: p.id, title: p.title, className: c.name, classId: c.id, count: waiting.length });
        if (p.due) {
          const days = Math.round((new Date(`${p.due}T00:00:00`) - startOfToday) / 86400000);
          if (days >= 0) deadlines.push({ id: p.id, title: p.title, className: c.name, classId: c.id, days });
        }
      });
    });
    deadlines.sort((a, b) => a.days - b.days);
    return { toGrade, waiting: toGrade.reduce((n, t) => n + t.count, 0), next: deadlines[0] };
  }, [user?.id]);

  const counts = useMemo(() => ({
    subjects: teacherSubjects.length,
    topics: teacherSubjects.reduce((total, subject) => total + subject.topics.length, 0),
    materials: teacherMaterials.length,
    quizzes: quizzes.length,
  }), [teacherSubjects, teacherMaterials, quizzes]);

  const liveNow = live.filter((l) => l.active && myClasses.some((c) => c.id === l.classId));
  const firstName = (user?.name || "there").split(" ")[0];
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const when = (d) => (d === 0 ? "today" : d === 1 ? "tomorrow" : `in ${d} days`);

  let line;
  if (today.waiting) line = `${today.waiting} submission${today.waiting === 1 ? " is" : "s are"} waiting for a grade.`;
  else if (today.next) line = `Everything is graded. ${today.next.title} is due ${when(today.next.days)}.`;
  else if (counts.subjects === 0) line = "Start by adding a subject. Each subject gets its own class and join code.";
  else line = "Everything is graded and nothing is due soon.";

  return (
    <section className="teacher-page dash">
      <div className="dash-hero">
        <div className="dash-hello">
          <h2>{hello}, {firstName}.</h2>
          <p>{line}</p>
          <div className="dash-actions">
            <Link to="/teacher/create-quiz" className="btn btn-primary">Create quiz</Link>
            <Link to="/teacher/classes" className="btn btn-outline">Open classes</Link>
          </div>
        </div>

        <div className="today-card" aria-label="Today">
          <div className="today-row">
            <span className="today-num">{today.waiting}</span>
            <span>to grade</span>
          </div>
          <div className="today-row">
            <span className="today-num">{today.next ? when(today.next.days) : "—"}</span>
            <span>{today.next ? `next deadline: ${today.next.title}` : "no upcoming deadlines"}</span>
          </div>
          <div className="today-row">
            <span className={liveNow.length ? "today-num today-live" : "today-num"}>{liveNow.length ? "Live" : "Off"}</span>
            <span>{liveNow.length ? `${liveNow[0].subjectName} is live now` : "no live class running"}</span>
          </div>
          <p className="today-counts">{counts.subjects} subjects · {counts.topics} topics · {counts.materials} materials · {counts.quizzes} quizzes</p>
        </div>
      </div>

      <div className="dash-grid">
        <section className="dash-panel" aria-labelledby="grade-heading">
          <div className="section-heading-row">
            <h3 id="grade-heading">Waiting to grade</h3>
          </div>
          {today.toGrade.length === 0 ? (
            <EmptyState message="Nothing to grade. New submissions show up here as students turn work in." />
          ) : (
            <ul className="due-list">
              {today.toGrade.map((t) => (
                <li key={t.id}>
                  <Link to={`/teacher/classes/${t.classId}`} className="due-row">
                    <span className="due-main"><strong>{t.title}</strong><small>{t.className}</small></span>
                    <span className="due-when due-soon">{t.count} to grade</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-panel" aria-labelledby="live-heading">
          <div className="section-heading-row">
            <h3 id="live-heading">Live classes</h3>
          </div>
          {myClasses.length === 0 ? (
            <EmptyState message="Create a class first, then you can start a Google Meet class from here." action={{ to: "/teacher/classes", label: "Create a class" }} />
          ) : (
            <ul className="due-list">
              {myClasses.map((c) => {
                const active = live.find((l) => l.active && l.classId === c.id);
                return (
                  <li key={c.id} className="live-item">
                    <div className="due-row live-item-row">
                      <span className="due-main">
                        <strong>{c.name} {active && <span className="live-tag">Live</span>}</strong>
                        <small>Join code {c.code} · {c.members.length} student{c.members.length === 1 ? "" : "s"}</small>
                      </span>
                      <StartLive cls={c} compact />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {counts.subjects === 0 && (
        <section className="teacher-action-section">
          <h3>Get set up in three steps</h3>
          <div className="teacher-actions-grid">
            <Link to="/teacher/subjects" className="teacher-action-link"><span>1</span>Add subjects and topics</Link>
            <Link to="/teacher/material" className="teacher-action-link"><span>2</span>Add study material</Link>
            <Link to="/teacher/create-quiz" className="teacher-action-link"><span>3</span>Generate an MCQ quiz</Link>
          </div>
        </section>
      )}

      <section className="dash-panel" aria-labelledby="quiz-heading">
        <div className="section-heading-row">
          <h3 id="quiz-heading">Recent quizzes</h3>
          {quizzes.length > 0 && <Link to="/teacher/quizzes" className="text-link">All quizzes</Link>}
        </div>
        {quizzes.length === 0 ? (
          <EmptyState message="No quizzes yet. Add material, then create your first quiz." action={{ to: "/teacher/create-quiz", label: "Create quiz" }} />
        ) : (
          <ul className="due-list">
            {quizzes.slice(-4).reverse().map((quiz) => (
              <li key={quiz.id}>
                <Link to={`/teacher/quizzes/${quiz.id}`} className="due-row">
                  <span className="due-main"><strong>{quiz.title}</strong><small>{[quiz.subjectName, quiz.topicName].filter(Boolean).join(" · ")}</small></span>
                  <span className="due-when">{quiz.questions?.length || 0} questions</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

export default TeacherDashboard;