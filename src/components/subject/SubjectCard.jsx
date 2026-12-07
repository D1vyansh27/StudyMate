import { Link } from "react-router-dom";
import ProgressBar from "../common/ProgressBar";

function SubjectCard({ subject, progress }) {
  return (
    <article className="subject-card">
      <h3>{subject.name}</h3>

      <p>
        Topics: {subject.topics.length}
      </p>

      <p>
        Progress: <strong>{progress}%</strong>
      </p>

      <ProgressBar progress={progress} />

      <Link to={`/student/subjects/${subject.id}`} className="text-link">
        View topics
      </Link>
    </article>
  );
}

export default SubjectCard;