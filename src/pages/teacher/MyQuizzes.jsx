import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";

function MyQuizzes() {
  const { quizzes } = useQuizzes();

  return (
    <section className="teacher-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">MY QUIZZES</p>
          <h2>Created Quizzes</h2>
          <p>Preview the quizzes you have created from teaching material.</p>
        </div>

        <Link to="/teacher/create-quiz" className="btn btn-primary">
          Create New Quiz
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState message="No quizzes yet. Create your first one from your material." action={{ to: "/teacher/create-quiz", label: "Create quiz" }} />
      ) : (
        <div className="quiz-grid">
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
                to={`/teacher/quizzes/${quiz.id}`}
                className="text-link quiz-preview-link"
              >
                Preview Quiz →
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyQuizzes;