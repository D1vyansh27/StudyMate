import { useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useTeacherMaterials from "../../hooks/useTeacherMaterials";
import useTeacherSubjects from "../../hooks/useTeacherSubjects";

function Material() {
  const { teacherSubjects } = useTeacherSubjects();
  const { teacherMaterials, addTeacherMaterial } = useTeacherMaterials();

  const [formData, setFormData] = useState({
    subjectId: "",
    topicId: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedSubject = teacherSubjects.find(
    (subject) => subject.id === formData.subjectId
  );

  const selectedTopic = selectedSubject?.topics.find(
    (topic) => topic.id === formData.topicId
  );

  const handleSubjectChange = (event) => {
    setFormData({
      subjectId: event.target.value,
      topicId: "",
      notes: "",
    });

    setError("");
    setSuccessMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!formData.subjectId) {
      setError("Please select a subject.");
      return;
    }

    if (!formData.topicId) {
      setError("Please select a topic.");
      return;
    }

    if (formData.notes.trim().length < 30) {
      setError("Please add at least 30 characters of study material.");
      return;
    }

    addTeacherMaterial({
      subjectId: selectedSubject.id,
      subjectName: selectedSubject.name,
      topicId: selectedTopic.id,
      topicName: selectedTopic.name,
      notes: formData.notes.trim(),
    });

    setSuccessMessage("Teaching material saved successfully.");

    setFormData({
      subjectId: "",
      topicId: "",
      notes: "",
    });
  };

  return (
    <section className="teacher-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">TEACHING MATERIAL</p>
          <h2>Add Study Material</h2>
          <p>
            Add notes or lesson material that can later be used to create MCQ
            quizzes.
          </p>
        </div>
      </div>

      {teacherSubjects.length === 0 ? (
        <EmptyState message="Material is saved under a subject and topic. Add one first." action={{ to: "/teacher/subjects", label: "Add a subject" }} />
      ) : (
        <section className="add-section">
          <form className="material-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="teacherMaterialSubject">Subject</label>

              <select
                id="teacherMaterialSubject"
                value={formData.subjectId}
                onChange={handleSubjectChange}
                className="form-input"
              >
                <option value="">Select subject</option>

                {teacherSubjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="teacherMaterialTopic">Topic</label>

              <select
                id="teacherMaterialTopic"
                value={formData.topicId}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    topicId: event.target.value,
                  })
                }
                disabled={!selectedSubject}
                className="form-input"
              >
                <option value="">Select topic</option>

                {selectedSubject?.topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="teacherNotes">Study Material / Notes</label>

              <textarea
                id="teacherNotes"
                rows="8"
                value={formData.notes}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    notes: event.target.value,
                  })
                }
                placeholder="Paste your lesson material here..."
                className="form-input material-textarea"
              />
            </div>

            {error && <p className="form-error">{error}</p>}
            {successMessage && <p className="form-success">{successMessage}</p>}

            <button type="submit" className="btn btn-primary">
              Save Material
            </button>
          </form>
        </section>
      )}

      <section className="subject-list-section">
        <h3>Saved Teaching Material</h3>

        {teacherMaterials.length === 0 ? (
          <EmptyState message="No teaching material saved yet." />
        ) : (
          <div className="material-list">
            {teacherMaterials.map((material) => (
              <article className="material-item" key={material.id}>
                <p className="material-meta">
                  {material.subjectName} · {material.topicName}
                </p>

                <p className="material-preview">
                  {material.notes.length > 180
                    ? `${material.notes.slice(0, 180)}...`
                    : material.notes}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Material;