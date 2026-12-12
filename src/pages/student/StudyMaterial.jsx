import { useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useMaterials from "../../hooks/useMaterials";
import useSubjects from "../../hooks/useSubjects";

function StudyMaterial() {
  const { subjects } = useSubjects();
  const { materials, addMaterial } = useMaterials();

  const [formData, setFormData] = useState({
    subjectId: "",
    topicId: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedSubject = subjects.find(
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

  const handleTopicChange = (event) => {
    setFormData({
      ...formData,
      topicId: event.target.value,
    });

    setError("");
    setSuccessMessage("");
  };

  const handleNotesChange = (event) => {
    setFormData({
      ...formData,
      notes: event.target.value,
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

    addMaterial({
      subjectId: selectedSubject.id,
      subjectName: selectedSubject.name,
      topicId: selectedTopic.id,
      topicName: selectedTopic.name,
      notes: formData.notes.trim(),
    });

    setSuccessMessage("Study material saved successfully.");

    setFormData({
      subjectId: "",
      topicId: "",
      notes: "",
    });
  };

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">STUDY MATERIAL</p>
          <h2>Add Study Notes</h2>
          <p>
            Select a subject and topic, then paste your class notes or study
            material.
          </p>
        </div>
      </div>

      {subjects.length === 0 ? (
        <EmptyState message="Notes are saved under a subject and topic. Add one first." action={{ to: "/student/subjects", label: "Add a subject" }} />
      ) : (
        <section className="add-section">
          <form className="material-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="materialSubject">Subject</label>

              <select
                id="materialSubject"
                value={formData.subjectId}
                onChange={handleSubjectChange}
                className="form-input"
              >
                <option value="">Select subject</option>

                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="materialTopic">Topic</label>

              <select
                id="materialTopic"
                value={formData.topicId}
                onChange={handleTopicChange}
                className="form-input"
                disabled={!selectedSubject}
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
              <label htmlFor="notes">Study Material / Notes</label>

              <textarea
                id="notes"
                rows="8"
                value={formData.notes}
                onChange={handleNotesChange}
                placeholder="Paste or write your study notes here..."
                className="form-input material-textarea"
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            {successMessage && (
              <p className="form-success">{successMessage}</p>
            )}

            <button type="submit" className="btn btn-primary">
              Save Material
            </button>
          </form>
        </section>
      )}

      <section className="subject-list-section">
        <h3>Saved Material</h3>

        {materials.length === 0 ? (
          <EmptyState message="No study material has been saved yet." />
        ) : (
          <div className="material-list">
            {materials.map((material) => (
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

export default StudyMaterial;