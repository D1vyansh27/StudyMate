import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Ring from "../../components/common/Ring";
import Tilt from "../../components/common/Tilt";
import useClasses from "../../hooks/useClasses";
import useQuizzes from "../../hooks/useQuizzes";
import useQuizResults from "../../hooks/useQuizResults";
import useLiveClasses from "../../hooks/useLiveClasses";
import StartLive from "../../components/common/StartLive";
import { getStorageData } from "../../utils/localStorage";
import { computeLeaderboard } from "../../utils/gamification";
import { downloadCsv } from "../../utils/csv";
import { getAttendance, markAttendance } from "../../utils/attendance";

const ICON = { announce: "📣", material: "📚", assignment: "📝", quiz: "🧠" };
const STICKY = ["#ffe066", "#ff9ecf", "#8ce8d8", "#c9b8ff", "#ffb27a"];
const MAX_FILE = 1000000;

const wordSet = (text) => new Set((text || "").toLowerCase().match(/\w+/g) || []);
function similarity(a, b) {
  const A = wordSet(a);
  const B = wordSet(b);
  if (A.size < 4 || B.size < 4) return 0;
  let shared = 0;
  A.forEach((w) => B.has(w) && shared++);
  return shared / (A.size + B.size - shared);
}

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type, data: reader.result });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function storageUsed() {
  try {
    return Object.keys(localStorage).reduce((n, k) => n + (localStorage.getItem(k) || "").length, 0);
  } catch {
    return 0;
  }
}

function Sticky({ note, index, onDelete }) {
  return (
    <div className="sticky" style={{ background: STICKY[index % 5], "--tilt": `${(index % 5) - 2}deg` }}>
      <strong>{note.title}</strong>
      <p>{note.body}</p>
      {note.link && <a href={note.link} target="_blank" rel="noreferrer">Open ↗</a>}
      {onDelete && <button type="button" className="sticky-x" onClick={onDelete} aria-label="Delete note">✕</button>}
    </div>
  );
}

function Attachments({ list }) {
  if (!list?.length) return null;
  return (
    <div className="attach-list">
      {list.map((f, i) => (
        <a key={i} className="attach" href={f.data} download={f.name}>
          {f.type.startsWith("image/") ? <img src={f.data} alt="" /> : "📎"} {f.name}
        </a>
      ))}
    </div>
  );
}

function Composer({ kind, quizzes, onPost, onClose }) {
  const [f, setF] = useState({ title: "", body: "", link: "", due: "", points: 20, quizId: "", timeLimit: 0, latePenalty: 0, rubric: "" });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));

  const addFiles = async (event) => {
    const picked = [...event.target.files];
    event.target.value = "";
    const added = [];
    for (const file of picked) {
      if (file.size > MAX_FILE) { setError(`${file.name} is bigger than 1 MB. Share large files as a link instead.`); continue; }
      const item = await readFile(file);
      if (storageUsed() + item.data.length > 4500000) { setError("Browser storage is almost full. Remove old posts or share a link instead."); break; }
      added.push(item);
      setError("");
    }
    setFiles((old) => [...old, ...added]);
  };

  const submit = (e) => {
    e.preventDefault();
    if (kind === "quiz") {
      const quiz = quizzes.find((q) => q.id === f.quizId);
      if (!quiz) return setError("Choose a quiz first.");
      onPost({ type: "quiz", title: quiz.title, body: f.body, due: f.due, quizId: quiz.id, timeLimit: Number(f.timeLimit) || 0, attachments: files });
    } else {
      if (!f.title.trim()) return setError("Please add a title.");
      const rubric = kind === "assignment"
        ? f.rubric.split("\n").map((line) => { const [name, max] = line.split(":"); return { name: (name || "").trim(), max: Number(max) }; }).filter((r) => r.name && r.max > 0)
        : [];
      const points = rubric.length ? rubric.reduce((n, r) => n + r.max, 0) : Number(f.points);
      onPost({ type: kind, title: f.title.trim(), body: f.body, link: f.link, due: f.due, points, latePenalty: Number(f.latePenalty) || 0, rubric, attachments: files });
    }
    onClose();
  };

  return (
    <form className="glass-card composer" onSubmit={submit}>
      <h3>New {kind === "announce" ? "announcement" : kind}</h3>
      {kind === "quiz" ? (
        <select value={f.quizId} onChange={(e) => set("quizId", e.target.value)} aria-label="Quiz">
          <option value="">Choose one of your quizzes…</option>
          {quizzes.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}
        </select>
      ) : (
        <input placeholder="Title" value={f.title} onChange={(e) => set("title", e.target.value)} />
      )}
      <textarea rows="3" placeholder="Details or instructions" value={f.body} onChange={(e) => set("body", e.target.value)} />
      {kind === "material" && <input placeholder="Link to PDF, video or document" value={f.link} onChange={(e) => set("link", e.target.value)} />}
      {(kind === "assignment" || kind === "quiz") && (
        <div className="row-gap">
          <label className="field-label">Due date<input type="date" value={f.due} onChange={(e) => set("due", e.target.value)} /></label>
          {kind === "quiz" && <label className="field-label">Time limit (minutes, 0 = none)<input type="number" min="0" value={f.timeLimit} onChange={(e) => set("timeLimit", e.target.value)} /></label>}
          {kind === "assignment" && <label className="field-label">Points<input type="number" min="1" value={f.points} onChange={(e) => set("points", e.target.value)} /></label>}
          {kind === "assignment" && <label className="field-label">Late penalty (% per day)<input type="number" min="0" max="100" value={f.latePenalty} onChange={(e) => set("latePenalty", e.target.value)} /></label>}
        </div>
      )}
      {kind === "assignment" && (
        <textarea rows="3" placeholder={"Rubric (optional), one per line as Name:Max\nExample:\nContent:10\nPresentation:5"} value={f.rubric} onChange={(e) => set("rubric", e.target.value)} />
      )}
      <label className="btn btn-outline attach-btn">📎 Attach files (max 1 MB each)<input type="file" multiple className="sr-only" onChange={addFiles} /></label>
      {files.length > 0 && <p className="muted">{files.map((x) => x.name).join(", ")}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="row-gap">
        <button className="btn btn-primary" type="submit">Post</button>
        <button className="btn btn-outline" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

function GradeRow({ sub, post, siblings, onGrade }) {
  const rubric = post.rubric || [];
  const [score, setScore] = useState(sub.rawScore ?? sub.score ?? "");
  const [rubricScores, setRubricScores] = useState(sub.rubricScores || rubric.map(() => ""));
  const [feedback, setFeedback] = useState(sub.feedback || "");

  const closest = siblings
    .filter((s) => s.id !== sub.id)
    .map((s) => ({ name: s.studentName, value: similarity(sub.text, s.text) }))
    .sort((a, b) => b.value - a.value)[0];
  const flagged = closest && closest.value > 0.5;

  const deadline = post.due ? new Date(`${post.due}T23:59:59`) : null;
  const submitted = new Date(sub.submittedAt);
  const lateDays = deadline && submitted > deadline ? Math.ceil((submitted - deadline) / 86400000) : 0;
  const raw = rubric.length ? rubricScores.reduce((n, v) => n + (Number(v) || 0), 0) : Number(score) || 0;
  const penalty = Math.round((post.points || 0) * ((post.latePenalty || 0) / 100) * lateDays * 10) / 10;
  const final = Math.max(0, Math.round((raw - penalty) * 10) / 10);
  const tooHigh = post.points && raw > post.points;

  return (
    <div className="grade-row">
      <strong>{sub.studentName}</strong>{" "}
      <span className={`pill ${flagged ? "pill-warn" : "pill-ok"}`}>
        {flagged ? `⚠ ${Math.round(closest.value * 100)}% similar to ${closest.name}` : "Looks original"}
      </span>
      {lateDays > 0 && <span className="pill pill-warn">⏰ {lateDays} day(s) late</span>}
      <p>{sub.text}</p>
      {sub.link && <a href={sub.link} target="_blank" rel="noreferrer">{sub.link}</a>}

      {rubric.length > 0 ? (
        <div className="rubric-grid">
          {rubric.map((r, i) => (
            <label key={i} className="field-label">{r.name} (max {r.max})
              <input type="number" min="0" max={r.max} value={rubricScores[i]} onChange={(e) => setRubricScores(rubricScores.map((v, j) => (j === i ? e.target.value : v)))} />
            </label>
          ))}
        </div>
      ) : (
        <input type="number" placeholder={`Marks out of ${post.points}`} value={score} onChange={(e) => setScore(e.target.value)} />
      )}
      <input placeholder="Feedback" value={feedback} onChange={(e) => setFeedback(e.target.value)} />

      <div className="row-gap">
        <span className="muted">Marks {raw}{penalty > 0 && ` − late penalty ${penalty}`} = <strong>{final} / {post.points}</strong></span>
        <button className="btn btn-primary" type="button" disabled={tooHigh} onClick={() => onGrade(sub.id, final, feedback, { rawScore: raw, penalty, rubricScores: rubric.length ? rubricScores : undefined })}>Save</button>
      </div>
      {tooHigh && <p className="form-error">Marks cannot be more than {post.points}.</p>}
    </div>
  );
}

function QuizAnalytics({ post, cls, results, quizzes }) {
  const quiz = quizzes.find((q) => q.id === post.quizId);
  const latest = cls.members.map((m) => ({ m, r: [...results].reverse().find((x) => x.quizId === post.quizId && x.studentId === m.id) }));
  const done = latest.filter((x) => x.r);
  const scores = done.map((x) => x.r.percentage);
  const average = scores.length ? Math.round(scores.reduce((n, v) => n + v, 0) / scores.length) : 0;
  const perQuestion = (quiz?.questions || []).map((q) => ({
    q,
    pct: done.length ? Math.round((done.filter((x) => x.r.selectedAnswers?.[q.id] === q.correctAnswer).length / done.length) * 100) : 0,
  }));

  return (
    <div>
      <div className="stat-row">
        <div><strong>{done.length}/{cls.members.length}</strong><small>attempted</small></div>
        <div><strong>{average}%</strong><small>average</small></div>
        <div><strong>{scores.length ? Math.max(...scores) : 0}%</strong><small>highest</small></div>
        <div><strong>{scores.length ? Math.min(...scores) : 0}%</strong><small>lowest</small></div>
      </div>

      {latest.map(({ m, r }) => (
        <div className="bar-row" key={m.id}>
          <strong>{m.name}</strong>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${r ? r.percentage : 0}%` }} /></div>
          <span>{r ? `${r.percentage}%` : "—"}</span>
          {r?.tabWarnings > 0 && <span className="pill pill-warn" title="Times the student left the quiz tab">⚠ {r.tabWarnings} tab switch(es)</span>}
        </div>
      ))}

      {perQuestion.length > 0 && done.length > 0 && (
        <>
          <h4>Question by question</h4>
          {perQuestion.map(({ q, pct }, i) => (
            <div className="bar-row" key={q.id}>
              <span className="q-label">Q{i + 1}. {q.question}</span>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
              <span className={pct < 50 ? "q-hard" : ""}>{pct}% correct{pct < 50 ? " · hard" : ""}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function PostCard({ post, cls, user, isTeacher, api, results, quizzes }) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [work, setWork] = useState({ text: "", link: "" });
  const subs = api.submissions.filter((s) => s.postId === post.id);
  const mine = subs.find((s) => s.studentId === user.id);
  const myResult = [...results].reverse().find((r) => r.quizId === post.quizId && r.studentId === user.id);

  const sendComment = () => {
    if (!comment.trim()) return;
    api.addComment(cls.id, post.id, { by: user.name, text: comment.trim() });
    setComment("");
  };

  return (
    <Tilt className="glass-card post-card" onClick={() => setOpen(!open)}>
      <div className="post-head">
        <span><span className="post-icon">{ICON[post.type]}</span> <strong>{post.title}</strong></span>
        <span>
          {post.timeLimit > 0 && <span className="pill">⏱ {post.timeLimit} min</span>}
          {post.due && <span className="pill">Due {post.due}</span>}
        </span>
      </div>

      {open && (
        <div onClick={(e) => e.stopPropagation()} className="post-body">
          {post.body && <p>{post.body}</p>}
          <Attachments list={post.attachments} />
          {post.link && <a className="btn btn-outline" href={post.link} target="_blank" rel="noreferrer">Open resource ↗</a>}
          {post.type === "assignment" && post.latePenalty > 0 && <p className="muted">⏰ Late work loses {post.latePenalty}% of the marks per day.</p>}
          {post.rubric?.length > 0 && <p className="muted">Rubric: {post.rubric.map((r) => `${r.name} (${r.max})`).join(", ")}</p>}

          {post.type === "assignment" && isTeacher && (
            subs.length === 0 ? <p className="muted">No submissions yet.</p> :
            subs.map((s) => <GradeRow key={s.id + String(s.score)} sub={s} post={post} siblings={subs} onGrade={api.gradeSubmission} />)
          )}
          {post.type === "assignment" && !isTeacher && (
            mine ? (
              <div>
                <span className="pill pill-ok">Turned in</span>
                {mine.score !== null ? <h3>{mine.score} / {post.points}</h3> : <span className="muted"> Awaiting grade</span>}
                {mine.penalty > 0 && <p className="muted">Includes a late penalty of {mine.penalty}.</p>}
                {mine.feedback && <p>💬 {mine.feedback}</p>}
              </div>
            ) : (
              <div>
                <textarea rows="4" placeholder="Write your answer…" value={work.text} onChange={(e) => setWork({ ...work, text: e.target.value })} />
                <input placeholder="Link to Drive or file (optional)" value={work.link} onChange={(e) => setWork({ ...work, link: e.target.value })} />
                <button className="btn btn-primary" type="button" onClick={() => work.text.trim() && api.submitWork({ postId: post.id, classId: cls.id, studentId: user.id, studentName: user.name, ...work })}>Turn in</button>
              </div>
            )
          )}

          {post.type === "quiz" && !isTeacher && (
            <div className="row-gap">
              <Link className="btn btn-primary" to={`/student/quiz/${post.quizId}?limit=${post.timeLimit || 0}`}>{myResult ? "Retake quiz" : "Attempt quiz"}</Link>
              {myResult && <span className="pill pill-ok">Last score {myResult.percentage}%</span>}
            </div>
          )}
          {post.type === "quiz" && isTeacher && <QuizAnalytics post={post} cls={cls} results={results} quizzes={quizzes} />}

          <div className="comments">
            {post.comments.map((c) => <p key={c.id}><strong>{c.by}</strong> <span className="muted">{c.text}</span></p>)}
            <div className="row-gap">
              <input placeholder="Add a class comment…" value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendComment()} />
              <button className="btn btn-outline" type="button" onClick={sendComment}>Send</button>
            </div>
          </div>
        </div>
      )}
    </Tilt>
  );
}

// Join code with a one-tap copy, so teachers can paste it into a group chat.
function CopyCode({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button type="button" className="code-chip" onClick={copy} aria-label={`Join code ${code}. Copy`}>
      <span className="code-chip-label">Join code</span>
      <strong>{code}</strong>
      <span className="code-chip-action" aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function ClassRoom({ role }) {
  const { classId } = useParams();
  const user = getStorageData("currentUser", null);
  const api = useClasses();
  const { quizzes } = useQuizzes();
  const { quizResults } = useQuizResults();
  const { live } = useLiveClasses();
  const [tab, setTab] = useState("stream");
  const [adding, setAdding] = useState(null);
  const [noteForm, setNoteForm] = useState({ title: "", body: "", link: "" });
  const [mine, setMine] = useState({ title: "", body: "" });
  const isTeacher = role === "teacher";
  const cls = api.classes.find((c) => c.id === classId);

  if (!cls) {
    return <section className="student-page"><p>Class not found. <Link to={`/${role}/classes`}>Back to classes</Link></p></section>;
  }

  const activeLive = live.find((l) => l.active && l.classId === cls.id);
  const works = cls.posts.filter((p) => p.type === "assignment" || p.type === "quiz");
  const isDone = (studentId, p) =>
    p.type === "assignment"
      ? api.submissions.some((s) => s.postId === p.id && s.studentId === studentId)
      : quizResults.some((r) => r.quizId === p.quizId && r.studentId === studentId);
  const gradeText = (studentId, p) => {
    if (p.type === "quiz") {
      const r = [...quizResults].reverse().find((x) => x.quizId === p.quizId && x.studentId === studentId);
      return r ? `${r.percentage}%` : "—";
    }
    const s = api.submissions.find((x) => x.postId === p.id && x.studentId === studentId);
    if (!s) return "—";
    return s.score === null ? "⏳" : `${s.score}/${p.points}`;
  };

  const people = isTeacher ? cls.members : cls.members.filter((m) => m.id === user.id);
  const myNotes = api.notebook.filter((n) => n.classId === cls.id && n.studentId === user.id);
  const board = computeLeaderboard(cls, quizResults, api.submissions);

  const sessions = live.filter((l) => l.classId === cls.id).sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt));
  const attendance = getAttendance().filter((a) => a.classId === cls.id);
  const attended = (sid, liveId) => attendance.some((a) => a.studentId === sid && a.liveId === liveId);
  const attendancePct = (sid) => (sessions.length ? Math.round((sessions.filter((s) => attended(sid, s.id)).length / sessions.length) * 100) : 0);

  const tabs = [["stream", "Stream"], ["classwork", "Classwork"], ["notes", "Notes"], ["leaderboard", "Leaderboard"], ["attendance", isTeacher ? "Attendance" : "My attendance"], ["progress", "Progress"], ["grades", isTeacher ? "Gradebook" : "My grades"], ["people", "People"]];

  const postList = (list) =>
    list.map((p) => <PostCard key={p.id} post={p} cls={cls} user={user} isTeacher={isTeacher} api={api} results={quizResults} quizzes={quizzes} />);

  const exportGrades = () =>
    downloadCsv(`${cls.name}-gradebook.csv`, [["Student", ...works.map((p) => p.title)], ...cls.members.map((m) => [m.name, ...works.map((p) => gradeText(m.id, p))])]);
  const exportAttendance = () =>
    downloadCsv(`${cls.name}-attendance.csv`, [["Student", ...sessions.map((s) => new Date(s.startedAt).toLocaleString()), "Attendance %"], ...cls.members.map((m) => [m.name, ...sessions.map((s) => (attended(m.id, s.id) ? "Present" : "Absent")), attendancePct(m.id)])]);

  return (
    <section className="student-page classroom">
      <Link to={`/${role}/classes`} className="qz-exit">All classes</Link>

      <header className="class-head" style={{ "--hue": cls.hue }}>
        <div className="class-head-band" aria-hidden="true" />
        <div className="class-head-body">
          <div className="class-head-title">
            <h2>{cls.name}</h2>
            <p>{[cls.section, cls.teacherName, `${cls.members.length} student${cls.members.length === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="class-head-actions">
            {isTeacher && <CopyCode code={cls.code} />}
            {!isTeacher && activeLive && (
              <a className="btn btn-primary" href={activeLive.link} target="_blank" rel="noreferrer" onClick={() => markAttendance(activeLive, user)}>
                <span className="live-dot" aria-hidden="true" /> Join live class
              </a>
            )}
            {isTeacher && <StartLive cls={cls} />}
          </div>
        </div>
      </header>

      <div className="class-tabs" role="tablist" aria-label="Class sections">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? "class-tab class-tab-on" : "class-tab"} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {isTeacher && (tab === "stream" || tab === "classwork") && !adding && (
        <div className="row-gap add-row">
          {["announce", "material", "assignment", "quiz"].map((k) => (
            <button key={k} type="button" className="btn btn-outline" onClick={() => setAdding(k)}>
              {ICON[k]} {k === "announce" ? "Announcement" : k[0].toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      )}
      {adding && <Composer kind={adding} quizzes={quizzes} onPost={(p) => api.addPost(cls.id, p)} onClose={() => setAdding(null)} />}

      {tab === "stream" && (cls.posts.length ? postList(cls.posts) : <p className="muted">Nothing posted yet.</p>)}
      {tab === "classwork" && postList(cls.posts.filter((p) => p.type !== "announce"))}

      {tab === "notes" && (
        <div>
          <h3 className="section-title">📌 Class notes</h3>
          {isTeacher && (
            <form className="glass-card composer" onSubmit={(e) => { e.preventDefault(); if (!noteForm.title.trim()) return; api.addClassNote(cls.id, noteForm); setNoteForm({ title: "", body: "", link: "" }); }}>
              <input placeholder="Note title" value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} />
              <textarea rows="3" placeholder="Write notes for your students…" value={noteForm.body} onChange={(e) => setNoteForm({ ...noteForm, body: e.target.value })} />
              <input placeholder="Link (optional)" value={noteForm.link} onChange={(e) => setNoteForm({ ...noteForm, link: e.target.value })} />
              <button className="btn btn-primary" type="submit">Share note with class</button>
            </form>
          )}
          <div className="sticky-grid">
            {cls.notes.map((n, i) => <Sticky key={n.id} note={n} index={i} onDelete={isTeacher ? () => api.deleteClassNote(cls.id, n.id) : null} />)}
          </div>
          {cls.notes.length === 0 && <p className="muted">{isTeacher ? "Post your first note above." : "Your teacher hasn’t shared notes yet."}</p>}

          <h3 className="section-title">📓 My notebook <span className="muted">(private to you)</span></h3>
          <form className="glass-card composer" onSubmit={(e) => { e.preventDefault(); if (!mine.title.trim() && !mine.body.trim()) return; api.addNotebookEntry({ classId: cls.id, studentId: user.id, title: mine.title || "Untitled", body: mine.body }); setMine({ title: "", body: "" }); }}>
            <input placeholder="Title" value={mine.title} onChange={(e) => setMine({ ...mine, title: e.target.value })} />
            <textarea rows="3" placeholder="Jot down anything…" value={mine.body} onChange={(e) => setMine({ ...mine, body: e.target.value })} />
            <button className="btn btn-primary" type="submit">Save to notebook</button>
          </form>
          <div className="sticky-grid">
            {myNotes.map((n, i) => <Sticky key={n.id} note={n} index={i + 2} onDelete={() => api.deleteNotebookEntry(n.id)} />)}
          </div>
        </div>
      )}

      {tab === "leaderboard" && (
        <div className="glass-card table-wrap">
          <p className="muted">Points: quiz best scores, plus 20 for each assignment turned in and up to 30 more for its marks.</p>
          <table>
            <thead><tr><th>#</th><th>Student</th><th>Points</th><th>Done</th><th>Badges</th></tr></thead>
            <tbody>
              {board.map((row, i) => (
                <tr key={row.member.id} className={row.member.id === user.id ? "me-row" : ""}>
                  <td>{i + 1}</td><td>{row.member.name}</td><td><strong>{row.points}</strong></td><td>{row.done}/{row.total}</td>
                  <td>{row.badges.map((b) => <span className="badge" key={b}>{b}</span>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {board.length === 0 && <p className="muted">No students have joined yet.</p>}
        </div>
      )}

      {tab === "attendance" && (
        <div className="glass-card table-wrap">
          {isTeacher && cls.members.length > 0 && sessions.length > 0 && (
            <div className="row-gap"><button type="button" className="btn btn-outline" onClick={exportAttendance}>⬇ Export Excel (CSV)</button></div>
          )}
          {sessions.length === 0 ? <p className="muted">No live classes have been held yet. Attendance is recorded when a student clicks Join live class.</p> : (
            <table>
              <thead><tr><th>Student</th>{sessions.map((s) => <th key={s.id}>{new Date(s.startedAt).toLocaleDateString()}</th>)}<th>Attendance</th></tr></thead>
              <tbody>
                {(isTeacher ? cls.members : cls.members.filter((m) => m.id === user.id)).map((m) => (
                  <tr key={m.id}><td>{m.name}</td>{sessions.map((s) => <td key={s.id}>{attended(m.id, s.id) ? "✅" : "—"}</td>)}<td><strong>{attendancePct(m.id)}%</strong></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "progress" && (
        <div>
          <h3 className="section-title">Work completed</h3>
          <div className="class-grid">
            {people.map((m, i) => {
              const done = works.filter((p) => isDone(m.id, p)).length;
              const value = works.length ? done / works.length : 0;
              return (
                <div className="glass-card orb-card" key={m.id}>
                  <div className="orb"><Ring value={value} delay={300 + i * 250} /></div>
                  <h3>{m.name}</h3>
                  <span className="muted">{done} of {works.length} tasks done</span>
                </div>
              );
            })}
          </div>
          {people.length === 0 && <p className="muted">Students appear here once they join with code {cls.code}.</p>}
        </div>
      )}

      {tab === "grades" && (
        <div className="glass-card table-wrap">
          {isTeacher && (
            <div className="row-gap no-print">
              <button type="button" className="btn btn-outline" onClick={exportGrades}>⬇ Export Excel (CSV)</button>
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>🖨 Print / Save as PDF</button>
            </div>
          )}
          <table>
            <thead><tr><th>Student</th>{works.map((p) => <th key={p.id}>{p.title}</th>)}</tr></thead>
            <tbody>
              {people.map((m) => (
                <tr key={m.id}><td>{m.name}</td>{works.map((p) => <td key={p.id}>{gradeText(m.id, p)}</td>)}</tr>
              ))}
            </tbody>
          </table>
          {people.length === 0 && <p className="muted">No students yet.</p>}
        </div>
      )}

      {tab === "people" && (
        <div className="glass-card">
          <h3>Teacher</h3>
          <p>🎓 {cls.teacherName} <span className="muted">{cls.teacherEmail}</span></p>
          <h3>Students ({cls.members.length})</h3>
          {cls.members.map((m) => <p key={m.id}>🎒 {m.name} <span className="muted">{m.email}</span></p>)}
          {cls.members.length === 0 && <p className="muted">Share code {cls.code} to invite students.</p>}
        </div>
      )}
    </section>
  );
}

export default ClassRoom;
