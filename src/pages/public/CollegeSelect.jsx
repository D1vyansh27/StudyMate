import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { COLLEGES, NEUTRAL_BACKGROUND, collegeBackground } from "../../data/colleges";
import { setStorageData } from "../../utils/localStorage";

function CollegeSelect() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collegeId, setCollegeId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const selected = COLLEGES.find((c) => c.id === collegeId);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selected) return setError("Please choose your college.");
    if (code.trim() !== selected.code) {
      return setError("That college code is not correct. Please check it and try again.");
    }
    setStorageData("college", { id: selected.id });
    navigate(location.state?.from || "/login", { replace: true });
  };

  return (
    <div className="auth-page college-select">
      {/* Same layered look as the login page: a light default until a college is chosen, then its picture fades in. */}
      <div className="college-bg college-bg-neutral" style={collegeBackground(NEUTRAL_BACKGROUND, { light: true })} />
      {selected && <div className="college-bg" key={selected.id} style={collegeBackground(selected, { light: true })} />}

      <Navbar />

      <main className="auth-main">
        <section className="auth-section" aria-labelledby="college-heading">
          <div className="auth-container">
            <div className="auth-intro">
              <p className="auth-eyebrow">Step 1 of 2</p>
              <h1 id="college-heading">{selected ? selected.name : "Choose your college"}</h1>
              <p>
                {selected
                  ? `${selected.city} · enter the college code to continue.`
                  : "Select your college and enter its code to continue to student or teacher login."}
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <label htmlFor="college">College</label>
              <select id="college" value={collegeId} onChange={(e) => { setCollegeId(e.target.value); setError(""); }}>
                <option value="">Select your college</option>
                {COLLEGES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <label htmlFor="collegeCode">College code</label>
              <input id="collegeCode" inputMode="numeric" placeholder="Enter college code" value={code} onChange={(e) => { setCode(e.target.value); setError(""); }} />

              {error && <p className="form-error auth-general-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary auth-submit">Continue</button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default CollegeSelect;
