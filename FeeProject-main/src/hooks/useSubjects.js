import useLocalStorage from "./useLocalStorage";

function useSubjects() {
  const [subjects, setSubjects] = useLocalStorage("subjects", []);

  const addSubject = (name) => {
    const newSubject = {
      id: Date.now().toString(),
      name: name.trim(),
      topics: [],
    };

    setSubjects([...subjects, newSubject]);
  };

  const addTopic = (subjectId, topicName) => {
    const newTopic = {
      id: Date.now().toString(),
      name: topicName.trim(),
      status: "not-started",
    };

    const updatedSubjects = subjects.map((subject) => {
      if (subject.id === subjectId) {
        return {
          ...subject,
          topics: [...subject.topics, newTopic],
        };
      }

      return subject;
    });

    setSubjects(updatedSubjects);
  };

  const updateTopicStatus = (subjectId, topicId, newStatus) => {
    const updatedSubjects = subjects.map((subject) => {
      if (subject.id === subjectId) {
        const updatedTopics = subject.topics.map((topic) => {
          if (topic.id === topicId) {
            return { ...topic, status: newStatus };
          }

          return topic;
        });

        return { ...subject, topics: updatedTopics };
      }

      return subject;
    });

    setSubjects(updatedSubjects);
  };

  const getProgress = (subject) => {
    if (subject.topics.length === 0) {
      return 0;
    }

    const completedTopics = subject.topics.filter(
      (topic) => topic.status === "completed"
    );

    return Math.round((completedTopics.length / subject.topics.length) * 100);
  };

  return {
    subjects,
    addSubject,
    addTopic,
    updateTopicStatus,
    getProgress,
  };
}

export default useSubjects;