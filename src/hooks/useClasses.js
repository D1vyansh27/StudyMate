import useLocalStorage from "./useLocalStorage";
import { pushNotification } from "./useNotifications";
import { getStorageData } from "../utils/localStorage";
import { api, apiEnabled } from "../services/api";
import { pullAll, remote, syncEnabled } from "../services/sync";

const uid = () => Math.random().toString(36).slice(2, 10);
const makeCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const LABEL = { announce: "📣 New announcement", material: "📚 New material", assignment: "📝 New assignment", quiz: "🧠 New quiz" };

function useClasses() {
  const [classes, setClasses] = useLocalStorage("classes", []);
  const [submissions, setSubmissions] = useLocalStorage("classSubmissions", []);
  const [notebook, setNotebook] = useLocalStorage("studentNotebook", []);

  const patch = (classId, fn) =>
    // Start from the newest saved copy, so a change made in another tab is never overwritten
    setClasses(getStorageData("classes", []).map((c) => (c.id === classId ? fn(c) : c)));

  const createClass = (user, { name, section, subjectId }) => {
    if (subjectId && classes.some((c) => c.subjectId === subjectId)) return;
    const newClass = {
      id: uid(),
      subjectId: subjectId || null,
      name: name.trim(),
      section: (section || "").trim(),
      code: makeCode(),
      teacherId: user.id,
      teacherName: user.name,
      teacherEmail: user.email,
      college: user.college || null,
      hue: Math.floor(Math.random() * 360),
      members: [],
      posts: [],
      notes: [],
      createdAt: new Date().toISOString(),
    };
    setClasses((all) => (subjectId && all.some((c) => c.subjectId === subjectId) ? all : [...all, newClass]));
    remote("/api/classes", newClass);
  };

  const joinClass = async (user, code) => {
    // Connected to the Java backend: the class may not be in this browser yet, so the server looks up the code.
    if (apiEnabled && syncEnabled()) {
      try {
        const cls = await api("/api/classes/join", { method: "POST", body: { code: code.trim().toUpperCase() } });
        await pullAll();
        pushNotification({ toUserId: cls.teacherId, by: user.id, text: `🎒 ${user.name} joined ${cls.name}` });
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    }
    const latest = getStorageData("classes", []);
    const found = latest.find((c) => c.code === code.trim().toUpperCase());
    if (!found) return { ok: false, error: "No class found with that code." };
    if (found.members.some((m) => m.id === user.id)) {
      return { ok: false, error: "You have already joined this class." };
    }
    setClasses(latest.map((c) => (c.id === found.id
      ? { ...c, members: [...c.members, { id: user.id, name: user.name, email: user.email }] }
      : c)));
    pushNotification({ toUserId: found.teacherId, by: user.id, text: `🎒 ${user.name} joined ${found.name}` });
    return { ok: true };
  };

  const addPost = (classId, post) => {
    const me = getStorageData("currentUser", null);
    const cls = classes.find((c) => c.id === classId);
    const newPost = { id: uid(), comments: [], createdAt: new Date().toISOString(), ...post };
    patch(classId, (c) => ({ ...c, posts: [newPost, ...c.posts] }));
    remote(`/api/classes/${classId}/posts`, newPost);
    pushNotification({ classId, by: me?.id, text: `${LABEL[post.type] || "New post"} in ${cls?.name || "your class"}: ${post.title}` });
  };

  const addComment = (classId, postId, comment) => {
    const newComment = { id: uid(), ...comment };
    patch(classId, (c) => ({
      ...c,
      posts: c.posts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
      ),
    }));
    remote(`/api/classes/${classId}/posts/${postId}/comments`, newComment);
  };

  const addClassNote = (classId, note) => {
    const me = getStorageData("currentUser", null);
    const cls = classes.find((c) => c.id === classId);
    const newNote = { id: uid(), ...note };
    patch(classId, (c) => ({ ...c, notes: [newNote, ...c.notes] }));
    remote(`/api/classes/${classId}/notes`, newNote);
    pushNotification({ classId, by: me?.id, text: `📌 New note in ${cls?.name || "your class"}: ${note.title}` });
  };

  const deleteClassNote = (classId, noteId) => {
    patch(classId, (c) => ({ ...c, notes: c.notes.filter((n) => n.id !== noteId) }));
    remote(`/api/classes/${classId}/notes/${noteId}`, undefined, "DELETE");
  };

  const submitWork = (data) => {
    const cls = classes.find((c) => c.id === data.classId);
    const newSubmission = { id: uid(), score: null, feedback: "", submittedAt: new Date().toISOString(), ...data };
    setSubmissions((all) => [...all, newSubmission]);
    remote("/api/submissions", newSubmission);
    if (cls) pushNotification({ toUserId: cls.teacherId, by: data.studentId, text: `📥 ${data.studentName} turned in work in ${cls.name}` });
  };

  const gradeSubmission = (id, score, feedback, extra = {}) => {
    const sub = submissions.find((s) => s.id === id);
    setSubmissions((all) =>
      all.map((s) => (s.id === id ? { ...s, score: Number(score), feedback, ...extra } : s))
    );
    remote(`/api/submissions/${id}/grade`, { score: Number(score), feedback, extra });
    if (sub) pushNotification({ toUserId: sub.studentId, by: getStorageData("currentUser", null)?.id, text: "✅ Your work was graded. Open your class to see the marks and feedback." });
  };

  const addNotebookEntry = (entry) => setNotebook((all) => [{ id: uid(), ...entry }, ...all]);
  const deleteNotebookEntry = (id) => setNotebook((all) => all.filter((n) => n.id !== id));

  return {
    classes, submissions, notebook,
    createClass, joinClass, addPost, addComment,
    addClassNote, deleteClassNote, submitWork, gradeSubmission,
    addNotebookEntry, deleteNotebookEntry,
  };
}

export default useClasses;
