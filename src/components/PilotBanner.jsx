import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconClose, IconInfo } from "./Icons";

const KEY = "kaizen-pilot-banner-dismissed";

/**
 * Phased-rollout notice for end-users and IT (adoption risk mitigation).
 */
export default function PilotBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  return (
    <div className="pilot-banner" role="status">
      <span className="pilot-banner-icon" aria-hidden="true">
        <IconInfo size={16} />
      </span>
      <div className="pilot-banner-text">
        <strong>Pilot rollout — Kaizen Portal 2.0</strong>
        <span>
          Layout and navigation have been modernized. Your Kaizen data, reports,
          and exports remain available. Need help?{" "}
          <Link to="/help">Open Help & training</Link>
          {" · "}
          <button type="button" className="link-btn" onClick={() => {
            try { localStorage.removeItem("kaizen-onboarding-done"); } catch { /* */ }
            window.dispatchEvent(new Event("kaizen-restart-tour"));
          }}>
            Restart layout tour
          </button>
        </span>
      </div>
      <button type="button" className="btn-icon" onClick={dismiss} aria-label="Dismiss pilot notice">
        <IconClose size={14} />
      </button>
    </div>
  );
}
