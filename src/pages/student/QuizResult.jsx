import { useEffect, useState } from "react";
import { getStorageData } from "../../utils/localStorage";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizResults from "../../hooks/useQuizResults";

// Counts from 0 up to the score once, unless the person prefers less motion.
function useCountUp(target) {
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [value, setValue] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) { setValue(target); return undefined; }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduce]);
  return value;
}

const duration = (sec) => {
  if (!sec && sec !== 0) return null;
  const m = Math.floor(sec / 60);
  return m ? `${m} min ${sec % 60} s` : `${sec} s`;
};

function QuizResult() {
  const { quizId } = useParams();
  const { quizResults } = useQuizResults();
  const [wrongOnly, setWrongOnly] = useState(false);

  const me = getStorageData("currentUser", null);
  const result = [...quizResults]
    .reverse()
    .find((item) => item.quizId === quizId && (!item.studentId || item.studentId === me?.id));

  const shown = useCountUp(result ? result.percentage : 0);

  if (!result) {
    return (
      <section className="student-page">
        <EmptyState message="No result for this quiz yet. Attempt it first to see your score here." />
        <Link to="/student/quiz-list" className="btn btn-primary">Back to quizzes</Link>
      </section>
    );
  }

  const verdict = result.percentage >= 80 ? "Strong result" : result.percentage >= 50 ? "Good effort" : "Worth another go";
  const tone = result.percentage >= 80 ? "good" : result.percentage >= 50 ? "mid" : "low";
  const wrongCount = result.totalQuestions - result.correctAnswers;
  const items = result.questions
    .map((q, i) => ({ q, i, picked: result.selectedAnswers[q.id], ok: result.selectedAnswers[q.id] === q.correctAnswer }))
    .filter((x) => !wrongOnly || !x.ok);

  return (
    <section className="student-page qr">
      <Link to="/student/quiz-list" className="qz-exit">All quizzes</Link>

      <div className={`qr-hero qr-${tone}`}>
        <div className="qr-ring" style={{ "--p": shown }} role="img" aria-label={`Score ${result.percentage} percent`}>
          <span>{shown}%</span>
        </div>
        <div className="qr-copy">
          <h2>{verdict}</h2>
          <p className="qr-meta">{result.quizTitle}{result.subjectName ? ` · ${result.subjectName}` : ""}</p>
          <dl className="qr-stats">
            <div><dt>Correct</dt><dd>{result.correctAnswers} of {result.totalQuestions}</dd></div>
            {duration(result.timeTakenSec) && <div><dt>Time</dt><dd>{duration(result.timeTakenSec)}</dd></div>}
            {result.tabWarnings > 0 && <div><dt>Left the tab</dt><dd>{result.tabWarnings}×</dd></div>}
          </dl>
          <div className="dash-actions">
            <Link to={`/student/quiz/${result.quizId}`} className="btn btn-primary">Try again</Link>
            <Link to="/student/quiz-list" className="btn btn-outline">Back to quizzes</Link>
          </div>
        </div>
      </div>

      <section className="dash-panel qr-review" aria-labelledby="review-heading">
        <div className="section-heading-row">
          <h3 id="review-heading">Review your answers</h3>
          {wrongCount > 0 && (
            <label className="qr-filter">
              <input type="checkbox" checked={wrongOnly} onChange={(e) => setWrongOnly(e.target.checked)} />
              Only show the {wrongCount} I got wrong
            </label>
          )}
        </div>

        <ol className="qr-list">
          {items.map(({ q, i, picked, ok }) => (
            <li key={q.id} className={ok ? "qr-item qr-item-ok" : "qr-item qr-item-bad"}>
              <span className="qr-mark" aria-label={ok ? "Correct" : "Wrong"}>{ok ? "✓" : "✕"}</span>
              <div>
                <p className="qr-q"><span>{i + 1}.</span> {q.question}</p>
                {ok ? (
                  <p className="qr-a">Your answer: <strong>{picked}</strong></p>
                ) : (
                  <>
                    <p className="qr-a qr-a-bad">Your answer: <strong>{picked || "Not answered"}</strong></p>
                    <p className="qr-a">Correct answer: <strong>{q.correctAnswer}</strong></p>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

export default QuizResult;
