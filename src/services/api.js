// Talks to the Java backend. When VITE_API_URL is empty the app keeps working only in this browser (localStorage).
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const TOKEN_KEY = "authToken";

export const apiEnabled = Boolean(BASE);

// Each browser tab keeps its own login (sessionStorage), so a student tab and a teacher tab can be open side by side.
// localStorage keeps the last login too, so a brand-new tab opens already signed in.
export const TAB_KEYS = new Set(["currentUser", TOKEN_KEY]);

// With the Java backend on, the downloaded copies of data are per tab too: two accounts in one browser never mix.
export const CACHE_KEYS = new Set([
  "users", "classes", "classSubmissions", "quizzes", "quizResults", "liveClasses", "attendance", "notifications",
  "subjects", "materials", "summaries", "savedQuestions", "studentNotebook",
  "teacherSubjects", "teacherMaterials", "questionBank", "studySessions", "gemsAwarded", "notificationsRead",
]);
export const storeFor = (key) => (apiEnabled && CACHE_KEYS.has(key) ? sessionStorage : localStorage);

export function readTabValue(key) {
  try {
    const own = sessionStorage.getItem(key);
    if (own !== null) return own;
    const last = localStorage.getItem(key);
    if (last !== null) sessionStorage.setItem(key, last);
    return last;
  } catch {
    return null;
  }
}

export function writeTabValue(key, raw) {
  try {
    sessionStorage.setItem(key, raw);
    localStorage.setItem(key, raw);
  } catch {
    /* storage blocked */
  }
}

export function removeTabValue(key) {
  try {
    const own = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    // Only forget the shared "last login" if it is this tab's login
    if (own === null || localStorage.getItem(key) === own) localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => readTabValue(TOKEN_KEY);

export const setToken = (token) => {
  if (token) writeTabValue(TOKEN_KEY, token);
  else removeTabValue(TOKEN_KEY);
};

let onExpired = () => {};
// The app registers what to do when the server says the login is no longer valid.
export const setSessionExpiredHandler = (fn) => { onExpired = fn; };

// fetch() wrapper: JSON in, JSON out, the login token attached, server errors turned into ApiError with a readable message.
export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the StudyMate server. Check your internet connection and try again.", 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.status === 401 && token && !path.startsWith("/api/auth/")) onExpired();
  if (!response.ok) throw new ApiError(data?.error || `Request failed (${response.status}).`, response.status);
  return data;
}
