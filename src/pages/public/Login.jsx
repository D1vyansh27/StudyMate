import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Input from "../../components/common/Input";
import { getStorageData, setStorageData } from "../../utils/localStorage";
import useCollege from "../../hooks/useCollege";
import { collegeBackground } from "../../data/colleges";
import RoleSwitch from "../../components/common/RoleSwitch";
import { api, apiEnabled, setToken } from "../../services/api";
import { clearSession, pullAll } from "../../services/sync";
import { hashPassword, makeSalt, passwordMatches } from "../../utils/security";

function Login() {
  const navigate = useNavigate();
  const college = useCollege();
  const [role, setRole] = useState("student");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");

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

    setLoginError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.includes("@")) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Please enter your password.";
    }

    return newErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const newErrors = validateForm();
    setErrors(newErrors);
    setLoginError("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    // Connected to the Java backend: the server checks the password and returns a login token.
    if (apiEnabled) {
      try {
        const { token, user } = await api("/api/auth/login", {
          method: "POST",
          body: { email: formData.email.trim().toLowerCase(), password: formData.password, role, college: college.id },
        });
        clearSession();
        setToken(token);
        setStorageData("currentUser", user);
        await pullAll();
        navigate(user.role === "teacher" ? "/teacher" : user.role === "admin" ? "/admin" : "/student");
      } catch (error) {
        setLoginError(error.message);
      }
      return;
    }

    const users = getStorageData("users", []);
    const email = formData.email.trim().toLowerCase();
    const candidate = users.find((u) => u.email === email && (!u.college || u.college === college.id));

    if (!candidate || !(await passwordMatches(candidate, formData.password))) {
      setLoginError("Email or password is incorrect. Please check your details or create a new account.");
      return;
    }

    if (candidate.role !== role) {
      const names = { student: "student", teacher: "teacher", admin: "admin" };
      setLoginError(`This is a ${names[candidate.role]} account. Please switch to the ${names[candidate.role]} tab to log in.`);
      return;
    }

    if (candidate.status === "pending") {
      setLoginError("Your teacher account is waiting for approval from your college admin.");
      return;
    }

    if (candidate.status === "suspended") {
      setLoginError("This account has been suspended. Please contact your college admin.");
      return;
    }

    let matchedUser = candidate;

    // Upgrade an old plain-text password to a salted hash the first time the user logs in.
    if (!candidate.passwordHash) {
      const salt = makeSalt();
      const passwordHash = await hashPassword(formData.password, salt);
      // eslint-disable-next-line no-unused-vars
      const { password, ...rest } = candidate;
      matchedUser = { ...rest, passwordHash, salt };
      setStorageData("users", users.map((u) => (u.id === candidate.id ? matchedUser : u)));
    }

    // eslint-disable-next-line no-unused-vars
    const { passwordHash, salt, ...safeUser } = matchedUser;
    setStorageData("currentUser", safeUser);

    navigate(matchedUser.role === "teacher" ? "/teacher" : matchedUser.role === "admin" ? "/admin" : "/student");
  };

  return (
    <div className="auth-page college-page" style={collegeBackground(college, { light: true })}>
      <Navbar />

      <main className="auth-main">
        <section className="auth-section" aria-labelledby="login-heading">
          <div className="auth-container">
            <div className="auth-intro">
              <p className="college-badge">
                {college.name} <Link to="/college">Change</Link>
              </p>
              <h1 id="login-heading">Welcome back</h1>
              <p>Log in to pick up your classes, quizzes and study plan.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <RoleSwitch legend="Log in as" value={role} onChange={(r) => { setRole(r); setLoginError(""); }} />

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

              <Input
                label="Password"
                id="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                error={errors.password}
                autoComplete="current-password"
              />

              {loginError && (
                <p className="form-error auth-general-error" role="alert">
                  {loginError}
                </p>
              )}

              <p className="auth-switch forgot-link"><Link to="/forgot-password">Forgot password?</Link></p>

              <button type="submit" className="btn btn-primary auth-submit">
                Log in
              </button>

              <p className="auth-switch">
                New to StudyMate? <Link to="/signup">Create an account</Link>
              </p>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Login;