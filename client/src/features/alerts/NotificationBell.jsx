import { Link } from "react-router-dom";
import { useAlertsContext } from "../../context/AlertsContext.jsx";
import "./alerts.css";

/** Compact unread-alert indicator for the application header. */
export default function NotificationBell() {
  const { unreadCount } = useAlertsContext();
  return (
    <Link
      aria-label={`${unreadCount} unread library alert${unreadCount === 1 ? "" : "s"}`}
      className="notification-bell"
      to="/alerts"
    >
      <span aria-hidden="true">●</span>
      {unreadCount > 0 ? (
        <span className="notification-bell__badge">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      ) : null}
    </Link>
  );
}
