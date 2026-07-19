import { Link } from "react-router-dom";
import { IconClose } from "./Icons";

export default function ReminderCard({ title, message, actionLabel, actionTo, onDismiss }) {
  return (
    <div className="reminder-card" role="status">
      <div>
        <div className="reminder-title">{title}</div>
        <p>{message}</p>
        {actionTo && (
          <div style={{ marginTop: 8 }}>
            <Link to={actionTo} className="btn btn-primary btn-sm">
              {actionLabel || "Take action"}
            </Link>
          </div>
        )}
      </div>
      {onDismiss && (
        <button type="button" className="btn-icon" onClick={onDismiss} aria-label="Dismiss">
          <IconClose size={14} />
        </button>
      )}
    </div>
  );
}
