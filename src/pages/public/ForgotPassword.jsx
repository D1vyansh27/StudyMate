import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import useCollege from "../../hooks/useCollege";
import { collegeBackground } from "../../data/colleges";
import { generateOtp, sendOtpEmail } from "../../services/otpService";
import { getStorageData, setStorageData } from "../../utils/localStorage";
import { hashPassword, makeSalt } from "../../utils/security";
import { api, apiEnabled } from "../../services/api";

function ForgotPassword() {
  const navigate = useNavigate();
  const college = useCollege();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(null);
  const [code, setCode] = useState("");
  const [pw, setPw] = useState({ a: "", b: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const sendCode = async (event) => {
    event?.preventDefault();
    setError("");
    const clean = email.trim().toLowerCase();

    // Connected to the Java backend: the server checks the account exists and emails the code.
    if (apiEnabled) {
      setBusy(true);
      try {
        const res = await api("/api/auth/otp", { method: "POST", body: { email: clean, purpose: "reset", college: college.id, collegeName: college.name } });
        setOtp({ value: res.demoCode, demo: Boolean(res.demo), server: true });
        setStep("code");
      } catch (error) {
        setError(error.message);
      } finally {
        setBusy(false);
      }
      return;
    }

    const user = getStorageData("users", []).find((u) => u.email === clean && (!u.college || u.college === college.id));
    if (!user) return setError("No account with this email was found for this college.");

    setBusy(true);
    const value = generateOtp();
    const result = await sendOtpEmail({ toEmail: clean, toName: user.name, otp: value, collegeName: college.name });
    setBusy(false);
    if (!result.ok) return setError("We could not send the code. Please try again.");

    setOtp({ value, expires: Date.now() + 10 * 60 * 1000, attempts: 0, demo: result.demo });
    setStep("code");
  };

  const verify = (event) => {
    event.preventDefault();
    // The server checks the code together with the new password, in the last step.
    if (otp.server) {
      if (code.trim().length !== 6) return setError("Enter the 6-digit code.");
      setError("");
      setStep("password");
      return;
    }
    if (Date.now() > otp.expires) return setError("This code has expired. Please request a new one.");
    if (otp.attempts >= 5) return setError("Too many wrong attempts. Please request a new code.");
    if (code.trim() !== otp.value) { setOtp({ ...otp, attempts: otp.attempts + 1 }); return setError("That code is not correct."); }
    setError("");
    setStep("password");
  };

  const reset = async (event) => {
    event.preventDefault();
    if (pw.a.length < 6) return setError("Password must contain at least 6 characters.");
    if (pw.a !== pw.b) return setError("Passwords do not match.");

    if (otp.server) {
      try {
        await api("/api/auth/reset", { method: "POST", body: { email: email.trim().toLowerCase(), college: college.id, otp: code.trim(), password: pw.a } });
        setInfo("Password changed. Taking you to login...");
        setTimeout(() => navigate("/login"), 1200);
      } catch (error) {
        setError(error.message);
        if (/code/i.test(error.message)) setStep("code");
      }
      return;
    }

    const salt = makeSalt();
    const passwordHash = await hashPassword(pw.a, salt);
    const clean = email.trim().toLowerCase();
    const users = getStorageData("users", []).map((u) => {
      if (u.email !== clean) return u;
      // eslint-disable-next-line no-unused-vars
      const { password, ...rest } = u;
      return { ...rest, passwordHash, salt };
    });
    setStorageData("users", users);
    setInfo("Password changed. Taking you to login...");
    setTimeout(() => navigate("/login"), 1200);
  };

  return (
    <div className="auth-page college-page" style={collegeBackground(college, { light: true })}>
      <Navbar />
      <main className="auth-main">
        <section className="auth-section">
          <div className="auth-container">
            <div className="auth-intro">
              <p className="college-badge">{college.name}</p>
              <h1>Reset your password</h1>
              <p>We will email a one-time code to confirm it is you.</p>
            </div>

            {step === "email" && (
              <form className="auth-form" onSubmit={sendCode} noValidate>
                <label htmlFor="fp-email">Email address</label>
                <input id="fp-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} />
                {error && <p className="form-error auth-general-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>{busy ? "Sending code..." : "Send code"}</button>
                <p className="auth-switch"><Link to="/login">Back to login</Link></p>
              </form>
            )}

            {step === "code" && (
              <form className="auth-form" onSubmit={verify} noValidate>
                <p>Enter the 6-digit code sent to <strong>{email.trim().toLowerCase()}</strong>.</p>
                {otp.demo && <p className="otp-demo" role="note">Demo mode: your code is <strong>{otp.value}</strong>.</p>}
                <input className="otp-input" inputMode="numeric" maxLength={6} placeholder="••••••" aria-label="One-time code" value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }} />
                {error && <p className="form-error auth-general-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary auth-submit" disabled={code.length !== 6}>Verify code</button>
                <p className="auth-switch"><button type="button" className="link-button" onClick={sendCode}>Resend code</button></p>
              </form>
            )}

            {step === "password" && (
              <form className="auth-form" onSubmit={reset} noValidate>
                <label htmlFor="fp-a">New password</label>
                <input id="fp-a" type="password" autoComplete="new-password" placeholder="At least 6 characters" value={pw.a} onChange={(e) => { setPw({ ...pw, a: e.target.value }); setError(""); }} />
                <label htmlFor="fp-b">Confirm new password</label>
                <input id="fp-b" type="password" autoComplete="new-password" placeholder="Re-enter your password" value={pw.b} onChange={(e) => { setPw({ ...pw, b: e.target.value }); setError(""); }} />
                {error && <p className="form-error auth-general-error" role="alert">{error}</p>}
                {info && <p className="form-success" role="status">{info}</p>}
                <button type="submit" className="btn btn-primary auth-submit">Save new password</button>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default ForgotPassword;
