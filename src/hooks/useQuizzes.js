import useLocalStorage from "./useLocalStorage";

function useQuizzes() {
  const [quizzes, setQuizzes] = useLocalStorage("quizzes", []);

  const addQuiz = (quizData) => {
    const newQuiz = {
      id: Date.now().toString(),
      ...quizData,
      createdAt: new Date().toISOString(),
    };

    setQuizzes([...quizzes, newQuiz]);
  };

  return {
    quizzes,
    addQuiz,
  };
}

export default useQuizzes;