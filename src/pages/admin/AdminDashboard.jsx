import { useEffect, useState } from "react";
import { COLLEGES } from "../../data/colleges";
import { getStorageData, setStorageData } from "../../utils/localStorage";
import { downloadCsv } from "../../utils/csv";
import { remote } from "../../services/sync";

function AdminDashboard() {
  const admin = getStorageData("currentUser", null);
  const college = COLLEGES.find((c) => c.id === admin.college);
  const [, setTick] = useState(0);

  // Re-read the saved data every 2 seconds so new sign-ups appear without a refresh.
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    const timer = setInterval(refresh, 2000);
    window.addEventListener("storage", refresh);
    return () => { clearInterval(timer); window.removeEventListener("storage", refresh); };
  }, []);

  const users = getStorageData("users", []);

  const people = users.filter((u) => (u.college === admin.college || !u.college) && u.role !== "admin");
  const ids = new Set(people.map((u) => u.id));
  const classes = getStorageData("classes", []).filter((c) => c.college === admin.college || ids.has(c.teacherId));
  const classIds = new Set(classes.map((c) => c.id));
  const results = getStorageData("quizResults", []).filter((r) => ids.has(r.studentId));
  const liveHeld = getStorageData("liveClasses", []).filter((l) => classIds.has(l.classId)).length;
  const students = people.filter((u) => u.role === "student").length;
  const teachers = people.filter((u) => u.role === "teacher");
  const pending = teachers.filter((u) => u.status === "pending").length;
  const average = results.length ? Math.round(results.reduce((n, r) => n + r.percentage, 0) / results.length) : 0;

  const save = (next) => { setStorageData("users", next); setTick((n) => n + 1); };
  const setStatus = (id, status) => {
    save(users.map((u) => (u.id === id ? { ...u, status } : u)));
    remote(`/api/admin/users/${id}`, { status }, "PATCH");
  };
  const remove = (id) => {
    if (!window.confirm("Remove this account? This cannot be undone.")) return;
    save(users.filter((u) => u.id !== id));
    remote(`/api/admin/users/${id}`, undefined, "DELETE");
  };

  const stats = [
    ["🎒", students, "Students"], ["🎓", teachers.length, "Teachers"], ["⏳", pending, "Awaiting approval"],
    ["🏫", classes.length, "Classes"], ["🔴", liveHeld, "Live sessions"], ["🧠", results.length ? `${average}%` : "-", "Avg quiz score"],
  ];

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">COLLEGE ADMIN</p>
          <h2>{college?.name || "Your college"}</h2>
          <p>Approve teachers, manage accounts and see how your college is using StudyMate.</p>
        </div>
      </div>

      <div className="class-grid">
        {stats.map(([icon, value, label]) => (
          <div className="glass-card orb-card" key={label}><h1 className="streak-number">{icon} {value}</h1><span className="muted">{label}</span></div>
        ))}
      </div>

      <div className="post-head">
        <h3 className="section-title">Accounts</h3>
        <button type="button" className="btn btn-outline" onClick={() => downloadCsv("college-users.csv", [["Name", "Email", "Role", "Status"], ...people.map((u) => [u.name, u.email, u.role, u.status || "active"])])}>⬇ Export (CSV)</button>
      </div>
      <div className="glass-card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {people.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}{!u.college && <span className="pill pill-warn">no college</span>}</td>
                <td><span className={`pill ${u.status === "pending" ? "pill-warn" : u.status === "suspended" ? "pill-warn" : "pill-ok"}`}>{u.status || "active"}</span></td>
                <td className="row-gap">
                  {!u.college && <button type="button" className="btn btn-primary" onClick={() => save(users.map((x) => (x.id === u.id ? { ...x, college: admin.college } : x)))}>Add to my college</button>}
                  {u.status === "pending" && <button type="button" className="btn btn-primary" onClick={() => setStatus(u.id, "active")}>Approve</button>}
                  {u.status === "suspended" ? <button type="button" className="btn btn-outline" onClick={() => setStatus(u.id, "active")}>Reactivate</button> : u.status !== "pending" && <button type="button" className="btn btn-outline" onClick={() => setStatus(u.id, "suspended")}>Suspend</button>}
                  <button type="button" className="btn btn-outline" onClick={() => remove(u.id)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {people.length === 0 && <p className="muted">No students or teachers have signed up for this college yet.</p>}
      </div>

      <h3 className="section-title">Classes</h3>
      <div className="glass-card table-wrap">
        <table>
          <thead><tr><th>Class</th><th>Teacher</th><th>Students</th><th>Posts</th></tr></thead>
          <tbody>{classes.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.teacherName}</td><td>{c.members.length}</td><td>{c.posts.length}</td></tr>)}</tbody>
        </table>
        {classes.length === 0 && <p className="muted">No classes yet.</p>}
      </div>
    </section>
  );
}

export default AdminDashboard;
