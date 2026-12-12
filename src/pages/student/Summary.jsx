import { useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import useMaterials from "../../hooks/useMaterials";
import { generateSummary } from "../../services/aiService";

function Summary() {
  const { materials, summaries, saveSummary } = useMaterials();

  const [selectedMaterialId, setSelectedMaterialId] = useState("");
  const [generatedSummary, setGeneratedSummary] = useState("");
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
    setGeneratedSummary("");

    try {
      const summary = await generateSummary(selectedMaterial.notes);
      setGeneratedSummary(summary);
    } catch (error) {
      setError("Summary could not be generated. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!generatedSummary || !selectedMaterial) {
      return;
    }

    saveSummary({
      materialId: selectedMaterial.id,
      subjectName: selectedMaterial.subjectName,
      topicName: selectedMaterial.topicName,
      summary: generatedSummary,
    });

    setMessage("Summary saved successfully.");
  };

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">SMART SUMMARY</p>
          <h2>Generate a Summary</h2>
          <p>
            Choose saved material and generate a shorter version using the mock
            study assistant.
          </p>
        </div>
      </div>

      {materials.length === 0 ? (
        <EmptyState message="Summaries are made from your notes. Save some study material first." action={{ to: "/student/material", label: "Add study material" }} />
      ) : (
        <section className="add-section">
          <div className="form-field">
            <label htmlFor="summaryMaterial">Select Study Material</label>

            <select
              id="summaryMaterial"
              value={selectedMaterialId}
              onChange={(event) => {
                setSelectedMaterialId(event.target.value);
                setGeneratedSummary("");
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

          <button
            type="button"
            className="btn btn-primary generate-button"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Summary"}
          </button>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          {generatedSummary && (
            <article className="generated-content">
              <h3>Generated Summary</h3>
              <p>{generatedSummary}</p>

              <button
                type="button"
                className="btn btn-outline"
                onClick={handleSave}
              >
                Save Summary
              </button>
            </article>
          )}
        </section>
      )}

      <section className="subject-list-section">
        <h3>Saved Summaries</h3>

        {summaries.length === 0 ? (
          <EmptyState message="No summaries have been saved yet." />
        ) : (
          <div className="material-list">
            {summaries.map((summary) => (
              <article className="material-item" key={summary.id}>
                <p className="material-meta">
                  {summary.subjectName} · {summary.topicName}
                </p>
                <p className="material-preview">{summary.summary}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Summary;