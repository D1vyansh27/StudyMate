import { useState } from "react";
import { Link } from "react-router-dom";
import useQuizzes from "../../hooks/useQuizzes";
import useTeacherSubjects from "../../hooks/useTeacherSubjects";
import useQuestionBank from "../../hooks/useQuestionBank";

const blankQuestion = () => ({ question: "", options: ["", "", "", ""], correct: 0 });

function ManualQuizForm({ onSaved }) {
  const { teacherSubjects } = useTeacherSubjects();
  const { addQuiz } = useQuizzes();
  const [form, setForm] = useState({ title: "", subjectId: "", topicId: "", difficulty: "easy" });
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [error, setError] = useState("");
  const { bank, addMany } = useQuestionBank();
  const [showBank, setShowBank] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
  const [picked, setPicked] = useState([]);

  const addFromBank = () => {
    const chosen = bank
      .filter((q) => picked.includes(q.id))
      .map((q) => ({ question: q.question, options: [...q.options], correct: Math.max(0, q.options.indexOf(q.correctAnswer)) }));
    if (!chosen.length) return;
    setQuestions((qs) => [...qs.filter((q) => q.question.trim()), ...chosen]);
    setPicked([]);
    setShowBank(false);
  };

  const subject = teacherSubjects.find((s) => s.id === form.subjectId);
  const edit = (i, fn) => setQuestions((qs) => qs.map((q, j) => (j === i ? fn(q) : q)));

  const handleSave = (event) => {
    event.preventDefault();

    if (form.title.trim().length < 3) return setError("Please enter a quiz title with at least 3 characters.");
    if (!subject) return setError("Please choose a subject.");

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const opts = q.options.map((o) => o.trim());
      if (!q.question.trim()) return setError(`Question ${i + 1} is empty.`);
      if (opts.some((o) => !o)) return setError(`Fill in all 4 options for question ${i + 1}.`);
      if (new Set(opts.map((o) => o.toLowerCase())).size < 4) return setError(`Question ${i + 1} has two identical options.`);
    }

    const topic = subject.topics.find((t) => t.id === form.topicId);
    addQuiz({
      title: form.title.trim(),
      subjectId: subject.id,
      subjectName: subject.name,
      topicId: topic?.id || "",
      topicName: topic?.name || "General",
      difficulty: form.difficulty,
      source: "manual",
      questions: questions.map((q, i) => {
        const options = q.options.map((o) => o.trim());
        return { id: `manual-${Date.now()}-${i}`, question: q.question.trim(), options, correctAnswer: options[q.correct] };
      }),
    });
    addMany(
      questions.map((q) => {
        const options = q.options.map((o) => o.trim());
        return { question: q.question.trim(), options, correctAnswer: options[q.correct] };
      }),
      { subjectName: subject.name, topicName: topic?.name || "" }
    );
    setError("");
    setTimeout(onSaved, 400);
  };

  if (teacherSubjects.length === 0) {
    return <p>Add a subject first on the <Link to="/teacher/subjects">Subjects page</Link>, then come back.</p>;
  }

  return (
    <section className="add-section">
      <form className="material-form" onSubmit={handleSave}>
        <div className="form-field">
          <label htmlFor="mTitle">Quiz Title</label>
          <input id="mTitle" className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Example: Chapter 2 Test" />
        </div>

        <div className="question-settings-grid">
          <div className="form-field">
            <label htmlFor="mSubject">Subject</label>
            <select id="mSubject" className="form-input" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value, topicId: "" })}>
              <option value="">Select subject</option>
              {teacherSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="mTopic">Topic (optional)</label>
            <select id="mTopic" className="form-input" value={form.topicId} onChange={(e) => setForm({ ...form, topicId: e.target.value })}>
              <option value="">General</option>
              {(subject?.topics || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="mDiff">Difficulty</label>
            <select id="mDiff" className="form-input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="row-gap">
          <button type="button" className="btn btn-outline" onClick={() => setShowBank(!showBank)}>📚 Add from question bank ({bank.length})</button>
        </div>
        {showBank && (
          <div className="glass-card">
            <input placeholder="Search the bank…" value={bankSearch} onChange={(e) => setBankSearch(e.target.value)} />
            {bank.filter((q) => q.question.toLowerCase().includes(bankSearch.toLowerCase())).slice(0, 30).map((q) => (
              <label key={q.id} className="bank-pick">
                <input type="checkbox" style={{ width: "auto" }} checked={picked.includes(q.id)} onChange={() => setPicked((p) => (p.includes(q.id) ? p.filter((x) => x !== q.id) : [...p, q.id]))} />
                {q.question}
              </label>
            ))}
            {bank.length === 0 && <p className="muted">Your bank is empty. Questions from saved quizzes are added here automatically.</p>}
            <button type="button" className="btn btn-primary" onClick={addFromBank}>Add selected</button>
          </div>
        )}

        {questions.map((q, i) => (
          <div className="glass-card manual-question" key={i}>
            <div className="post-head">
              <strong>Question {i + 1}</strong>
              {questions.length > 1 && (
                <button type="button" className="btn btn-outline" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}>Remove</button>
              )}
            </div>
            <input className="form-input" placeholder="Type the question" value={q.question} onChange={(e) => edit(i, (x) => ({ ...x, question: e.target.value }))} />
            {q.options.map((opt, j) => (
              <div className="row-gap" key={j}>
                <input type="radio" name={`correct-${i}`} aria-label={`Option ${j + 1} is correct`} checked={q.correct === j} onChange={() => edit(i, (x) => ({ ...x, correct: j }))} style={{ width: "auto", flex: "none" }} />
                <input className="form-input" placeholder={`Option ${j + 1}${q.correct === j ? " (correct answer)" : ""}`} value={opt} onChange={(e) => edit(i, (x) => ({ ...x, options: x.options.map((o, k) => (k === j ? e.target.value : o)) }))} />
              </div>
            ))}
          </div>
        ))}

        {error && <p className="form-error">{error}</p>}

        <div className="row-gap">
          <button type="button" className="btn btn-outline" onClick={() => setQuestions([...questions, blankQuestion()])}>+ Add question</button>
          <button type="submit" className="btn btn-primary">Save quiz</button>
        </div>
      </form>
    </section>
  );
}

export default ManualQuizForm;
