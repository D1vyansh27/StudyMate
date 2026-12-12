import { useEffect, useState } from "react";
import { getStorageData, setStorageData } from "../utils/localStorage";
import { remote } from "../services/sync";

const KEY = "notifications";
const uid = () => Math.random().toString(36).slice(2, 10);

// Can be called from anywhere. Give "toUserId" for one person or "classId" for a whole class.
export function pushNotification(note) {
  const all = getStorageData(KEY, []);
  const item = { id: uid(), createdAt: new Date().toISOString(), ...note };
  setStorageData(KEY, [item, ...all].slice(0, 200));
  remote("/api/notifications", item);
}

export function useNotifications() {
  const user = getStorageData("currentUser", null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener("storage", refresh);
    const timer = setInterval(refresh, 3000);
    return () => { window.removeEventListener("storage", refresh); clearInterval(timer); };
  }, []);

  const read = getStorageData("notificationsRead", {});
  const myRead = new Set(read[user?.id] || []);
  const myClassIds = getStorageData("classes", [])
    .filter((c) => c.teacherId === user?.id || c.members.some((m) => m.id === user?.id))
    .map((c) => c.id);

  const items = getStorageData(KEY, [])
    .filter((n) => n.by !== user?.id && (n.toUserId ? n.toUserId === user?.id : myClassIds.includes(n.classId)))
    .map((n) => ({ ...n, unread: !myRead.has(n.id) }));

  const markAllRead = () => {
    if (!user) return;
    setStorageData("notificationsRead", { ...read, [user.id]: items.map((n) => n.id) });
    setTick((t) => t + 1);
  };

  return { items, unread: items.filter((n) => n.unread).length, markAllRead };
}
