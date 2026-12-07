import { useEffect } from "react";
import useClasses from "./useClasses";
import { getStorageData } from "../utils/localStorage";

// Makes sure every teacher subject has a class (and class code) students can join.
function useSubjectClasses(teacherSubjects) {
  const { classes, createClass } = useClasses();
  const user = getStorageData("currentUser", null);

  useEffect(() => {
    if (!user) return;
    teacherSubjects.forEach((subject) => {
      if (!classes.some((c) => c.subjectId === subject.id)) {
        createClass(user, { name: subject.name, section: "Subject class", subjectId: subject.id });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherSubjects, classes]);

  const classBySubject = {};
  classes.forEach((c) => { if (c.subjectId) classBySubject[c.subjectId] = c; });
  return { classBySubject };
}

export default useSubjectClasses;
