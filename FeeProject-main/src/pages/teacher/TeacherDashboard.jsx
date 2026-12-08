
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";
import useTeacherMaterials from "../../hooks/useTeacherMaterials";
import useTeacherSubjects from "../../hooks/useTeacherSubjects";
import useSubjectClasses from "../../hooks/useSubjectClasses";
import useLiveClasses from "../../hooks/useLiveClasses";
import { getStorageData } from "../../utils/localStorage";

function TeacherDashboard() {
  const { teacherSubjects } = useTeacherSubjects();
  const { teacherMaterials } = useTeacherMaterials();
  const { quizzes } = useQuizzes();
  const { classBySubject } = useSubjectClasses(teacherSubjects);
  const { live, startLive, endLive } = useLiveClasses();
  const user = getStorageData("currentUser", null);
  const [panelFor, setPanelFor] = useState(null);
  const [meetLink, setMeetLink] = useState("");
  const [liveError, setLiveError] = useState("");

  const openMeet = (subjectId) => {
    window.open("https://meet.google.com/new", "_blank", "noopener,noreferrer");
    setPanelFor(subjectId);
    setMeetLink("");
    setLiveError("");
  };

  const goLive = (subject) => {
    const link = meetLink.trim();
    if (!/^https:\/\/meet\.google\.com\/[a-z0-9-]+/i.test(link)) {
      setLiveError("Paste the full Meet link, like https://meet.google.com/abc-defg-hij");
      return;
    }
    startLive({
      subjectId: subject.id,
      subjectName: subject.name,
      classId: classBySubject[subject.id]?.id,
      teacherName: user?.name,
      link,
    });
    setPanelFor(null);
  };

  const stats = useMemo(() => {
    const totalTopics = teacherSubjects.reduce((total, subject) => {
      return total + subject.topics.length;
    }, 0);

    return {
      subjects: teacherSubjects.length,
      topics: totalTopics,
      materials: teacherMaterials.length,
      quizzes: quizzes.length,
    };
  }, [teacherSubjects, teacherMaterials, quizzes]);

  return (
    <section className="teacher-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">TEACHER DASHBOARD</p>
          <h2>Teaching Overview</h2>
          <p>Manage subjects, add material, and prepare practice quizzes.</p>
        </div>

        <Link to="/teacher/create-quiz" className="btn btn-primary">
          Create Quiz
        </Link>
      </div>

      <div className="stats-grid teacher-stats-grid">
        <article className="stat-card">
          <p>Subjects</p>
          <h3>{stats.subjects}</h3>
        </article>

        <article className="stat-card">
          <p>Topics</p>
          <h3>{stats.topics}</h3>
        </article>

        <article className="stat-card">
          <p>Study Material</p>
          <h3>{stats.materials}</h3>
        </article>

        <article className="stat-card">
          <p>Created Quizzes</p>
          <h3>{stats.quizzes}</h3>
        </article>
      </div>

      <section className="teacher-action-section">
        <h3>🔴 Live classes</h3>

        {teacherSubjects.length === 0 ? (
          <EmptyState message="Add a subject first to start a live class." />
        ) : (
          teacherSubjects.map((subject) => {
            const active = live.find((l) => l.active && l.subjectId === subject.id);
            return (
              <div className="glass-card live-row" key={subject.id}>
                <div className="live-row-top">
                  <div>
                    <strong>{subject.name}</strong>{" "}
                    {active && <span className="pill pill-live">● LIVE</span>}
                    <br />
                    <span className="muted">Class code: {classBySubject[subject.id]?.code || "…"}</span>
                  </div>

                  <div className="row-gap">
                    {active ? (
                      <>
                        <a className="btn btn-outline" href={active.link} target="_blank" rel="noreferrer">Open Meet</a>
                        <button type="button" className="btn btn-primary" onClick={() => endLive(active.id)}>End class</button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={() => openMeet(subject.id)}>📹 Start live class</button>
                    )}
                  </div>
                </div>

                {panelFor === subject.id && !active && (
                  <div className="live-paste">
                    <p>Google Meet opened in a new tab. Copy the meeting link from its address bar and paste it here. Your students get a pop-up right away.</p>
                    <div className="row-gap">
                      <input placeholder="https://meet.google.com/abc-defg-hij" value={meetLink} onChange={(e) => { setMeetLink(e.target.value); setLiveError(""); }} />
                      <button type="button" className="btn btn-primary" onClick={() => goLive(subject)}>Go live</button>
                    </div>
                    {liveError && <p className="form-error">{liveError}</p>}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      <section className="teacher-action-section">
        <h3>Quick actions</h3>

        <div className="teacher-actions-grid">
          <Link to="/teacher/subjects" className="teacher-action-link">
            <span>1</span>
            Add subjects and topics
          </Link>

          <Link to="/teacher/material" className="teacher-action-link">
            <span>2</span>
            Add study material
          </Link>

          <Link to="/teacher/create-quiz" className="teacher-action-link">
            <span>3</span>
            Generate an MCQ quiz
          </Link>
        </div>
      </section>

      <section className="subject-list-section">
        <div className="section-heading-row">
          <h3>Recent Quizzes</h3>

          {quizzes.length > 0 && (
            <Link to="/teacher/quizzes" className="text-link">
              View all quizzes
            </Link>
          )}
        </div>

        {quizzes.length === 0 ? (
          <EmptyState message="No quizzes created yet. Add material and create your first quiz." />
        ) : (
          <div className="quiz-list">
            {quizzes.slice(0, 3).map((quiz) => (
              <article className="quiz-item" key={quiz.id}>
                <div>
                  <h4>{quiz.title}</h4>
                  <p>
                    {quiz.subjectName} · {quiz.topicName}
                  </p>
                </div>

                <Link
                  to={`/teacher/quizzes/${quiz.id}`}
                  className="text-link"
                >
                  Preview
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default TeacherDashboard;