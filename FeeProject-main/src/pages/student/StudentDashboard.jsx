import { useMemo } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import ProgressBar from "../../components/common/ProgressBar";
import SubjectCard from "../../components/subject/SubjectCard";
import useSubjects from "../../hooks/useSubjects";

function StudentDashboard() {
  const { subjects, getProgress } = useSubjects();

  const stats = useMemo(() => {
    const totalSubjects = subjects.length;

    const totalTopics = subjects.reduce((total, subject) => {
      return total + subject.topics.length;
    }, 0);

    const completedTopics = subjects.reduce((total, subject) => {
      const completedInSubject = subject.topics.filter(
        (topic) => topic.status === "completed"
      ).length;

      return total + completedInSubject;
    }, 0);

    const overallProgress =
      totalTopics === 0
        ? 0
        : Math.round((completedTopics / totalTopics) * 100);

    return {
      totalSubjects,
      totalTopics,
      completedTopics,
      overallProgress,
    };
  }, [subjects]);

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">STUDENT DASHBOARD</p>
          <h2>My Study Overview</h2>
          <p>Track your subjects, topics, and study progress.</p>
        </div>

        <Link to="/student/subjects" className="btn btn-primary">
          Manage Subjects
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total Subjects</p>
          <h3>{stats.totalSubjects}</h3>
        </div>

        <div className="stat-card">
          <p>Total Topics</p>
          <h3>{stats.totalTopics}</h3>
        </div>

        <div className="stat-card">
          <p>Completed Topics</p>
          <h3>{stats.completedTopics}</h3>
        </div>
      </div>

      <section className="progress-section">
        <div className="progress-heading">
          <h3>Overall Progress</h3>
          <strong>{stats.overallProgress}%</strong>
        </div>

        <ProgressBar progress={stats.overallProgress} />
      </section>

      <section className="subject-list-section">
        <div className="section-heading-row">
          <h3>Recent Subjects</h3>
          {subjects.length > 0 && (
            <Link to="/student/subjects" className="text-link">
              View all
            </Link>
          )}
        </div>

        {subjects.length === 0 ? (
          <EmptyState message="No subjects yet. Add your first subject to begin." />
        ) : (
          <div className="subjects-grid">
            {subjects.slice(0, 3).map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                progress={getProgress(subject)}
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default StudentDashboard;