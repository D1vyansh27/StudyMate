import { useRef, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import SubjectCard from "../../components/subject/SubjectCard";
import useSubjects from "../../hooks/useSubjects";

function Subjects() {
  const { subjects, addSubject, getProgress } = useSubjects();

  const [subjectName, setSubjectName] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanName = subjectName.trim();

    if (cleanName.length < 2) {
      setError("Please enter a subject name of at least 2 characters.");
      inputRef.current.focus();
      return;
    }

    const subjectExists = subjects.some((subject) => {
      return subject.name.toLowerCase() === cleanName.toLowerCase();
    });

    if (subjectExists) {
      setError("This subject already exists.");
      inputRef.current.focus();
      return;
    }

    addSubject(cleanName);
    setSubjectName("");
    setError("");
    inputRef.current.focus();
  };

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">STUDENT SUBJECTS</p>
          <h2>My Subjects</h2>
          <p>Add subjects and open them to manage their topics.</p>
        </div>
      </div>

      <section className="add-section">
        <h3>Add Subject</h3>

        <form className="add-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="subjectName">Subject Name</label>

            <input
              ref={inputRef}
              id="subjectName"
              type="text"
              value={subjectName}
              onChange={(event) => {
                setSubjectName(event.target.value);
                setError("");
              }}
              placeholder="Example: Front End Engineering"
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
        <h3>All Subjects</h3>

        {subjects.length === 0 ? (
          <EmptyState message="You have not added any subjects yet." />
        ) : (
          <div className="subjects-grid">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                progress={getProgress(subject)}
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Subjects;