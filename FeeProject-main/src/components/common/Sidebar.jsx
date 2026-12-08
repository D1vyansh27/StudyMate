import { NavLink } from "react-router-dom";

function Sidebar({ role }) {
  const studentLinks = [
    { label: "Dashboard", path: "/student" },
    { label: "Classes", path: "/student/classes" },
    { label: "Subjects", path: "/student/subjects" },
    { label: "Study Material", path: "/student/material" },
    { label: "Summary", path: "/student/summary" },
    { label: "Questions", path: "/student/questions" },
    { label: "Quizzes", path: "/student/quiz-list" },
    { label: "Flashcards", path: "/student/flashcards" },
    { label: "Study Timer", path: "/student/timer" },
    { label: "Calendar", path: "/student/calendar" },
    { label: "My Insights", path: "/student/insights" },
  ];

  const teacherLinks = [
    { label: "Dashboard", path: "/teacher" },
    { label: "Classes", path: "/teacher/classes" },
    { label: "Subjects", path: "/teacher/subjects" },
    { label: "Study Material", path: "/teacher/material" },
    { label: "Create Quiz", path: "/teacher/create-quiz" },
    { label: "My Quizzes", path: "/teacher/quizzes" },
    { label: "Question Bank", path: "/teacher/question-bank" },
    { label: "Calendar", path: "/teacher/calendar" },
  ];

  const adminLinks = [{ label: "Dashboard", path: "/admin" }];

  const links = role === "teacher" ? teacherLinks : role === "admin" ? adminLinks : studentLinks;

  return (
    <aside className="sidebar" aria-label={`${role} dashboard navigation`}>
      <div className="sidebar-heading">
        <p>STUDYMATE</p>
        <h2>{role === "teacher" ? "Teacher Panel" : role === "admin" ? "College Admin" : "Student Panel"}</h2>
      </div>

      <nav className="sidebar-nav">
        {links.map(({ label, path }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/student" || path === "/teacher" || path === "/admin"}
            className={({ isActive }) =>
              isActive ? "sidebar-link sidebar-link-active" : "sidebar-link"
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;