import useLocalStorage from "./useLocalStorage";

function useMaterials() {
  const [materials, setMaterials] = useLocalStorage("materials", []);
  const [summaries, setSummaries] = useLocalStorage("summaries", []);
  const [savedQuestions, setSavedQuestions] = useLocalStorage(
    "savedQuestions",
    []
  );

  const addMaterial = (materialData) => {
    const newMaterial = {
      id: Date.now().toString(),
      ...materialData,
      createdAt: new Date().toISOString(),
    };

    setMaterials([...materials, newMaterial]);
  };

  const saveSummary = (summaryData) => {
    const newSummary = {
      id: Date.now().toString(),
      ...summaryData,
      createdAt: new Date().toISOString(),
    };

    setSummaries([...summaries, newSummary]);
  };

  const saveQuestions = (questionsData) => {
    const newQuestionSet = {
      id: Date.now().toString(),
      ...questionsData,
      createdAt: new Date().toISOString(),
    };

    setSavedQuestions([...savedQuestions, newQuestionSet]);
  };

  return {
    materials,
    summaries,
    savedQuestions,
    addMaterial,
    saveSummary,
    saveQuestions,
  };
}

export default useMaterials;