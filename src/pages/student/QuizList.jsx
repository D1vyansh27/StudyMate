import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";

function QuizList() {
  const { quizzes } = useQuizzes();

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">PRACTICE QUIZZES</p>
          <h2>Available Quizzes</h2>
          <p>
            Attempt MCQ quizzes created by your teachers from study material.
          </p>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState message="No quizzes yet. They appear here when a teacher in your classes publishes one." action={{ to: "/student/classes", label: "Go to classes" }} />
      ) : (
        <div className="quiz-grid student-quiz-grid">
          {quizzes.map((quiz) => (
            <article className="quiz-card" key={quiz.id}>
              <p className="page-eyebrow">MCQ QUIZ</p>
              <h3>{quiz.title}</h3>

              <p className="quiz-card-meta">
                {quiz.subjectName} · {quiz.topicName}
              </p>

              <p className="quiz-card-meta">
                {quiz.questions.length} questions · {quiz.difficulty}
              </p>

              <Link
                to={`/student/quiz/${quiz.id}`}
                className="btn btn-primary quiz-attempt-btn"
              >
                Attempt Quiz
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default QuizList;