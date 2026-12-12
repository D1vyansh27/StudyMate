import { Link } from "react-router-dom";

// A blank screen should say what to do next, so it can carry one action.
function EmptyState({ message, action }) {
  return (
    <div className="empty-state">
      <svg className="empty-state-art" viewBox="0 0 64 48" width="64" height="48" aria-hidden="true">
        <rect x="8" y="6" width="40" height="36" rx="5" fill="#fff" stroke="currentColor" strokeWidth="2" />
        <path d="M16 17h22M16 25h16M16 33h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M44 30l12-12 4 4-12 12-6 2z" fill="#ffe34d" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <p>{message}</p>
      {action && <Link to={action.to} className="btn btn-primary btn-sm">{action.label}</Link>}
    </div>
  );
}

export default EmptyState;
