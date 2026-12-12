import { getStorageData, setStorageData } from "./localStorage";
import { remote } from "../services/sync";

export const getAttendance = () => getStorageData("attendance", []);

// Called when a student clicks "Join live class". One record per student per live session.
export function markAttendance(live, user) {
  if (!live || !user) return;
  const all = getAttendance();
  if (all.some((a) => a.liveId === live.id && a.studentId === user.id)) return;
  const record = { id: Math.random().toString(36).slice(2, 10), liveId: live.id, classId: live.classId, studentId: user.id, studentName: user.name, joinedAt: new Date().toISOString() };
  setStorageData("attendance", [...all, record]);
  remote("/api/attendance", record);
}
