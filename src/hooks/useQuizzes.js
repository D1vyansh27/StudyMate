import useLocalStorage from "./useLocalStorage";
import { remote } from "../services/sync";
import { getStorageData } from "../utils/localStorage";
import { pushNotification } from "./useNotifications";

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// Tells the students of the matching class (same subject) that a new quiz is up.
// If no class is linked to that subject, every class this teacher runs is told.
function notifyStudents(quiz) {
  const me = getStorageData("currentUser", null);
  if (!me || me.role !== "teacher") return;
  const mine = getStorageData("classes", []).filter((c) => c.teacherId === me.id);
  const bySubject = mine.filter((c) => quiz.subjectId && c.subjectId === quiz.subjectId);
  const targets = bySubject.length ? bySubject : mine;
  const count = quiz.questions?.length || 0;
  targets.forEach((c) =>
    pushNotification({
      classId: c.id,
      by: me.id,
      text: `📝 New quiz in ${c.name}: ${quiz.title} (${count} question${count === 1 ? "" : "s"})`,
    })
  );
}

function useQuizzes() {
  const [quizzes, setQuizzes] = useLocalStorage("quizzes", []);

  const addQuiz = (quizData) => {
    const newQuiz = {
      id: newId(),
      ...quizData,
      createdAt: new Date().toISOString(),
    };

    setQuizzes([...quizzes, newQuiz]);
    remote("/api/quizzes", newQuiz);
    notifyStudents(newQuiz);
  };

  return {
    quizzes,
    addQuiz,
  };
}

export default useQuizzes;