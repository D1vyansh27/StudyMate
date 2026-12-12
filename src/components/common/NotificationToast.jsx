import { useEffect, useRef, useState } from "react";
import { useNotifications } from "../../hooks/useNotifications";

// Shows each new notification as a card in the bottom-right corner for a few seconds.
// Notifications that already existed when the page opened are not shown again.
function NotificationToast() {
  const { items } = useNotifications();
  const seen = useRef(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(items.map((n) => n.id));
      return;
    }
    const fresh = items.filter((n) => n.unread && !seen.current.has(n.id));
    if (!fresh.length) return;
    fresh.forEach((n) => seen.current.add(n.id));
    setToasts((all) => [...fresh.map((n) => ({ id: n.id, text: n.text })), ...all].slice(0, 3));
    fresh.forEach((n) => setTimeout(() => setToasts((all) => all.filter((t) => t.id !== n.id)), 7000));
  }, [items]);

  if (!toasts.length) return null;
  return (
    <div className="note-toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div className="note-toast" key={t.id}>
          <span className="note-toast-dot" aria-hidden="true" />
          <p>{t.text}</p>
          <button type="button" aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}>×</button>
        </div>
      ))}
    </div>
  );
}

export default NotificationToast;
