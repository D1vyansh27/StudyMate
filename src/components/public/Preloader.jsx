import { useEffect, useState } from "react";

// Opening screen with a percentage that rolls up to 100, digit by digit, while the page gets ready
// (fonts loaded, page loaded, a short minimum so it never just flashes). Shown once per visit.
const SEEN_KEY = "studymate:intro-seen";

function wasSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function Digit({ value, fast }) {
  // A column of 0-9 that slides to the current digit
  return (
    <span className={fast ? "pl-digit pl-digit-fast" : "pl-digit"} aria-hidden="true">
      <span className="pl-digit-col" style={{ transform: `translateY(${-value * 10}%)` }}>
        {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
      </span>
    </span>
  );
}

function Preloader() {
  const [show, setShow] = useState(() => !wasSeen());
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!show) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const minTime = reduce ? 200 : 1400;
    let ready = { page: document.readyState === "complete" ? 1 : 0, fonts: 0 };
    let shown = 0;
    let frame = 0;
    let done = false;

    const onLoad = () => { ready.page = 1; };
    window.addEventListener("load", onLoad);
    (document.fonts?.ready || Promise.resolve()).then(() => { ready.fonts = 1; });

    const step = (now) => {
      const t = (now - start) / minTime;
      // Time alone can carry the count to 90%; the last stretch waits for the page and fonts
      const timePart = Math.min(0.9, 1 - Math.exp(-t * 2.4));
      const readyPart = ready.page && ready.fonts && t >= 1 ? 1 : 0;
      const goal = readyPart ? 1 : timePart;
      shown += (goal - shown) * 0.12;
      if (goal === 1 && 1 - shown < 0.004) shown = 1;
      // Give up waiting after 4 s so a slow font never blocks the page
      if (now - start > 4000) shown = 1;
      setPct(Math.floor(shown * 100));
      if (shown >= 1 && !done) {
        done = true;
        try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* ignore */ }
        setTimeout(() => setLeaving(true), reduce ? 0 : 250);
        setTimeout(() => setShow(false), reduce ? 200 : 1100);
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    document.documentElement.classList.add("pl-lock");

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", onLoad);
      document.documentElement.classList.remove("pl-lock");
    };
  }, [show]);

  useEffect(() => {
    if (!show) document.documentElement.classList.remove("pl-lock");
  }, [show]);

  if (!show) return null;
  const digits = String(pct).padStart(3, " ").split("");

  return (
    <div className={leaving ? "preloader preloader-out" : "preloader"} role="progressbar" aria-label="Loading StudyMate" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className="pl-inner">
        <span className="pl-mark" aria-hidden="true">S</span>
        <div className="pl-count">
          {digits.map((d, i) => (d === " " ? <span className="pl-digit pl-digit-empty" key={i} /> : <Digit value={Number(d)} fast={i === digits.length - 1} key={i} />))}
          <span className="pl-pct">%</span>
        </div>
        <p className="pl-line">Getting your classes ready</p>
      </div>
      <div className="pl-bar" style={{ transform: `scaleX(${pct / 100})` }} />
    </div>
  );
}

export default Preloader;
