import useLocalStorage from "./useLocalStorage";
import { remote } from "../services/sync";

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function useQuizResults() {
  const [quizResults, setQuizResults] = useLocalStorage("quizResults", []);

  const addQuizResult = (resultData) => {
    const newResult = {
      id: newId(),
      ...resultData,
      attemptedAt: new Date().toISOString(),
    };

    setQuizResults([...quizResults, newResult]);
    remote("/api/quiz-results", newResult);
  };

  return {
    quizResults,
    addQuizResult,
  };
}

export default useQuizResults;