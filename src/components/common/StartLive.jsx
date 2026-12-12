import { useState } from "react";
import useLiveClasses from "../../hooks/useLiveClasses";
import { getStorageData } from "../../utils/localStorage";

// Teacher-only: opens a new Google Meet, then asks for its link and puts this class live.
// Every student in the class gets the "Live now" pop-up within a few seconds.
function StartLive({ cls, compact = false }) {
  const { live, startLive, endLive } = useLiveClasses();
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const active = live.find((l) => l.active && l.classId === cls.id);

  if (active) {
    return (
      <span className="start-live row-gap">
        <a className={compact ? "btn btn-outline btn-sm" : "btn btn-outline"} href={active.link} target="_blank" rel="noreferrer">Open Meet</a>
        <button type="button" className={compact ? "btn btn-primary btn-sm" : "btn btn-primary"} onClick={() => endLive(active.id)}>End class</button>
      </span>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        className={compact ? "btn btn-outline btn-sm" : "btn btn-outline"}
        onClick={() => {
          window.open("https://meet.google.com/new", "_blank", "noopener,noreferrer");
          setOpen(true);
          setLink("");
          setError("");
        }}
      >
        Start live class
      </button>
    );
  }

  const goLive = (event) => {
    event.preventDefault();
    const clean = link.trim();
    if (!/^https:\/\/meet\.google\.com\/[a-z0-9-]+/i.test(clean)) {
      setError("Paste the full Meet link, like https://meet.google.com/abc-defg-hij");
      return;
    }
    startLive({
      classId: cls.id,
      subjectId: cls.subjectId || null,
      subjectName: cls.name,
      teacherName: getStorageData("currentUser", null)?.name,
      link: clean,
    });
    setOpen(false);
  };

  return (
    <form className="start-live-panel" onSubmit={goLive}>
      <p>Google Meet opened in a new tab. Copy the meeting link from its address bar and paste it here.</p>
      <div className="row-gap">
        <input aria-label="Meet link" placeholder="https://meet.google.com/abc-defg-hij" value={link} onChange={(e) => { setLink(e.target.value); setError(""); }} autoFocus />
        <button type="submit" className="btn btn-primary">Go live</button>
        <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}

export default StartLive;
