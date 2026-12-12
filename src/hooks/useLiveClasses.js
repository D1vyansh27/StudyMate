import { useEffect, useState } from "react";
import { getStorageData, setStorageData } from "../utils/localStorage";
import { pushNotification } from "./useNotifications";
import { remote } from "../services/sync";

const KEY = "liveClasses";
const uid = () => Math.random().toString(36).slice(2, 10);

function useLiveClasses() {
  const [live, setLive] = useState(() => getStorageData(KEY, []));

  // Other tabs fire "storage"; the interval covers everything else.
  useEffect(() => {
    const sync = () => setLive(getStorageData(KEY, []));
    window.addEventListener("storage", sync);
    const timer = setInterval(sync, 3000);
    return () => { window.removeEventListener("storage", sync); clearInterval(timer); };
  }, []);

  const write = (next) => { setStorageData(KEY, next); setLive(next); };

  const startLive = (info) => {
    const others = getStorageData(KEY, []).filter((l) => !(l.active && l.classId === info.classId));
    const session = { id: uid(), active: true, startedAt: new Date().toISOString(), ...info };
    write([...others, session]);
    remote("/api/live", session);
    pushNotification({ classId: info.classId, by: getStorageData("currentUser", null)?.id, text: `🔴 ${info.subjectName} is live now. Join from your dashboard.` });
  };

  const endLive = (id) => {
    write(getStorageData(KEY, []).map((l) => (l.id === id ? { ...l, active: false } : l)));
    remote(`/api/live/${id}/end`, {});
  };

  return { live, startLive, endLive };
}

export default useLiveClasses;
