import { queuePrivateSave } from "../services/sync";
import { TAB_KEYS, readTabValue, removeTabValue, storeFor, writeTabValue } from "../services/api";

const LOCAL_EVENT = "studymate:local";

export const getStorageData = (key, fallbackValue) => {
  try {
    const savedData = TAB_KEYS.has(key) ? readTabValue(key) : storeFor(key).getItem(key);
    return savedData ? JSON.parse(savedData) : fallbackValue;
  } catch (error) {
    console.error(`Could not read ${key} from localStorage:`, error);
    return fallbackValue;
  }
};

export const setStorageData = (key, value) => {
  const raw = JSON.stringify(value);
  try {
    if (TAB_KEYS.has(key)) {
      writeTabValue(key, raw);
      return;
    }
    const store = storeFor(key);
    if (store.getItem(key) === raw) return; // nothing changed: no write, no event, no loop
    store.setItem(key, raw);
  } catch (error) {
    console.error(`Could not save ${key} to localStorage:`, error);
    return;
  }
  // Tell other parts of this tab (other tabs get the browser's own "storage" event).
  window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: key }));
  // When the app is connected to the Java backend, personal lists are also saved there.
  queuePrivateSave(key);
};

export const removeStorageData = (key) => {
  if (TAB_KEYS.has(key)) removeTabValue(key);
  else storeFor(key).removeItem(key);
};

// Runs fn(key) whenever a stored value changes in this tab or in another tab.
export const onStorageChange = (fn) => {
  const local = (e) => fn(e.detail);
  const other = (e) => e.key && fn(e.key);
  window.addEventListener(LOCAL_EVENT, local);
  window.addEventListener("storage", other);
  return () => {
    window.removeEventListener(LOCAL_EVENT, local);
    window.removeEventListener("storage", other);
  };
};
