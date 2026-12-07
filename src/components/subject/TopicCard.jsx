function TopicCard({ topic, onStatusChange }) {
  return (
    <article className="topic-card">
      <div>
        <h3>{topic.name}</h3>
        <p>
          Current status: <strong>{topic.status}</strong>
        </p>
      </div>

      <select
        value={topic.status}
        onChange={(event) => onStatusChange(topic.id, event.target.value)}
      >
        <option value="not-started">Not Started</option>
        <option value="in-progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>
    </article>
  );
}

export default TopicCard;