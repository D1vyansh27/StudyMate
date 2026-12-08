import useLocalStorage from "./useLocalStorage";

const uid = () => Math.random().toString(36).slice(2, 10);

function useQuestionBank() {
  const [bank, setBank] = useLocalStorage("questionBank", []);

  const addMany = (questions, tags = {}) =>
    setBank((all) => {
      const known = new Set(all.map((q) => q.question.toLowerCase()));
      const fresh = questions
        .filter((q) => !known.has(q.question.toLowerCase()))
        .map((q) => ({ id: uid(), subjectName: "", topicName: "", ...tags, ...q }));
      return [...fresh, ...all];
    });

  const removeQuestion = (id) => setBank((all) => all.filter((q) => q.id !== id));

  return { bank, addMany, removeQuestion };
}

export default useQuestionBank;
