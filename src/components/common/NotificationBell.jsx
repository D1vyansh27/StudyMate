import { useState } from "react";
import { useNotifications } from "../../hooks/useNotifications";

function timeAgo(iso) {
  const minutes = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / 1440)} d ago`;
}

function NotificationBell() {
  const { items, unread, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  return (
    <div className="bell-wrap">
      <button type="button" className="bell-btn" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen(!open)}>
        🔔{unread > 0 && <span className="bell-count">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <div className="bell-panel" role="dialog" aria-label="Notifications">
          <div className="bell-top">
            <strong>Notifications</strong>
            <button type="button" className="link-button" onClick={markAllRead}>Mark all read</button>
          </div>
          {items.length === 0 ? (
            <p className="muted">You’re all caught up.</p>
          ) : (
            items.slice(0, 15).map((n) => (
              <div key={n.id} className={`bell-item ${n.unread ? "bell-unread" : ""}`}>
                <p>{n.text}</p>
                <small>{timeAgo(n.createdAt)}</small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
