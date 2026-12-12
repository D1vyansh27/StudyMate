import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Tilt from "../../components/common/Tilt";
import EmptyState from "../../components/common/EmptyState";
import useClasses from "../../hooks/useClasses";
import { getStorageData } from "../../utils/localStorage";

const ICON = { assignment: "📝", quiz: "🧠" };

function ClassList({ role }) {
  const navigate = useNavigate();
  const user = getStorageData("currentUser", null);
  const { classes, createClass, joinClass } = useClasses();
  const [form, setForm] = useState({ name: "", section: "", code: "" });
  const [message, setMessage] = useState("");
  const isTeacher = role === "teacher";

  const mine = classes.filter((c) =>
    isTeacher ? c.teacherId === user.id : c.members.some((m) => m.id === user.id)
  );

  const upcoming = mine
    .flatMap((c) =>
      c.posts
        .filter((p) => p.due && (p.type === "assignment" || p.type === "quiz"))
        .map((p) => ({
          ...p,
          className: c.name,
          days: Math.ceil((new Date(p.due) - Date.now()) / 86400000),
        }))
    )
    .sort((a, b) => a.days - b.days);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setMessage("Please enter a class name.");
    createClass(user, form);
    setForm({ name: "", section: "", code: "" });
    setMessage("");
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    const result = await joinClass(user, form.code);
    setMessage(result.ok ? "Joined! Your class is below." : result.error);
    if (result.ok) setForm({ name: "", section: "", code: "" });
  };

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">CLASSROOMS</p>
          <h2>{isTeacher ? "Your classes" : "My classes"}</h2>
          <p>
            {isTeacher
              ? "Create a class, share the code, then post work, notes and quizzes."
              : "Join a class with the code your teacher gave you."}
          </p>
        </div>
      </div>

      <form className="glass-card class-form" onSubmit={isTeacher ? handleCreate : handleJoin}>
        {isTeacher ? (
          <>
            <input placeholder="Class name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Section or subject" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
            <button className="btn btn-primary" type="submit">+ Create class</button>
          </>
        ) : (
          <>
            <input placeholder="Enter class code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            <button className="btn btn-primary" type="submit">Join class</button>
          </>
        )}
      </form>
      {message && <p className="class-message" role="status">{message}</p>}

      {mine.length === 0 ? (
        <EmptyState message={isTeacher ? "No classes yet. Create your first one above." : "You haven’t joined any class yet."} />
      ) : (
        <div className="class-grid">
          {mine.map((c) => (
            <Tilt
              key={c.id}
              className="class-card"
              style={{ "--hue": c.hue }}
              onClick={() => navigate(`/${role}/classes/${c.id}`)}
            >
              <h3>{c.name}</h3>
              <p className="muted">{c.section || "No section"}</p>
              <p>{c.posts.length} posts · {c.members.length} students</p>
              {isTeacher && <span className="pill">Code {c.code}</span>}
            </Tilt>
          ))}
        </div>
      )}

      <h3 className="section-title">📅 Upcoming deadlines</h3>
      <div className="glass-card">
        {upcoming.length === 0 ? (
          <p className="muted">Nothing due. 🎉</p>
        ) : (
          upcoming.map((p) => (
            <div className="deadline-row" key={p.id}>
              <span>{ICON[p.type]} <strong>{p.title}</strong> <span className="muted">· {p.className}</span></span>
              <span className={`pill ${p.days <= 2 ? "pill-warn" : ""}`}>
                {p.days < 0 ? "Overdue" : `${p.days} day(s) left`} · {p.due}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default ClassList;
