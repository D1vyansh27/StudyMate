import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import ProgressBar from "../../components/common/ProgressBar";
import TopicCard from "../../components/subject/TopicCard";
import useSubjects from "../../hooks/useSubjects";

function SubjectDetails() {
  const { subjectId } = useParams();
  const { subjects, addTopic, updateTopicStatus, getProgress } = useSubjects();

  const [topicName, setTopicName] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const subject = subjects.find((item) => item.id === subjectId);

  if (!subject) {
    return (
      <section className="student-page">
        <h2>Subject Not Found</h2>
        <p>This subject does not exist.</p>

        <Link to="/student/subjects" className="btn btn-primary">
          Back to Subjects
        </Link>
      </section>
    );
  }

  const progress = getProgress(subject);

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanName = topicName.trim();

    if (cleanName.length < 2) {
      setError("Please enter a topic name of at least 2 characters.");
      inputRef.current.focus();
      return;
    }

    const topicExists = subject.topics.some((topic) => {
      return topic.name.toLowerCase() === cleanName.toLowerCase();
    });

    if (topicExists) {
      setError("This topic already exists.");
      inputRef.current.focus();
      return;
    }

    addTopic(subjectId, cleanName);
    setTopicName("");
    setError("");
    inputRef.current.focus();
  };

  const handleStatusChange = (topicId, newStatus) => {
    updateTopicStatus(subjectId, topicId, newStatus);
  };

  return (
    <section className="student-page">
      <Link to="/student/subjects" className="text-link">
        ← Back to Subjects
      </Link>

      <div className="page-heading subject-heading">
        <div>
          <p className="page-eyebrow">SUBJECT DETAILS</p>
          <h2>{subject.name}</h2>
          <p>Add topics and update their completion status.</p>
        </div>

        <strong className="progress-number">{progress}%</strong>
      </div>

      <ProgressBar progress={progress} />

      <section className="add-section">
        <h3>Add Topic</h3>

        <form className="add-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="topicName">Topic Name</label>

            <input
              ref={inputRef}
              id="topicName"
              type="text"
              value={topicName}
              onChange={(event) => {
                setTopicName(event.target.value);
                setError("");
              }}
              placeholder="Example: JavaScript"
              className="form-input"
            />

            {error && <p className="form-error">{error}</p>}
          </div>

          <button type="submit" className="btn btn-primary">
            Add Topic
          </button>
        </form>
      </section>

      <section className="subject-list-section">
        <h3>Topics</h3>

        {subject.topics.length === 0 ? (
          <EmptyState message="No topics yet. Add your first topic above." />
        ) : (
          <div className="topics-list">
            {subject.topics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default SubjectDetails;