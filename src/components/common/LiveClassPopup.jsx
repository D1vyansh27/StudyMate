import { useState } from "react";
import useLiveClasses from "../../hooks/useLiveClasses";
import { getStorageData } from "../../utils/localStorage";
import { markAttendance } from "../../utils/attendance";

// Shown on every student page while a teacher of one of their classes is live.
function LiveClassPopup() {
  const { live } = useLiveClasses();
  const [dismissed, setDismissed] = useState([]);
  const user = getStorageData("currentUser", null);

  const myClassIds = getStorageData("classes", [])
    .filter((c) => c.members.some((m) => m.id === user?.id))
    .map((c) => c.id);

  const current = [...live]
    .reverse()
    .find((l) => l.active && myClassIds.includes(l.classId) && !dismissed.includes(l.id));

  if (!current) return null;

  return (
    <div className="live-overlay" role="dialog" aria-modal="true" aria-label="Live class started">
      <div className="live-popup">
        <span className="pill pill-live">● LIVE NOW</span>
        <h2>{current.subjectName}</h2>
        <p>{current.teacherName} just started a live class.</p>
        <div className="row-gap live-actions">
          <a className="btn btn-primary" href={current.link} target="_blank" rel="noreferrer" onClick={() => { markAttendance(current, user); setDismissed([...dismissed, current.id]); }}>
            Join live class
          </a>
          <button type="button" className="btn btn-outline" onClick={() => setDismissed([...dismissed, current.id])}>Later</button>
        </div>
      </div>
    </div>
  );
}

export default LiveClassPopup;
