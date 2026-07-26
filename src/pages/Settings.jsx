import { Link } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import { ROLES } from "../data/mockUsers";
import { IconShield } from "../components/Icons";
import { isDemoMode, APP_VERSION } from "../config";
import { getAdoptionSummary, clearAdoptionMetrics } from "../utils/adoptionMetrics";
import { useState } from "react";

function restartTour() {
  try {
    localStorage.removeItem("kaizen-onboarding-done");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("kaizen-restart-tour"));
}

function showPilotBannerAgain() {
  try {
    localStorage.removeItem("kaizen-pilot-banner-dismissed");
  } catch {
    /* ignore */
  }
  window.location.reload();
}

export default function Settings() {
  const {
    currentUser,
    users,
    currentUserId,
    setCurrentUserId,
    demoRole,
    setDemoRole,
    showToast,
  } = useKaizenStore();
  const [metrics, setMetrics] = useState(() => getAdoptionSummary());

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <div className="page-header-meta">
            Preferences, pilot training, and compliance notes · {APP_VERSION}
            {isDemoMode ? " · demo mode" : " · production gates"}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3>Notification preferences</h3>
        </div>
        <div className="card-body stack">
          {[
            "In-app reminder cards",
            "Notification bell alerts",
            "Email digest (simulated)",
            "Teams notification (simulated)",
          ].map((label) => (
            <label key={label} className="row" style={{ gap: 8 }}>
              <input type="checkbox" defaultChecked />
              <span>{label}</span>
            </label>
          ))}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ alignSelf: "flex-start" }}
            onClick={() => showToast("Preferences saved (local demo)")}
          >
            Save preferences
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3>Adoption & training (pilot)</h3>
        </div>
        <div className="card-body stack">
          <p className="muted" style={{ margin: 0 }}>
            Addresses predicted end-user navigation risk and IT training load during modernization.
          </p>
          <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={restartTour}>
              Restart layout tour
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={showPilotBannerAgain}>
              Show pilot banner again
            </button>
            <Link to="/help" className="btn btn-secondary btn-sm">
              Open Help & training
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                clearAdoptionMetrics();
                setMetrics(getAdoptionSummary());
                showToast("Local adoption metrics cleared");
              }}
            >
              Clear local adoption metrics
            </button>
          </div>
          <div className="meta-grid" style={{ marginTop: 8 }}>
            <div className="meta-item">
              <label>Tour completed</label>
              <span>{metrics.tourCompleted ? "Yes" : "No"}</span>
            </div>
            <div className="meta-item">
              <label>Feedback easy / hard</label>
              <span>
                {metrics.feedbackEasy} / {metrics.feedbackHard}
              </span>
            </div>
            <div className="meta-item">
              <label>Help views</label>
              <span>{metrics.helpViews}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3 className="row" style={{ gap: 8, margin: 0 }}>
            <IconShield size={16} />
            Data handling & compliance
          </h3>
        </div>
        <div className="card-body">
          <ul className="help-list">
            <li>
              <strong>Reporting:</strong> Status, productivity hours, citations, and team
              contribution remain available under Analytics and list exports (CSV). See Analytics
              report-parity checklist.
            </li>
            <li>
              <strong>Audit:</strong> Status changes and user role updates record local audit
              history in the pilot UI; production systems must persist audit server-side.
            </li>
            <li>
              <strong>Privacy:</strong> Avoid unnecessary personal data in free-text fields.
              Attachments follow corporate retention when backend storage is connected.
            </li>
            <li>
              <strong>Access control:</strong> Role menus are UI-gated in this demo. Production
              requires server-enforced RBAC before general availability.
            </li>
          </ul>
          <p className="form-hint" style={{ marginBottom: 0 }}>
            Aligns modernization with administrator testing needs and regulatory expectations on
            reporting continuity and data handling.
          </p>
        </div>
      </div>

      {isDemoMode ? (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <h3>Demo: switch signed-in user</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Current user</label>
                <select
                  className="form-control"
                  value={currentUserId}
                  onChange={(e) => setCurrentUserId(e.target.value)}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
              <p className="form-hint">
                Signed in as {currentUser.name} · base role{" "}
                {users.find((u) => u.id === currentUserId)?.role}
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Demo: override role (preview RBAC menus)</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Effective role</label>
                <select
                  className="form-control"
                  value={demoRole || ""}
                  onChange={(e) => setDemoRole(e.target.value || null)}
                >
                  <option value="">Use user&apos;s real role</option>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <p className="form-hint">
                Effective role now: <strong>{currentUser.role}</strong>. Pilot training aid only —
                hidden when <code>VITE_DEMO_MODE=false</code>.
              </p>
            </div>
          </div>
        </>
      ) : (
        <div className="card">
          <div className="card-body">
            <p style={{ margin: 0 }}>
              Demo user/role switchers are disabled in this build. Identity and roles must come from
              enterprise SSO and server RBAC (study: system administrator security requirement).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
