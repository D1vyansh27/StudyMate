import { getStorageData } from "../../utils/localStorage";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizResults from "../../hooks/useQuizResults";

function QuizResult() {
  const { quizId } = useParams();
  const { quizResults } = useQuizResults();

  const me = getStorageData("currentUser", null);
  const result = [...quizResults]
    .reverse()
    .find((item) => item.quizId === quizId && (!item.studentId || item.studentId === me?.id));

  if (!result) {
    return (
      <section className="student-page">
        <EmptyState message="No result found for this quiz." />

        <Link to="/student/quiz-list" className="btn btn-primary">
          Back to Quizzes
        </Link>
      </section>
    );
  }

  const percentageColor =
    result.percentage >= 70
      ? "result-percentage-good"
      : result.percentage >= 40
      ? "result-percentage-average"
      : "result-percentage-low";

  return (
    <section className="student-page">
      <Link to="/student/quiz-list" className="text-link">
        ← Back to Quizzes
      </Link>

      <div className="page-heading result-heading">
        <div>
          <p className="page-eyebrow">QUIZ RESULT</p>
          <h2>{result.quizTitle}</h2>
          <p>
            {result.subjectName} · {result.topicName}
          </p>
        </div>

        <div className={`result-score-box ${percentageColor}`}>
          <strong>{result.percentage}%</strong>
          <span>
            {result.correctAnswers} / {result.totalQuestions} correct
          </span>
        </div>
      </div>

      <section className="result-review-section">
        <h3>Question Review</h3>

        <div className="result-review-list">
          {result.questions.map((question, index) => {
            const selectedOption = result.selectedAnswers[question.id];
            const isCorrect = selectedOption === question.correctAnswer;

            return (
              <article
                className={`review-question-card ${
                  isCorrect ? "review-correct" : "review-incorrect"
                }`}
                key={question.id}
              >
                <h4>
                  {index + 1}. {question.question}
                </h4>

                <div className="review-options">
                  {question.options.map((option, optionIndex) => {
                    const optionLetter = String.fromCharCode(65 + optionIndex);

                    const isSelected = selectedOption === option;
                    const isCorrectOption = option === question.correctAnswer;

                    let optionClass = "review-option";

                    if (isCorrectOption) {
                      optionClass += " review-option-correct";
                    }

                    if (isSelected && !isCorrect) {
                      optionClass += " review-option-selected-incorrect";
                    }

                    return (
                      <p key={`${question.id}-${optionIndex}`} className={optionClass}>
                        <strong>{optionLetter}.</strong> {option}

                        {isCorrectOption && (
                          <span className="correct-answer-label">
                            Correct
                          </span>
                        )}

                        {isSelected && !isCorrect && (
                          <span className="selected-incorrect-label">
                            Your answer
                          </span>
                        )}
                      </p>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}

export default QuizResult;