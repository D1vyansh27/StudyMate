import useLocalStorage from "./useLocalStorage";

function useQuizResults() {
  const [quizResults, setQuizResults] = useLocalStorage("quizResults", []);

  const addQuizResult = (resultData) => {
    const newResult = {
      id: Date.now().toString(),
      ...resultData,
      attemptedAt: new Date().toISOString(),
    };

    setQuizResults([...quizResults, newResult]);
  };

  return {
    quizResults,
    addQuizResult,
  };
}

export default useQuizResults;