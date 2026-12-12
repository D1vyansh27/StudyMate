import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Input from "../../components/common/Input";
import { getStorageData, setStorageData } from "../../utils/localStorage";
import useCollege from "../../hooks/useCollege";
import { generateOtp, sendOtpEmail } from "../../services/otpService";
import { hashPassword, makeSalt } from "../../utils/security";
import { collegeBackground } from "../../data/colleges";
import RoleSwitch from "../../components/common/RoleSwitch";
import { api, apiEnabled } from "../../services/api";

function Signup() {
  const navigate = useNavigate();
  const college = useCollege();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [otpState, setOtpState] = useState(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState("");
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [adminKey, setAdminKey] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setErrors((previousErrors) => ({
      ...previousErrors,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.name.trim().length < 2) {
      newErrors.name = "Please enter at least 2 characters for your name.";
    }

    if (!formData.email.includes("@")) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (formData.password.length < 6) {
      newErrors.password = "Password must contain at least 6 characters.";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (formData.role === "admin" && adminKey.trim() !== college.adminKey) {
      newErrors.adminKey = "That admin key is not correct for this college.";
    }

    return newErrors;
  };

  const sendCode = async () => {
    const email = formData.email.trim().toLowerCase();
    setSending(true);
    setOtpError("");

    // Connected to the Java backend: the server makes the code, stores only its hash and emails it.
    if (apiEnabled) {
      try {
        const res = await api("/api/auth/otp", {
          method: "POST",
          body: { email, name: formData.name.trim(), purpose: "signup", college: college.id, collegeName: college.name },
        });
        setOtpState({ email, code: res.demoCode, demo: Boolean(res.demo), server: true });
        setOtpInput("");
        setCooldown(30);
      } catch (error) {
        if (otpState) setOtpError(error.message);
        else setErrors({ email: error.message });
      } finally {
        setSending(false);
      }
      return;
    }

    const code = generateOtp();
    const result = await sendOtpEmail({
      toEmail: email,
      toName: formData.name.trim(),
      otp: code,
      collegeName: college.name,
    });

    setSending(false);

    if (!result.ok) {
      setErrors({ email: "We could not send the code. Check the email address and try again." });
      setOtpState(null);
      return;
    }

    setOtpState({ code, email, expires: Date.now() + 10 * 60 * 1000, attempts: 0, demo: result.demo });
    setOtpInput("");
    setCooldown(30);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const newErrors = validateForm();
    setErrors(newErrors);
    setSuccessMessage("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    if (apiEnabled) {
      await sendCode();
      return;
    }

    const users = getStorageData("users", []);
    const userAlreadyExists = users.some(
      (user) => user.email.toLowerCase() === formData.email.trim().toLowerCase()
    );

    if (userAlreadyExists) {
      setErrors({ email: "An account with this email already exists. Please login." });
      return;
    }

    await sendCode();
  };

  const createAccount = async (verifiedEmail) => {
    const users = getStorageData("users", []);
    const salt = makeSalt();
    const passwordHash = await hashPassword(formData.password, salt);
    const collegeHasAdmin = users.some((u) => u.role === "admin" && u.college === college.id);
    const needsApproval = formData.role === "teacher" && collegeHasAdmin;
    const status = needsApproval ? "pending" : "active";

    const newUser = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      email: verifiedEmail,
      passwordHash,
      salt,
      status,
      role: formData.role,
      college: college.id,
      emailVerified: true,
      createdAt: new Date().toISOString(),
    };

    setStorageData("users", [...users, newUser]);
    setSuccessMessage(
      needsApproval
        ? "Email verified. Your teacher account needs approval from your college admin before you can log in."
        : "Email verified. Account created! Redirecting you to the login page..."
    );

    setTimeout(() => {
      navigate("/login");
    }, 1200);
  };

  const verifyCode = async (event) => {
    event.preventDefault();

    if (otpState.server) {
      try {
        const res = await api("/api/auth/signup", {
          method: "POST",
          body: {
            name: formData.name.trim(),
            email: otpState.email,
            password: formData.password,
            role: formData.role,
            college: college.id,
            adminKey: adminKey.trim(),
            otp: otpInput.trim(),
          },
        });
        setOtpError("");
        setSuccessMessage(
          res.needsApproval
            ? "Email verified. Your teacher account needs approval from your college admin before you can log in."
            : "Email verified. Account created! Redirecting you to the login page..."
        );
        setTimeout(() => navigate("/login"), 1200);
      } catch (error) {
        setOtpError(error.message);
      }
      return;
    }

    if (Date.now() > otpState.expires) {
      setOtpError("This code has expired. Please request a new one.");
      return;
    }
    if (otpState.attempts >= 5) {
      setOtpError("Too many wrong attempts. Please request a new code.");
      return;
    }
    if (otpInput.trim() !== otpState.code) {
      setOtpState({ ...otpState, attempts: otpState.attempts + 1 });
      setOtpError("That code is not correct. Please try again.");
      return;
    }

    createAccount(otpState.email);
  };

  return (
    <div className="auth-page college-page" style={collegeBackground(college, { light: true })}>
      <Navbar />

      <main className="auth-main">
        <section className="auth-section" aria-labelledby="signup-heading">
          <div className="auth-container">
            <div className="auth-intro">
              <p className="college-badge">
                {college.name} <Link to="/college">Change</Link>
              </p>
              <h1 id="signup-heading">Create your account</h1>
              <p>Pick your role, verify your email, and you're in.</p>
            </div>

            {otpState ? (
              <form className="auth-form" onSubmit={verifyCode} noValidate>
                <h3>Verify your email</h3>
                <p>
                  We sent a 6-digit code to <strong>{otpState.email}</strong>. It expires in 10 minutes.
                </p>

                {otpState.demo && (
                  <p className="otp-demo" role="note">
                    Demo mode: email sending isn’t set up yet, so your code is{" "}
                    <strong>{otpState.code}</strong>. See the README to send real emails.
                  </p>
                )}

                <label htmlFor="otp">Enter code</label>
                <input
                  id="otp"
                  className="otp-input"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="••••••"
                  value={otpInput}
                  onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, "")); setOtpError(""); }}
                />

                {otpError && <p className="form-error auth-general-error" role="alert">{otpError}</p>}
                {successMessage && <p className="form-success" role="status">{successMessage}</p>}

                <button type="submit" className="btn btn-primary auth-submit" disabled={otpInput.length !== 6}>
                  Verify and create account
                </button>

                <p className="auth-switch">
                  <button type="button" className="link-button" disabled={cooldown > 0 || sending} onClick={sendCode}>
                    {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                  </button>
                  {" · "}
                  <button type="button" className="link-button" onClick={() => setOtpState(null)}>
                    Use a different email
                  </button>
                </p>
              </form>
            ) : (
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <Input
                label="Full name"
                id="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                error={errors.name}
                autoComplete="name"
              />

              <Input
                label="Email address"
                id="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                error={errors.email}
                autoComplete="email"
              />

              <RoleSwitch legend="I am joining as" value={formData.role} onChange={(r) => handleChange({ target: { name: "role", value: r } })} />

              {formData.role === "admin" && (
                <div className="form-group">
                  <label htmlFor="adminKey">Admin key</label>
                  <input id="adminKey" className="form-input" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} placeholder="Key issued for your college" />
                  {errors.adminKey && <p className="form-error">{errors.adminKey}</p>}
                </div>
              )}

              <Input
                label="Password"
                id="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                error={errors.password}
                autoComplete="new-password"
              />

              <Input
                label="Confirm password"
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                error={errors.confirmPassword}
                autoComplete="new-password"
              />

              {successMessage && (
                <p className="form-success" role="status">
                  {successMessage}
                </p>
              )}

              <button type="submit" className="btn btn-primary auth-submit" disabled={sending}>
                {sending ? "Sending code..." : "Send verification code"}
              </button>

              <p className="auth-switch">
                Already have an account? <Link to="/login">Login</Link>
              </p>
            </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Signup;