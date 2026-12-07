import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="not-found-page">
      <section className="not-found-content">
        <p className="page-eyebrow">ERROR 404</p>
        <h1>Page not found</h1>
        <p>
          The page you are looking for does not exist or the link may be
          incorrect.
        </p>

        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </section>
    </main>
  );
}

export default NotFound;