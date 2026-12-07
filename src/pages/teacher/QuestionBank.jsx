import { useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useQuestionBank from "../../hooks/useQuestionBank";

const blank = { subjectName: "", topicName: "", question: "", options: ["", "", "", ""], correct: 0 };

function QuestionBank() {
  const { bank, addMany, removeQuestion } = useQuestionBank();
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const save = (event) => {
    event.preventDefault();
    const options = form.options.map((o) => o.trim());
    if (!form.question.trim()) return setError("Please type the question.");
    if (options.some((o) => !o)) return setError("Fill in all 4 options.");
    if (new Set(options.map((o) => o.toLowerCase())).size < 4) return setError("Two options are identical.");
    addMany([{ question: form.question.trim(), options, correctAnswer: options[form.correct] }], { subjectName: form.subjectName.trim(), topicName: form.topicName.trim() });
    setForm({ ...blank, subjectName: form.subjectName, topicName: form.topicName });
    setError("");
  };

  const shown = bank.filter((q) => `${q.question} ${q.subjectName} ${q.topicName}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">QUESTION BANK</p>
          <h2>Reusable questions</h2>
          <p>Save questions once and reuse them in any manual quiz. Questions from quizzes you create are saved here automatically.</p>
        </div>
      </div>

      <form className="glass-card" onSubmit={save}>
        <div className="row-gap">
          <input placeholder="Subject (optional)" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} />
          <input placeholder="Topic (optional)" value={form.topicName} onChange={(e) => setForm({ ...form, topicName: e.target.value })} />
        </div>
        <input placeholder="Question" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
        {form.options.map((opt, j) => (
          <div className="row-gap" key={j} style={{ flexWrap: "nowrap" }}>
            <input type="radio" name="bank-correct" aria-label={`Option ${j + 1} is correct`} checked={form.correct === j} onChange={() => setForm({ ...form, correct: j })} style={{ width: "auto", flex: "none" }} />
            <input placeholder={`Option ${j + 1}${form.correct === j ? " (correct answer)" : ""}`} value={opt} onChange={(e) => setForm({ ...form, options: form.options.map((o, k) => (k === j ? e.target.value : o)) })} />
          </div>
        ))}
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary">Save to bank</button>
      </form>

      <h3 className="section-title">Saved questions ({bank.length})</h3>
      <input placeholder="Search questions…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search questions" />
      {shown.length === 0 ? <EmptyState message="No questions yet." /> : shown.map((q) => (
        <div className="glass-card" key={q.id}>
          <div className="post-head">
            <strong>{q.question}</strong>
            <button type="button" className="btn btn-outline" onClick={() => removeQuestion(q.id)}>Delete</button>
          </div>
          <p className="muted">{[q.subjectName, q.topicName].filter(Boolean).join(" · ") || "Untagged"}</p>
          <p>{q.options.map((o) => (o === q.correctAnswer ? `✅ ${o}` : o)).join("   |   ")}</p>
        </div>
      ))}
    </section>
  );
}

export default QuestionBank;
