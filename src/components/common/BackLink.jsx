import { Link } from "react-router-dom";

function BackLink({ to, label = "Back" }) {
  return (
    <Link to={to} className="text-link">
      ← {label}
    </Link>
  );
}

export default BackLink;