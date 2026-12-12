import { NavLink } from "react-router-dom";

const ICONS = {
  home: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  classes: "M2 9l10-5 10 5-10 5z M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5",
  subjects: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5",
  material: "M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6",
  summary: "M4 6h16 M4 10h12 M4 14h16 M4 18h10",
  flashcards: "M4 8h12v11H4z M8 4h12v11",
  questions: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7 M12 17h.01",
  quizzes: "M5 6l2 2 3-3 M13 7h7 M5 15l2 2 3-3 M13 16h7",
  timer: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4",
  insights: "M5 20V10 M12 20V4 M19 20v-7",
  create: "M4 4h16v16H4z M12 8v8 M8 12h8",
  bank: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
};

// Links are grouped by what the person is doing, so eleven items read as four short lists.
const MENUS = {
  student: [
    { links: [{ label: "Dashboard", path: "/student", icon: "home" }] },
    { title: "Learn", links: [
      { label: "Classes", path: "/student/classes", icon: "classes" },
      { label: "Subjects", path: "/student/subjects", icon: "subjects" },
      { label: "Study material", path: "/student/material", icon: "material" },
      { label: "Summary", path: "/student/summary", icon: "summary" },
      { label: "Flashcards", path: "/student/flashcards", icon: "flashcards" },
    ] },
    { title: "Practise", links: [
      { label: "Questions", path: "/student/questions", icon: "questions" },
      { label: "Quizzes", path: "/student/quiz-list", icon: "quizzes" },
      { label: "Study timer", path: "/student/timer", icon: "timer" },
    ] },
    { title: "Plan", links: [
      { label: "Calendar", path: "/student/calendar", icon: "calendar" },
      { label: "My insights", path: "/student/insights", icon: "insights" },
    ] },
  ],
  teacher: [
    { links: [{ label: "Dashboard", path: "/teacher", icon: "home" }] },
    { title: "Teach", links: [
      { label: "Classes", path: "/teacher/classes", icon: "classes" },
      { label: "Subjects", path: "/teacher/subjects", icon: "subjects" },
      { label: "Study material", path: "/teacher/material", icon: "material" },
    ] },
    { title: "Assess", links: [
      { label: "Create quiz", path: "/teacher/create-quiz", icon: "create" },
      { label: "My quizzes", path: "/teacher/quizzes", icon: "quizzes" },
      { label: "Question bank", path: "/teacher/question-bank", icon: "bank" },
    ] },
    { title: "Plan", links: [{ label: "Calendar", path: "/teacher/calendar", icon: "calendar" }] },
  ],
  admin: [{ links: [{ label: "Dashboard", path: "/admin", icon: "home" }] }],
};

const ROLE_LABEL = { student: "Student", teacher: "Teacher", admin: "College admin" };
const ROOTS = ["/student", "/teacher", "/admin"];

export function Icon({ name }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Sidebar({ role, open = false, onNavigate }) {
  const groups = MENUS[role] || MENUS.student;

  return (
    <aside className={open ? "sidebar sidebar-open" : "sidebar"} aria-label={`${ROLE_LABEL[role] || "Student"} navigation`}>
      <div className="sidebar-heading">
        <span className="brand-mark" aria-hidden="true">S</span>
        <div>
          <h2>StudyMate</h2>
          <p>{ROLE_LABEL[role] || "Student"}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {groups.map((group, i) => (
          <div className="nav-group" key={group.title || i}>
            {group.title && <p className="nav-group-title">{group.title}</p>}
            {group.links.map(({ label, path, icon }) => (
              <NavLink
                key={path}
                to={path}
                end={ROOTS.includes(path)}
                onClick={onNavigate}
                className={({ isActive }) => (isActive ? "sidebar-link sidebar-link-active" : "sidebar-link")}
              >
                <Icon name={icon} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

// Phone-only bar with the four places people go most.
const TABS = {
  student: [["Home", "/student", "home"], ["Classes", "/student/classes", "classes"], ["Quizzes", "/student/quiz-list", "quizzes"], ["Timer", "/student/timer", "timer"]],
  teacher: [["Home", "/teacher", "home"], ["Classes", "/teacher/classes", "classes"], ["New quiz", "/teacher/create-quiz", "create"], ["Quizzes", "/teacher/quizzes", "quizzes"]],
};

export function TabBar({ role }) {
  const tabs = TABS[role];
  if (!tabs) return null;
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(([label, path, icon]) => (
        <NavLink key={path} to={path} end={ROOTS.includes(path)} className={({ isActive }) => (isActive ? "tabbar-link tabbar-link-on" : "tabbar-link")}>
          <Icon name={icon} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default Sidebar;
