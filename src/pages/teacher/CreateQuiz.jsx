import { useState } from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useQuizzes from "../../hooks/useQuizzes";
import useTeacherMaterials from "../../hooks/useTeacherMaterials";
import { generateMCQs } from "../../services/aiService";
import ManualQuizForm from "./ManualQuizForm";

function CreateQuiz() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("auto");
  const { teacherMaterials } = useTeacherMaterials();
  const { addQuiz } = useQuizzes();

  const [formData, setFormData] = useState({
    title: "",
    materialId: "",
    count: "5",
    difficulty: "easy",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedMaterial = teacherMaterials.find(
    (material) => material.id === formData.materialId
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.title.trim().length < 3) {
      setError("Please enter a quiz title with at least 3 characters.");
      return;
    }

    if (!selectedMaterial) {
      setError("Please select study material for the quiz.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const questions = await generateMCQs(
        selectedMaterial.notes,
        Number(formData.count),
        formData.difficulty
      );

      if (questions.length === 0) {
        setError("The selected material is too short to generate MCQs.");
        return;
      }

      const quizData = {
        title: formData.title.trim(),
        subjectId: selectedMaterial.subjectId,
        subjectName: selectedMaterial.subjectName,
        topicId: selectedMaterial.topicId,
        topicName: selectedMaterial.topicName,
        materialId: selectedMaterial.id,
        difficulty: formData.difficulty,
        questions,
      };

      addQuiz(quizData);

      setTimeout(() => {
        navigate("/teacher/quizzes");
      }, 400);
    } catch (error) {
      setError("Quiz could not be created. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="teacher-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">CREATE QUIZ</p>
          <h2>Create an MCQ Quiz</h2>
          <p>
            Choose saved teaching material and generate a simple MCQ quiz using
            the mock assistant.
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="How to create the quiz">
        <button type="button" role="tab" className={`tab ${mode === "auto" ? "tab-on" : ""}`} onClick={() => setMode("auto")}>
          ✨ Generate from material
        </button>
        <button type="button" role="tab" className={`tab ${mode === "manual" ? "tab-on" : ""}`} onClick={() => setMode("manual")}>
          ✍️ Create manually
        </button>
      </div>

      {mode === "manual" ? (
        <ManualQuizForm onSaved={() => navigate("/teacher/quizzes")} />
      ) : teacherMaterials.length === 0 ? (
        <EmptyState message="Quizzes are built from your teaching material. Save some material first." action={{ to: "/teacher/material", label: "Add material" }} />
      ) : (
        <section className="add-section">
          <form className="material-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="quizTitle">Quiz Title</label>

              <input
                id="quizTitle"
                type="text"
                value={formData.title}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    title: event.target.value,
                  })
                }
                placeholder="Example: JavaScript Basics Quiz"
                className="form-input"
              />
            </div>

            <div className="question-settings-grid">
              <div className="form-field">
                <label htmlFor="quizMaterial">Study Material</label>

                <select
                  id="quizMaterial"
                  value={formData.materialId}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      materialId: event.target.value,
                    })
                  }
                  className="form-input"
                >
                  <option value="">Select material</option>

                  {teacherMaterials.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.subjectName} - {material.topicName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="quizCount">Number of Questions</label>

                <select
                  id="quizCount"
                  value={formData.count}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      count: event.target.value,
                    })
                  }
                  className="form-input"
                >
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="quizDifficulty">Difficulty</label>

                <select
                  id="quizDifficulty"
                  value={formData.difficulty}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      difficulty: event.target.value,
                    })
                  }
                  className="form-input"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {error && <p className="form-error">{error}</p>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Generating Quiz..." : "Generate and Save Quiz"}
            </button>
          </form>
        </section>
      )}
    </section>
  );
}

export default CreateQuiz;