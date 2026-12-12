import { api, apiEnabled, getToken, readTabValue, removeTabValue, setToken, storeFor, writeTabValue } from "./api";

// Keys the server owns and the app only caches in localStorage.
const SHARED_KEYS = ["users", "classes", "classSubmissions", "quizzes", "quizResults", "liveClasses", "attendance", "notifications"];
// Personal keys: saved whole to /api/me/data/<key> whenever the app writes them.
export const PRIVATE_KEYS = [
  "subjects", "materials", "summaries", "savedQuestions", "studentNotebook",
  "teacherSubjects", "teacherMaterials", "questionBank", "studySessions", "gemsAwarded", "notificationsRead",
];
const OBJECT_KEYS = new Set(["gemsAwarded", "notificationsRead"]);
const SYNC_EVENT = "studymate:sync";
const ERROR_EVENT = "studymate:error";

let pulling = false;
let ready = false; // true after the first successful download in this page; before that, writes are only page start-up
let pending = 0; // writes on their way to the server
const pushTimers = {};
const lastSent = {};

export const syncEnabled = () => apiEnabled && Boolean(getToken());

const read = (key) => {
  try {
    return storeFor(key).getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    storeFor(key).setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
};

export const reportError = (message) => window.dispatchEvent(new CustomEvent(ERROR_EVENT, { detail: message }));
export const onSyncError = (fn) => {
  const handler = (e) => fn(e.detail);
  window.addEventListener(ERROR_EVENT, handler);
  return () => window.removeEventListener(ERROR_EVENT, handler);
};
export const onSynced = (fn) => {
  window.addEventListener(SYNC_EVENT, fn);
  return () => window.removeEventListener(SYNC_EVENT, fn);
};

// Downloads everything this person may see and stores it under the same keys the app already reads.
export async function pullAll() {
  if (!syncEnabled() || pulling || pending > 0) return false;
  pulling = true;
  try {
    const data = await api("/api/bootstrap");
    if (pending > 0) return false; // a write started meanwhile; the next pull will include it
    SHARED_KEYS.forEach((key) => { if (key in data) write(key, data[key]); });
    PRIVATE_KEYS.forEach((key) => {
      if (pushTimers[key]) return; // keep a local change that is about to be saved
      const fallback = OBJECT_KEYS.has(key) ? {} : [];
      const value = data.private?.[key] ?? fallback;
      write(key, value);
      lastSent[key] = JSON.stringify(value);
    });
    if (data.user) {
      const current = JSON.parse(readTabValue("currentUser") || "null");
      if (current && current.id === data.user.id) writeTabValue("currentUser", JSON.stringify({ ...current, ...data.user }));
    }
    ready = true;
    window.dispatchEvent(new Event(SYNC_EVENT));
    return true;
  } catch (error) {
    if (error.status && error.status !== 401) reportError(error.message);
    return false;
  } finally {
    pulling = false;
  }
}

// Sends one change to the server. The page has already shown it; the next pull confirms or corrects it.
export async function remote(path, body, method = "POST") {
  if (!syncEnabled()) return null;
  pending += 1;
  try {
    return await api(path, { method, body });
  } catch (error) {
    reportError(error.message);
    return null;
  } finally {
    pending -= 1;
    if (pending === 0) pullAll();
  }
}

// Called by setStorageData: personal keys are saved to the server shortly after they change.
export function queuePrivateSave(key) {
  if (!syncEnabled() || pulling || !ready || !PRIVATE_KEYS.includes(key)) return;
  clearTimeout(pushTimers[key]);
  pushTimers[key] = setTimeout(async () => {
    const raw = read(key);
    if (raw === lastSent[key]) { delete pushTimers[key]; return; }
    try {
      await api(`/api/me/data/${key}`, { method: "PUT", body: { value: JSON.parse(raw ?? "null") } });
      lastSent[key] = raw;
    } catch (error) {
      reportError(error.message);
    } finally {
      delete pushTimers[key];
    }
  }, 500);
}

// Logging out or switching accounts: forget the token and every cached list, so the next person starts clean.
export function clearSession() {
  setToken(null);
  ready = false;
  removeTabValue("currentUser");
  [...SHARED_KEYS, ...PRIVATE_KEYS].forEach((key) => {
    try {
      storeFor(key).removeItem(key);
    } catch {
      /* ignore */
    }
  });
  Object.keys(lastSent).forEach((k) => delete lastSent[k]);
}
