import { useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useMaterials from "../../hooks/useMaterials";
import {
  generateMCQs,
  generateQuestions,
} from "../../services/aiService";

function Questions() {
  const { materials, savedQuestions, saveQuestions } = useMaterials();

  const [selectedMaterialId, setSelectedMaterialId] = useState("");
  const [questionType, setQuestionType] = useState("questions");
  const [count, setCount] = useState("5");
  const [difficulty, setDifficulty] = useState("easy");
  const [generatedItems, setGeneratedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedMaterial = materials.find(
    (material) => material.id === selectedMaterialId
  );

  const handleGenerate = async () => {
    if (!selectedMaterial) {
      setError("Please select study material first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setGeneratedItems([]);

    try {
      const questionCount = Number(count);

      const result =
        questionType === "mcqs"
          ? await generateMCQs(
              selectedMaterial.notes,
              questionCount,
              difficulty
            )
          : await generateQuestions(
              selectedMaterial.notes,
              questionCount,
              difficulty
            );

      if (result.length === 0) {
        setError("Please save more detailed study material first.");
        return;
      }

      setGeneratedItems(result);
    } catch (error) {
      setError("Questions could not be generated. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (generatedItems.length === 0 || !selectedMaterial) {
      return;
    }

    saveQuestions({
      materialId: selectedMaterial.id,
      subjectName: selectedMaterial.subjectName,
      topicName: selectedMaterial.topicName,
      type: questionType,
      difficulty,
      items: generatedItems,
    });

    setMessage("Questions saved successfully.");
  };

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">PRACTICE QUESTIONS</p>
          <h2>Generate Questions and MCQs</h2>
          <p>
            Create practice material from saved notes using the mock study
            assistant.
          </p>
        </div>
      </div>

      {materials.length === 0 ? (
        <EmptyState message="Practice questions are made from your notes. Save some study material first." action={{ to: "/student/material", label: "Add study material" }} />
      ) : (
        <section className="add-section">
          <div className="question-settings-grid">
            <div className="form-field">
              <label htmlFor="questionMaterial">Study Material</label>

              <select
                id="questionMaterial"
                value={selectedMaterialId}
                onChange={(event) => {
                  setSelectedMaterialId(event.target.value);
                  setGeneratedItems([]);
                  setError("");
                  setMessage("");
                }}
                className="form-input"
              >
                <option value="">Select material</option>

                {materials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.subjectName} - {material.topicName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="questionType">Generate</label>

              <select
                id="questionType"
                value={questionType}
                onChange={(event) => setQuestionType(event.target.value)}
                className="form-input"
              >
                <option value="questions">Short Questions</option>
                <option value="mcqs">MCQs</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="questionCount">Number of Questions</label>

              <select
                id="questionCount"
                value={count}
                onChange={(event) => setCount(event.target.value)}
                className="form-input"
              >
                <option value="5">5 Questions</option>
                <option value="10">10 Questions</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="difficulty">Difficulty</label>

              <select
                id="difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                className="form-input"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary generate-button"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate"}
          </button>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          {generatedItems.length > 0 && (
            <section className="generated-content">
              <h3>
                Generated {questionType === "mcqs" ? "MCQs" : "Questions"}
              </h3>

              <div className="generated-list">
                {generatedItems.map((item, index) => (
                  <article className="generated-question" key={item.id}>
                    <p className="question-number">
                      {index + 1}. {item.question}
                    </p>

                    {questionType === "mcqs" ? (
                      <ul className="mcq-options">
                        {item.options.map((option, optionIndex) => (
                          <li key={`${item.id}-${optionIndex}`}>{option}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="question-answer">
                        <strong>Answer:</strong> {item.answer}
                      </p>
                    )}
                  </article>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-outline"
                onClick={handleSave}
              >
                Save Generated Content
              </button>
            </section>
          )}
        </section>
      )}

      <section className="subject-list-section">
        <h3>Saved Questions</h3>

        {savedQuestions.length === 0 ? (
          <EmptyState message="No generated questions have been saved yet." />
        ) : (
          <div className="material-list">
            {savedQuestions.map((questionSet) => (
              <article className="material-item" key={questionSet.id}>
                <p className="material-meta">
                  {questionSet.subjectName} · {questionSet.topicName}
                </p>

                <p className="material-preview">
                  {questionSet.items.length}{" "}
                  {questionSet.type === "mcqs" ? "MCQs" : "questions"} ·{" "}
                  {questionSet.difficulty} difficulty
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Questions;