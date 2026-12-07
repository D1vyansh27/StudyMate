import useLocalStorage from "./useLocalStorage";

function useTeacherSubjects() {
  const [teacherSubjects, setTeacherSubjects] = useLocalStorage(
    "teacherSubjects",
    []
  );

  const addTeacherSubject = (name) => {
    const newSubject = {
      id: Date.now().toString(),
      name: name.trim(),
      topics: [],
    };

    setTeacherSubjects([...teacherSubjects, newSubject]);
  };

  const addTeacherTopic = (subjectId, topicName) => {
    const newTopic = {
      id: Date.now().toString(),
      name: topicName.trim(),
    };

    const updatedSubjects = teacherSubjects.map((subject) => {
      if (subject.id === subjectId) {
        return {
          ...subject,
          topics: [...subject.topics, newTopic],
        };
      }

      return subject;
    });

    setTeacherSubjects(updatedSubjects);
  };

  return {
    teacherSubjects,
    addTeacherSubject,
    addTeacherTopic,
  };
}

export default useTeacherSubjects;