import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { COLLEGES } from "../../data/colleges";
import { removeStorageData } from "../../utils/localStorage";

const FEATURES = [
  { icon: "🏫", title: "Classes with join codes", text: "Create a class in seconds and share a code. Students join instantly." },
  { icon: "📹", title: "One-click live classes", text: "Start a Google Meet beside any subject. Students get a pop-up the moment you go live." },
  { icon: "🧠", title: "Smart quizzes", text: "Generate MCQs from your material or build a quiz by hand. Marking is automatic." },
  { icon: "📝", title: "Assignments and grading", text: "Collect work, give marks and feedback, and spot copied answers." },
  { icon: "📌", title: "Notes that stick", text: "Teachers share class notes. Students keep a private notebook per class." },
  { icon: "📈", title: "Progress you can see", text: "Animated progress rings and a live gradebook show who is keeping up." },
];

const STEPS = [
  { n: "01", title: "Choose your college", text: "Pick your university and enter its code." },
  { n: "02", title: "Verify your email", text: "We send a one-time code so only real email addresses can join." },
  { n: "03", title: "Learn together", text: "Join classes, attend live sessions, take quizzes and track progress." },
];

function Home() {
  // Arriving on the welcome page starts a fresh sign-in, so the college step is asked again.
  useEffect(() => {
    removeStorageData("college");
  }, []);

  const names = [...COLLEGES, ...COLLEGES];

  return (
    <div className="home-page pro-home">
      <Navbar />

      <main className="home-main">
        <section className="pro-hero">
          <div className="container pro-hero-grid">
            <div className="pro-hero-copy">
              <span className="pro-eyebrow">✦ Built for colleges · Students and teachers</span>
              <h1>
                The smarter classroom for <span className="pro-gradient">your whole college.</span>
              </h1>
              <p>
                StudyMate brings classes, live sessions, quizzes, notes and progress tracking into one
                clean workspace, so teachers teach more and students stay on track.
              </p>

              <div className="pro-cta">
                <Link to="/signup" className="btn btn-primary">Get started</Link>
                <Link to="/login" className="btn btn-outline">Login</Link>
              </div>

              <p className="pro-trust">{COLLEGES.length} universities supported</p>
            </div>

            <div className="pro-mock" aria-hidden="true">
              <div className="mock-card mock-main">
                <div className="mock-top">
                  <strong>Physics 101</strong>
                  <span className="pill pill-live">● LIVE</span>
                </div>
                <div className="mock-row"><span>Newton’s Laws Quiz</span><b>92%</b></div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: "92%" }} /></div>
                <div className="mock-row"><span>Lab report</span><b>Graded</b></div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: "70%" }} /></div>
                <div className="mock-row"><span>Chapter 1 notes</span><b>Shared</b></div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: "100%" }} /></div>
              </div>
              <div className="mock-card mock-ring">
                <svg width="86" height="86" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="9" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeDasharray="264" strokeDashoffset="66" transform="rotate(-90 50 50)" />
                  <text x="50" y="57" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="700">75%</text>
                </svg>
                <span>Work done</span>
              </div>
              <div className="mock-card mock-join">📹 Join live class</div>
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

        <section className="pro-section">
          <div className="container">
            <p className="pro-kicker">EVERYTHING IN ONE PLACE</p>
            <h2 className="pro-title">Tools your classroom actually needs</h2>
            <div className="pro-grid">
              {FEATURES.map((f) => (
                <article className="pro-card" key={f.title}>
                  <span className="pro-icon">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pro-section pro-alt">
          <div className="container">
            <p className="pro-kicker">HOW IT WORKS</p>
            <h2 className="pro-title">Up and running in three steps</h2>
            <div className="pro-steps">
              {STEPS.map((s) => (
                <div className="pro-step" key={s.n}>
                  <span className="pro-step-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pro-section">
          <div className="container pro-two">
            <article className="pro-card">
              <h3>🎒 For students</h3>
              <ul>
                <li>Join classes with a code</li>
                <li>Attend live classes from a pop-up</li>
                <li>Attempt quizzes and see scores instantly</li>
                <li>Keep private notes and track progress</li>
              </ul>
            </article>
            <article className="pro-card">
              <h3>🎓 For teachers</h3>
              <ul>
                <li>Create classes and share the class code</li>
                <li>Start live classes in one click</li>
                <li>Build quizzes by hand or generate them</li>
                <li>Grade work and view every student’s progress</li>
              </ul>
            </article>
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
