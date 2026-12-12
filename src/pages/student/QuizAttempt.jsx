import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";
import { getStorageData } from "../../utils/localStorage";
import { useEffect, useMemo, useRef, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";
import useQuizResults from "../../hooks/useQuizResults";

function QuizAttempt() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const { quizzes } = useQuizzes();
  const { addQuizResult } = useQuizResults();

  const quiz = quizzes.find((item) => item.id === quizId);

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [params] = useSearchParams();
  const limit = Number(params.get("limit")) || 0;
  const [secondsLeft, setSecondsLeft] = useState(limit * 60);
  const [warnings, setWarnings] = useState(0);
  const startedAt = useRef(Date.now());
  const submitRef = useRef(() => {});

  // Questions and options are shuffled for every attempt.
  const shuffled = useMemo(() => {
    if (!quiz) return [];
    return [...quiz.questions]
      .sort(() => Math.random() - 0.5)
      .map((q) => ({ ...q, options: [...q.options].sort(() => Math.random() - 0.5) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId, quizzes.length]);

  useEffect(() => {
    if (!limit || submitted || !quiz) return undefined;
    if (secondsLeft <= 0) {
      submitRef.current(true);
      return undefined;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, limit, submitted, quiz]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden && !submitted) setWarnings((w) => w + 1);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [submitted]);

  const [current, setCurrent] = useState(0);
  const total = shuffled.length;

  // Keys 1-4 (or A-D) pick an option, arrow keys move between questions.
  useEffect(() => {
    if (!quiz || submitted) return undefined;
    const onKey = (e) => {
      if (e.target.closest && e.target.closest("textarea, input[type=text]")) return;
      const q = shuffled[current];
      if (!q) return;
      const key = e.key.toLowerCase();
      const idx = "1234".includes(key) && key !== "" ? Number(key) - 1 : "abcd".indexOf(key);
      if (idx >= 0 && idx < q.options.length) {
        setSelectedAnswers((prev) => ({ ...prev, [q.id]: q.options[idx] }));
      } else if (e.key === "ArrowRight") {
        setCurrent((c) => Math.min(total - 1, c + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrent((c) => Math.max(0, c - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiz, submitted, shuffled, current, total]);

  if (!quiz) {
    return (
      <section className="student-page">
        <EmptyState message="This quiz no longer exists or the link is wrong." />

        <Link to="/student/quiz-list" className="btn btn-primary">
          Back to Quizzes
        </Link>
      </section>
    );
  }

  const handleOptionSelect = (questionId, option) => {
    if (submitted) {
      return;
    }

    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: option,
    });
  };

  const handleSubmit = (force = false) => {
    if (submitted) return;
    if (!force && Object.keys(selectedAnswers).length !== quiz.questions.length) return;

    let correctCount = 0;

    quiz.questions.forEach((question) => {
      if (selectedAnswers[question.id] === question.correctAnswer) {
        correctCount += 1;
      }
    });

    const percentage = Math.round((correctCount / quiz.questions.length) * 100);

    const resultData = {
      quizId: quiz.id,
      studentId: getStorageData("currentUser", null)?.id,
      quizTitle: quiz.title,
      subjectName: quiz.subjectName,
      topicName: quiz.topicName,
      totalQuestions: quiz.questions.length,
      correctAnswers: correctCount,
      percentage,
      selectedAnswers,
      questions: quiz.questions,
      timeLimit: limit,
      timeTakenSec: Math.round((Date.now() - startedAt.current) / 1000),
      tabWarnings: warnings,
    };

    addQuizResult(resultData);
    setSubmitted(true);

    setTimeout(() => {
      navigate(`/student/result/${resultData.quizId}`);
    }, 500);
  };

  submitRef.current = handleSubmit;

  const answeredCount = Object.keys(selectedAnswers).length;
  const isAllAnswered = answeredCount === quiz.questions.length;
  const question = shuffled[current];
  const selectedOption = question ? selectedAnswers[question.id] : undefined;
  const isLast = current === total - 1;
  const ringFraction = limit ? secondsLeft / (limit * 60) : 0;
  const clock = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  const choose = (option) => {
    handleOptionSelect(question.id, option);
  };

  return (
    <section className="student-page qz">
      <header className="qz-top">
        <Link to="/student/quiz-list" className="qz-exit">Leave quiz</Link>
        <div className="qz-title">
          <h2>{quiz.title}</h2>
          <p>{[quiz.subjectName, quiz.topicName, quiz.difficulty].filter(Boolean).join(" · ")}</p>
        </div>
        {limit > 0 && (
          <div className={secondsLeft <= 30 ? "qz-timer qz-timer-low" : "qz-timer"} role="timer" aria-label={`${clock} left`}>
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle cx="22" cy="22" r="19" className="qz-timer-track" />
              <circle cx="22" cy="22" r="19" className="qz-timer-fill" style={{ strokeDashoffset: 119.4 * (1 - ringFraction) }} />
            </svg>
            <span>{clock}</span>
          </div>
        )}
      </header>

      <nav className="qz-strip" aria-label="Questions">
        {shuffled.map((q, i) => (
          <button
            key={q.id}
            type="button"
            className={["qz-dot", i === current && "qz-dot-current", selectedAnswers[q.id] && "qz-dot-done"].filter(Boolean).join(" ")}
            aria-label={`Question ${i + 1}${selectedAnswers[q.id] ? ", answered" : ""}`}
            aria-current={i === current ? "step" : undefined}
            onClick={() => setCurrent(i)}
          />
        ))}
      </nav>

      {warnings > 0 && !submitted && (
        <p className="form-error quiz-warning" role="alert">
          You left this tab {warnings} time{warnings === 1 ? "" : "s"}. Your teacher can see this.
        </p>
      )}

      {question && (
        <article className="qz-card" key={question.id}>
          <p className="qz-count">Question {current + 1} of {total}</p>
          <h3 className="qz-question">{question.question}</h3>

          <div className="qz-options" role="radiogroup" aria-label="Answers">
            {question.options.map((option, optionIndex) => {
              const isSelected = selectedOption === option;
              return (
                <label key={`${question.id}-${optionIndex}`} className={isSelected ? "qz-option qz-option-on" : "qz-option"}>
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option}
                    checked={isSelected}
                    onChange={() => choose(option)}
                    disabled={submitted}
                    className="sr-only"
                  />
                  <kbd className="qz-key">{optionIndex + 1}</kbd>
                  <span className="qz-option-text">{option}</span>
                </label>
              );
            })}
          </div>
        </article>
      )}

      {!submitted && (
        <footer className="qz-nav">
          <button type="button" className="btn btn-outline" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
            Previous
          </button>
          <p className="qz-answered">{answeredCount} of {total} answered</p>
          {isLast || isAllAnswered ? (
            <button type="button" className="btn btn-primary" onClick={() => handleSubmit(false)} disabled={!isAllAnswered}>
              Submit quiz
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setCurrent((c) => Math.min(total - 1, c + 1))}>
              Next question
            </button>
          )}
        </footer>
      )}
      {!submitted && <p className="qz-hint">Tip: press 1–4 to answer and the arrow keys to move.</p>}
      {submitted && <p className="qz-hint" role="status">Submitted. Opening your result…</p>}
    </section>
  );
}

export default QuizAttempt;