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

  if (!quiz) {
    return (
      <section className="student-page">
        <EmptyState message="Quiz not found. It may have been removed or the link is incorrect." />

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
    if (!force && Object.keys(selectedAnswers).length !== quiz.questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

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

  const isAllAnswered =
    Object.keys(selectedAnswers).length === quiz.questions.length;

  return (
    <section className="student-page">
      <Link to="/student/quiz-list" className="text-link">
        ← Back to Quizzes
      </Link>

      <div className="page-heading quiz-attempt-heading">
        <div>
          <p className="page-eyebrow">QUIZ ATTEMPT</p>
          <h2>{quiz.title}</h2>
          <p>
            {quiz.subjectName} · {quiz.topicName} · {quiz.difficulty}
          </p>
        </div>

        <strong className="quiz-question-count">
          {quiz.questions.length} Questions
        </strong>

        {limit > 0 && (
          <strong className={`quiz-timer ${secondsLeft <= 30 ? "quiz-timer-low" : ""}`} role="timer">
            ⏱ {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
          </strong>
        )}
      </div>

      {warnings > 0 && !submitted && (
        <p className="form-error quiz-warning" role="alert">
          ⚠ You left this tab {warnings} time(s). Your teacher can see this.
        </p>
      )}

      <section className="quiz-attempt-list">
        {shuffled.map((question, index) => {
          const selectedOption = selectedAnswers[question.id];

          return (
            <article className="attempt-question-card" key={question.id}>
              <h3>
                {index + 1}. {question.question}
              </h3>

              <div className="attempt-options">
                {question.options.map((option, optionIndex) => {
                  const optionLetter = String.fromCharCode(65 + optionIndex);

                  const isSelected = selectedOption === option;

                  return (
                    <label
                      key={`${question.id}-${optionIndex}`}
                      className={`attempt-option ${
                        isSelected ? "attempt-option-selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option}
                        checked={isSelected}
                        onChange={() =>
                          handleOptionSelect(question.id, option)
                        }
                        disabled={submitted}
                        className="sr-only"
                      />

                      <span className="option-letter">{optionLetter}.</span>
                      <span className="option-text">{option}</span>
                    </label>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      {!submitted && (
        <div className="quiz-submit-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleSubmit(false)}
            disabled={!isAllAnswered}
          >
            Submit Quiz
          </button>

          {!isAllAnswered && (
            <p className="small-muted-text">
              Answer all questions before submitting.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default QuizAttempt;