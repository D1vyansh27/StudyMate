import { useRef, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useTeacherSubjects from "../../hooks/useTeacherSubjects";
import useSubjectClasses from "../../hooks/useSubjectClasses";

function Subjects() {
  const { teacherSubjects, addTeacherSubject, addTeacherTopic } =
    useTeacherSubjects();
  const { classBySubject } = useSubjectClasses(teacherSubjects);
  const [copied, setCopied] = useState("");

  const [subjectName, setSubjectName] = useState("");
  const [topicInputs, setTopicInputs] = useState({});
  const [error, setError] = useState("");
  const subjectInputRef = useRef(null);

  const handleAddSubject = (event) => {
    event.preventDefault();

    const cleanName = subjectName.trim();

    if (cleanName.length < 2) {
      setError("Please enter a subject name with at least 2 characters.");
      subjectInputRef.current.focus();
      return;
    }

    const subjectExists = teacherSubjects.some((subject) => {
      return subject.name.toLowerCase() === cleanName.toLowerCase();
    });

    if (subjectExists) {
      setError("This subject already exists.");
      subjectInputRef.current.focus();
      return;
    }

    addTeacherSubject(cleanName);
    setSubjectName("");
    setError("");
    subjectInputRef.current.focus();
  };

  const handleTopicInputChange = (subjectId, value) => {
    setTopicInputs({
      ...topicInputs,
      [subjectId]: value,
    });
  };

  const handleAddTopic = (event, subjectId, topics) => {
    event.preventDefault();

    const topicName = topicInputs[subjectId]?.trim();

    if (!topicName || topicName.length < 2) {
      return;
    }

    const topicExists = topics.some((topic) => {
      return topic.name.toLowerCase() === topicName.toLowerCase();
    });

    if (topicExists) {
      return;
    }

    addTeacherTopic(subjectId, topicName);

    setTopicInputs({
      ...topicInputs,
      [subjectId]: "",
    });
  };

  return (
    <section className="teacher-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">TEACHER SUBJECTS</p>
          <h2>Manage Subjects and Topics</h2>
          <p>Create subjects and add topics for your teaching material.</p>
        </div>
      </div>

      <section className="add-section">
        <h3>Add Subject</h3>

        <form className="add-form" onSubmit={handleAddSubject}>
          <div className="form-field">
            <label htmlFor="teacherSubjectName">Subject Name</label>

            <input
              ref={subjectInputRef}
              id="teacherSubjectName"
              type="text"
              value={subjectName}
              onChange={(event) => {
                setSubjectName(event.target.value);
                setError("");
              }}
              placeholder="Example: JavaScript Basics"
              className="form-input"
            />

            {error && <p className="form-error">{error}</p>}
          </div>

          <button type="submit" className="btn btn-primary">
            Add Subject
          </button>
        </form>
      </section>

      <section className="subject-list-section">
        <h3>Teacher Subjects</h3>

        {teacherSubjects.length === 0 ? (
          <EmptyState message="No teacher subjects added yet." />
        ) : (
          <div className="teacher-subjects-list">
            {teacherSubjects.map((subject) => (
              <article className="teacher-subject-item" key={subject.id}>
                <div className="teacher-subject-header">
                  <div>
                    <h3>{subject.name}</h3>
                    <p>{subject.topics.length} topic(s)</p>
                  </div>

                  <div className="code-box">
                    <span>Class code</span>
                    <strong>{classBySubject[subject.id]?.code || "…"}</strong>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        navigator.clipboard?.writeText(classBySubject[subject.id]?.code || "");
                        setCopied(subject.id);
                        setTimeout(() => setCopied(""), 1500);
                      }}
                    >
                      {copied === subject.id ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>

                <div className="teacher-topic-list">
                  {subject.topics.length === 0 ? (
                    <p className="small-muted-text">No topics added yet.</p>
                  ) : (
                    subject.topics.map((topic) => (
                      <span className="teacher-topic-tag" key={topic.id}>
                        {topic.name}
                      </span>
                    ))
                  )}
                </div>

                <form
                  className="teacher-topic-form"
                  onSubmit={(event) =>
                    handleAddTopic(event, subject.id, subject.topics)
                  }
                >
                  <label htmlFor={`topic-${subject.id}`}>
                    Add topic to {subject.name}
                  </label>

                  <div className="teacher-topic-input-row">
                    <input
                      id={`topic-${subject.id}`}
                      type="text"
                      value={topicInputs[subject.id] || ""}
                      onChange={(event) =>
                        handleTopicInputChange(subject.id, event.target.value)
                      }
                      placeholder="Example: Functions"
                      className="form-input"
                    />

                    <button type="submit" className="btn btn-outline">
                      Add Topic
                    </button>
                  </div>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Subjects;