import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/common/Footer";
import { COLLEGES } from "../../data/colleges";
import { removeStorageData } from "../../utils/localStorage";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import useOrbitGrid, { ORBIT_CARDS } from "../../hooks/useOrbitGrid";
import Preloader from "../../components/public/Preloader";
import useNavIndicator from "../../hooks/useNavIndicator";

/* Poster designs: colourful cards, each with its own little illustration drawn in SVG. */
const POSTERS = [
  { tone: "sun", label: "QUIZ", big: "92%", sub: "Newton's Laws" },
  { tone: "ink", label: "LIVE", big: "Meet", sub: "Physics 101" },
  { tone: "plum", label: "NOTES", big: "Aa", sub: "Chapter 4" },
  { tone: "sky", label: "GRADE", big: "A+", sub: "Lab report" },
  { tone: "rose", label: "STREAK", big: "12", sub: "days in a row" },
  { tone: "mint", label: "CODE", big: "8002", sub: "Join with a code" },
  { tone: "lime", label: "CARDS", big: "24", sub: "flashcards due" },
  { tone: "sand", label: "RANK", big: "#3", sub: "on the board" },
  { tone: "teal", label: "FOCUS", big: "25m", sub: "study timer" },
  { tone: "coral", label: "TODAY", big: "3", sub: "things due" },
];

const dots = (n, f) => Array.from({ length: n * n }, (_, k) => f(Math.floor(k / n), k % n, k));
const ART = [
  <g key="a0"><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="10" /><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeDasharray="196 214" transform="rotate(-90 50 50)" /></g>,
  <g key="a1"><circle cx="50" cy="50" r="13" fill="currentColor" /><path d="M32 32a25 25 0 0 0 0 36M68 32a25 25 0 0 1 0 36M19 19a43 43 0 0 0 0 62M81 19a43 43 0 0 1 0 62" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeOpacity=".7" /></g>,
  <g key="a2"><rect x="20" y="22" width="48" height="60" rx="6" fill="currentColor" fillOpacity=".3" transform="rotate(-10 44 52)" /><rect x="30" y="16" width="48" height="60" rx="6" fill="currentColor" /><path d="M40 32h28M40 44h28M40 56h16" stroke="#000" strokeOpacity=".3" strokeWidth="5" strokeLinecap="round" /></g>,
  <g key="a3"><rect x="14" y="56" width="16" height="28" rx="4" fill="currentColor" fillOpacity=".5" /><rect x="38" y="40" width="16" height="44" rx="4" fill="currentColor" fillOpacity=".75" /><rect x="62" y="16" width="16" height="68" rx="4" fill="currentColor" /></g>,
  <path key="a4" d="M52 8c4 18 22 26 22 48a24 24 0 0 1-48 0c0-12 6-18 12-26 2 8 6 10 8 10 0-14 2-20 6-32z" fill="currentColor" />,
  <g key="a5">{dots(4, (r, c, k) => <circle key={k} cx={20 + c * 20} cy={20 + r * 20} r={(r + c) % 3 === 0 ? 7 : 4} fill="currentColor" fillOpacity={(r + c) % 3 === 0 ? 1 : 0.5} />)}</g>,
  <g key="a6"><rect x="16" y="26" width="46" height="58" rx="7" fill="currentColor" fillOpacity=".4" transform="rotate(-12 39 55)" /><rect x="36" y="14" width="46" height="58" rx="7" fill="currentColor" transform="rotate(8 59 43)" /></g>,
  <g key="a7"><rect x="10" y="50" width="24" height="34" rx="3" fill="currentColor" fillOpacity=".55" /><rect x="38" y="30" width="24" height="54" rx="3" fill="currentColor" /><rect x="66" y="60" width="24" height="24" rx="3" fill="currentColor" fillOpacity=".4" /><circle cx="50" cy="15" r="8" fill="currentColor" /></g>,
  <g key="a8"><circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="8" /><path d="M50 28v24l16 10" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></g>,
  <g key="a9"><rect x="14" y="20" width="72" height="64" rx="9" fill="currentColor" fillOpacity=".35" /><rect x="14" y="20" width="72" height="20" rx="9" fill="currentColor" />{dots(3, (r, c, k) => (c < 3 ? <circle key={k} cx={28 + c * 22} cy={54 + r * 10} r="3.6" fill="currentColor" /> : null))}</g>,
];

/* [poster, x%, y%, scale, rotX, rotY, rotZ, depth, blur] */
const HERO_CARDS = [
  [0, 9, 20, 0.95, 14, 22, -12, 40, 0],
  [1, 24, 11, 0.62, 10, 16, 8, -60, 3],
  [2, 80, 16, 0.9, 12, -24, 11, 50, 0],
  [3, 92, 40, 0.6, 8, -18, -9, -80, 4],
  [4, 5, 52, 0.62, 10, 20, 9, -70, 4],
  [5, 14, 80, 0.92, 16, 18, 8, 50, 0],
  [6, 36, 90, 0.55, 8, 10, -12, -90, 5],
  [7, 64, 90, 0.58, 8, -10, 10, -90, 5],
  [8, 86, 78, 0.9, 14, -20, -10, 55, 0],
  [9, 63, 9, 0.56, 8, -12, -8, -90, 5],
  [3, 50, 3, 0.5, 8, 0, 6, -110, 6],
  [0, 49, 98, 0.5, 8, 0, -6, -110, 6],
  [8, 30, 32, 0.42, 8, 12, 14, -120, 7],
  [1, 72, 62, 0.42, 8, -12, -14, -120, 7],
  [7, 40, 62, 0.4, 8, 14, -12, -120, 7],
  [2, 58, 36, 0.4, 8, -10, 12, -120, 7],
];

const CAPTIONS = [
  { k: "CLASSES", t: "Every class gets a code. Students join in one tap." },
  { k: "LIVE", t: "Start a Meet beside any subject. Students get a pop-up." },
  { k: "QUIZZES", t: "Build by hand or generate. Marking happens by itself." },
  { k: "PROGRESS", t: "Rings, streaks and a leaderboard keep everyone going." },
  { k: "GRADING", t: "Rubrics, late penalties and feedback, all in one place." },
];

const FEATURES = [
  { icon: "🏫", title: "Classes with join codes", text: "Create a class in seconds and share a code. Students join instantly." },
  { icon: "📹", title: "One-click live classes", text: "Start a Google Meet beside any subject. Students get a pop-up the moment you go live." },
  { icon: "🧠", title: "Smart quizzes", text: "Generate MCQs from your material or build a quiz by hand. Timed and auto-marked." },
  { icon: "📝", title: "Assignments and grading", text: "Collect work, grade with rubrics, give feedback and spot copied answers." },
  { icon: "📌", title: "Notes that stick", text: "Teachers share notes. Students keep a private notebook per class." },
  { icon: "📈", title: "Progress you can see", text: "Animated rings, attendance and analytics show who is keeping up." },
];

const STEPS = [
  { n: "01", title: "Choose your college", text: "Pick your university and enter its code." },
  { n: "02", title: "Verify your email", text: "A one-time code makes sure only real addresses join." },
  { n: "03", title: "Learn together", text: "Join classes, attend live sessions, take quizzes and track progress." },
];

const WORDS = ["click", "count", "matter", "shine"];
const GLYPHS = "abcdefghijklmnopqrstuvwxyz#%&";

function Poster({ p, small }) {
  const k = p % POSTERS.length;
  const d = POSTERS[k];
  return (
    <div className={`poster tone-${d.tone}${small ? " poster-sm" : ""}`} aria-hidden="true">
      <span className="poster-label">{d.label}</span>
      <svg className="poster-art" viewBox="0 0 100 100">{ART[k]}</svg>
      <b className="poster-big">{d.big}</b>
      <span className="poster-sub">{d.sub}</span>
    </div>
  );
}

function ScrambleWord() {
  const [st, setSt] = useState({ t: WORDS[0], n: WORDS[0].length });
  const idx = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let tick;
    const run = () => {
      idx.current = (idx.current + 1) % WORDS.length;
      const target = WORDS[idx.current];
      let frame = 0;
      clearInterval(tick);
      tick = setInterval(() => {
        frame += 1;
        const n = Math.min(target.length, Math.max(0, Math.floor((frame - 2) / 2)));
        setSt({
          t: target.split("").map((ch, k) => (k < n ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""),
          n,
        });
        if (n >= target.length) {
          clearInterval(tick);
          setSt({ t: target, n: target.length });
        }
      }, 55);
    };
    const every = setInterval(run, 2800);
    return () => {
      clearInterval(every);
      clearInterval(tick);
    };
  }, []);

  return (
    <span className="scramble">
      <span className="hl">{st.t[0]}</span>
      {st.t.slice(1)}
    </span>
  );
}

/* Writes --p (0..1) on every [data-scrub] section. The value eases toward the scroll position,
   so motion glides instead of jumping with every wheel tick. */
function useScrub(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const secs = [...root.querySelectorAll("[data-scrub]")].map((el) => ({ el, cur: 0, target: 0 }));
    let raf = 0;
    const measure = () => {
      const vh = window.innerHeight;
      secs.forEach((s) => {
        const r = s.el.getBoundingClientRect();
        s.target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
        if (s.el.dataset.caps) {
          const n = Number(s.el.dataset.caps);
          const from = Number(s.el.dataset.capfrom || 0);
          const q = Math.max(0, (s.target - from) / (1 - from));
          s.el.dataset.cap = String(Math.min(n - 1, Math.floor(q * n)));
        }
      });
    };
    const frame = () => {
      raf = 0;
      measure();
      let moving = false;
      secs.forEach((s) => {
        const d = s.target - s.cur;
        if (Math.abs(d) > 0.0004) {
          s.cur += d * 0.28;
          s.el.style.setProperty("--p", s.cur.toFixed(4));
          moving = true;
        } else if (s.cur !== s.target) {
          s.cur = s.target;
          s.el.style.setProperty("--p", s.cur.toFixed(4));
        }
      });
      if (moving) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, [rootRef]);
}

/* Cursor clearing: hero cards are pushed out of a circle around the pointer and stay out while it is there,
   leaving an empty space. Springs give a little overshoot; fast-moving cards smear with a colour fringe. */
function useRipple(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    const stage = root && root.querySelector(".lh-stage");
    if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) {
      return undefined;
    }
    const items = [...stage.querySelectorAll(".fc")].map((fc) => ({
      fc, el: fc.querySelector(".fc-push"), x: 0, y: 0, vx: 0, vy: 0, blurOn: false,
    }));
    const m = { x: 0, y: 0, tx: 0, ty: 0, cx: -1, cy: -1, on: false, seen: false };
    let raf = 0;

    const frame = () => {
      raf = 0;
      if (m.on) {
        m.x += (m.tx - m.x) * 0.25;
        m.y += (m.ty - m.y) * 0.25;
      }
      const R = Math.min(330, window.innerWidth * 0.24);
      let moving = false;
      for (const it of items) {
        let gx = 0;
        let gy = 0;
        if (m.on) {
          const r = it.fc.getBoundingClientRect();
          const dx = r.left + r.width / 2 - m.x;
          const dy = r.top + r.height / 2 - m.y;
          const d = Math.hypot(dx, dy) || 1;
          const reach = R + Math.min(r.width, r.height) * 0.45;
          if (d < reach) {
            const k = (reach - d) / reach;
            const amount = (reach - d) * (0.55 + 0.45 * k);
            gx = (dx / d) * amount;
            gy = (dy / d) * amount;
          }
        }
        it.vx = (it.vx + (gx - it.x) * 0.075) * 0.8;
        it.vy = (it.vy + (gy - it.y) * 0.075) * 0.8;
        it.x += it.vx;
        it.y += it.vy;
        const speed = Math.hypot(it.vx, it.vy);
        if (speed > 0.05 || Math.abs(gx - it.x) + Math.abs(gy - it.y) > 0.3) moving = true;
        const tilt = Math.max(-14, Math.min(14, it.vx * 0.9));
        it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
        const sm = Math.min(speed * 0.35, 7);
        if (sm > 0.4) {
          const ux = (it.vx / (speed || 1)) * sm * 1.4;
          const uy = (it.vy / (speed || 1)) * sm * 1.4;
          it.el.style.filter = `blur(${(sm * 0.6).toFixed(2)}px) drop-shadow(${ux.toFixed(1)}px ${uy.toFixed(1)}px 0 rgba(0,190,255,.45)) drop-shadow(${(-ux).toFixed(1)}px ${(-uy).toFixed(1)}px 0 rgba(255,70,40,.45))`;
          it.blurOn = true;
        } else if (it.blurOn) {
          it.el.style.filter = "";
          it.blurOn = false;
        }
      }
      if (moving || (m.on && Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > 0.5)) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const onMove = (e) => {
      if (!m.seen) { m.x = e.clientX; m.y = e.clientY; m.seen = true; }
      m.tx = e.clientX;
      m.ty = e.clientY;
      m.on = true;
      wake();
    };
    const onLeave = () => { m.on = false; m.seen = false; wake(); };
    const onScroll = () => { if (m.on) wake(); };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      items.forEach((it) => { it.el.style.transform = ""; it.el.style.filter = ""; });
    };
  }, [rootRef]);
}

/* Which section is under the middle of the screen: "features", "how" or null. */
function useSectionSpy(ids, lockRef) {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      if (performance.now() < lockRef.current) return;
      const mid = window.innerHeight * 0.45;
      let found = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) found = id;
      }
      setCurrent(found);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, lockRef]);
  return [current, setCurrent];
}

const SPY_IDS = ["features", "how"];

function Home() {
  const rootRef = useRef(null);
  const navRef = useRef(null);
  const spyLock = useRef(0);
  const [hovered, setHovered] = useState(null);
  const [section, setSection] = useSectionSpy(SPY_IDS, spyLock);
  // One black pill at a time: it follows the mouse, otherwise rests on the section you are reading,
  // and goes back to "Get started" when neither section is on screen.
  const navOn = hovered || section || "start";
  const indicator = useNavIndicator(navRef, navOn);

  // Clicking a link slides the pill there straight away, then glides the page down to that section.
  const goTo = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setHovered(null);
    setSection(id);
    spyLock.current = performance.now() + 1200;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };
  useScrub(rootRef);
  useRipple(rootRef);
  useSmoothScroll({ lerp: 0.1 });
  useOrbitGrid(rootRef);

  // Arriving on the welcome page starts a fresh sign-in, so the college step is asked again.
  useEffect(() => {
    removeStorageData("college");
  }, []);

  const names = [...COLLEGES, ...COLLEGES];

  return (
    <div className="lh-page" ref={rootRef}>
      <Preloader />
      <header className="pill-nav">
        <Link to="/" className="pill-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          StudyMate
        </Link>
        <nav aria-label="Main navigation" ref={navRef} onPointerLeave={() => setHovered(null)}>
          <span aria-hidden="true" {...indicator} />
          <a href="#features" data-nav="features" className={navOn === "features" ? "pill-link hide-sm is-on" : "pill-link hide-sm"}
            aria-current={section === "features" ? "true" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("features")} onClick={(e) => goTo(e, "features")}>Features</a>
          <a href="#how" data-nav="how" className={navOn === "how" ? "pill-link hide-sm is-on" : "pill-link hide-sm"}
            aria-current={section === "how" ? "true" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("how")} onClick={(e) => goTo(e, "how")}>How it works</a>
          <Link to="/login" data-nav="login" className={navOn === "login" ? "pill-link is-on" : "pill-link"}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("login")}>Login</Link>
          <Link to="/signup" data-nav="start" className={navOn === "start" ? "pill-cta is-on" : "pill-cta"}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("start")}>Get started</Link>
        </nav>
      </header>

      <main>
        {/* 1 · Hero: cards converge into a ring as you scroll */}
        <section className="lh-hero" data-scrub>
          <div className="lh-stage">
            <div className="lh-cards" aria-hidden="true">
              {HERO_CARDS.map(([p, x, y, s, rx, ry, rz, z, blur], i) => (
                <div
                  key={i}
                  className={`fc${blur >= 3 ? " fringe" : ""}`}
                  style={{
                    left: `${x}%`, top: `${y}%`,
                    "--s": s, "--rx": rx, "--ry": ry, "--rz": rz, "--z": z, "--blur": blur,
                    "--cx": 50 - x, "--cy": 50 - y, "--spin": i % 2 ? 40 : -40,
                  }}
                >
                  <div className="fc-push">
                    <div
                      className="fc-float"
                      style={{
                        "--dur": `${10 + ((i * 37) % 8)}s`,
                        "--delay": `${-((i * 53) % 13)}s`,
                        "--amp": 12 + ((i * 7) % 20),
                        "--dir": i % 2 ? "reverse" : "normal",
                      }}
                    >
                      <div
                        className="fc-sway"
                        style={{
                          "--sdur": `${5 + ((i * 29) % 6)}s`,
                          "--sdelay": `${-((i * 31) % 7)}s`,
                          "--sx": 10 + ((i * 11) % 22),
                          "--sy": 14 + ((i * 17) % 30),
                        }}
                      >
                        <Poster p={p} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cards that burst into a ring and then fly into the grid (moved by useOrbitGrid) */}
            <div className="og" aria-hidden="true">
              {Array.from({ length: ORBIT_CARDS }, (_, i) => (
                <div className="og-card" key={i}>
                  <div className="og-face"><Poster p={(i * 3 + Math.floor(i / 5)) % POSTERS.length} small /></div>
                  <div className="og-back"><Poster p={(i * 7 + 4) % POSTERS.length} small /></div>
                </div>
              ))}
            </div>

            <h1 className="lh-title">
              <span className="sr-only">Make every class click.</span>
              <span className="lh-left" aria-hidden="true">Make every class</span>
              <span className="lh-right" aria-hidden="true"><ScrambleWord /></span>
            </h1>

            <div className="lh-note n1">{CAPTIONS[0].t}</div>
            <div className="lh-note n2">{CAPTIONS[1].t}</div>
            <div className="lh-note n3">{CAPTIONS[2].t}</div>

            <p className="hr-kicker">EVERYTHING ORBITS THE CLASS</p>
            <div className="ring-caps">
              {CAPTIONS.map((c, i) => (
                <p className="ring-cap" data-i={i} key={c.k}>
                  <b>{c.k}</b>
                  {c.t}
                </p>
              ))}
            </div>

            <div className="lh-cta">
              <Link to="/signup" className="btn btn-primary">Get started →</Link>
              <Link to="/login" className="btn btn-outline">Login</Link>
            </div>
            <span className="lh-scroll" aria-hidden="true">Scroll ↓</span>

            <div className="og-divider" aria-hidden="true" />
            <div className="grid-text og-text">
              <p className="ring-kicker">START WITH THE GOOD PART</p>
              <h2>Start with the good part</h2>
              <p>
                No setup, no spreadsheets. Pick your college, verify your email and you are in.
              </p>
              <Link to="/signup" className="btn btn-primary">Create your account</Link>
            </div>
          </div>
        </section>

        <section className="marquee" aria-label="Supported universities">
          <div className="marquee-track">
            {names.map((c, i) => (
              <span key={`${c.id}-${i}`}>🏛 {c.name}</span>
            ))}
          </div>
        </section>

        <section className="lh-block" id="features">
          <div className="container">
            <p className="ring-kicker">EVERYTHING IN ONE PLACE</p>
            <h2 className="lh-h2">Tools your classroom actually needs</h2>
            <div className="lh-feats">
              {FEATURES.map((f) => (
                <article className="lh-feat" key={f.title}>
                  <span className="lh-feat-i">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lh-block" id="how">
          <div className="container">
            <p className="ring-kicker">HOW IT WORKS</p>
            <h2 className="lh-h2">Up and running in three steps</h2>
            <div className="lh-steps">
              {STEPS.map((s) => (
                <div className="lh-step" key={s.n}>
                  <span>{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container">
          <div className="pro-banner">
            <h2>Ready to bring your class together?</h2>
            <p>Choose your college and create your account in under a minute.</p>
            <Link to="/signup" className="btn btn-outline">Create your account</Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
