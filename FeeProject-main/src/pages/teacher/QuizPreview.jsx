import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";

function QuizPreview() {
  const { quizId } = useParams();
  const { quizzes } = useQuizzes();

  const quiz = quizzes.find((item) => item.id === quizId);

  if (!quiz) {
    return (
      <section className="teacher-page">
        <EmptyState message="Quiz not found. It may have been removed or the link is incorrect." />

        <Link to="/teacher/quizzes" className="btn btn-primary">
          Back to My Quizzes
        </Link>
      </section>
    );
  }

  return (
    <section className="teacher-page">
      <Link to="/teacher/quizzes" className="text-link">
        ← Back to My Quizzes
      </Link>

      <div className="page-heading quiz-preview-heading">
        <div>
          <p className="page-eyebrow">QUIZ PREVIEW</p>
          <h2>{quiz.title}</h2>
          <p>
            {quiz.subjectName} · {quiz.topicName} · {quiz.difficulty}
          </p>
        </div>

        <strong className="quiz-question-count">
          {quiz.questions.length} Questions
        </strong>
      </div>

      <section className="quiz-preview-list">
        {quiz.questions.map((question, index) => (
          <article className="preview-question-card" key={question.id}>
            <h3>
              {index + 1}. {question.question}
            </h3>

            <div className="preview-options">
              {question.options.map((option, optionIndex) => {
                const optionLetter = String.fromCharCode(65 + optionIndex);

                return (
                  <p
                    key={`${question.id}-${optionIndex}`}
                    className={
                      option === question.correctAnswer
                        ? "preview-option preview-option-correct"
                        : "preview-option"
                    }
                  >
                    <strong>{optionLetter}.</strong> {option}
                    {option === question.correctAnswer && (
                      <span className="correct-answer-label">
                        Correct Answer
                      </span>
                    )}
                  </p>
                );
              })}
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}

export default QuizPreview;