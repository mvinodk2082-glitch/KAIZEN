import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconShield, IconInfo, IconUsers, IconChart, IconList } from "../components/Icons";
import { getAdoptionSummary, trackEvent } from "../utils/adoptionMetrics";

function restartTour() {
  try {
    localStorage.removeItem("kaizen-onboarding-done");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("kaizen-restart-tour"));
}

export default function Help() {
  const [metrics, setMetrics] = useState(() => getAdoptionSummary());

  useEffect(() => {
    trackEvent("help_view");
    setMetrics(getAdoptionSummary());
  }, []);

  return (
    <div className="help-page">
      <div className="page-header no-print">
        <div>
          <h1>Help & training</h1>
          <div className="page-header-meta">
            Adoption support for end-users, IT, and administrators — Kaizen Portal 2.0 pilot
          </div>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            Print training pack
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={restartTour}>
            Restart layout tour
          </button>
        </div>
      </div>

      <div className="card no-print" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3>Pilot adoption signals (this browser)</h3>
        </div>
        <div className="card-body">
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Layout tour completed</div>
              <div className="kpi-value">{metrics.tourCompleted ? "Yes" : "No"}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Tour starts</div>
              <div className="kpi-value">{metrics.tourStarts}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Help views</div>
              <div className="kpi-value">{metrics.helpViews}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Page feedback (easy / hard)</div>
              <div className="kpi-value">
                {metrics.feedbackEasy} / {metrics.feedbackHard}
              </div>
            </div>
          </div>
          <p className="form-hint" style={{ marginBottom: 0, marginTop: 12 }}>
            Local pilot telemetry only — validates study themes (navigation ease, training use).
            Production should aggregate server-side.
          </p>
        </div>
      </div>

      <div className="reminder-card" style={{ marginBottom: 16 }}>
        <div>
          <div className="reminder-title">Phased rollout guidance</div>
          <p>
            Modernization is delivered as a pilot with familiar workflows preserved.
            Use this page for navigation tips, IT handoff notes, and compliance reminders.
            Existing Kaizen IDs, exports, and status values are unchanged.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="row" style={{ gap: 8, margin: 0 }}>
              <IconUsers size={16} /> End-user quick start
            </h3>
          </div>
          <div className="card-body">
            <ol className="help-list">
              <li>
                <strong>Dashboard</strong> — your Innovation Index, productivity hours, KPIs, and reminders.
              </li>
              <li>
                <strong>My Kaizens</strong> — drafts, pending, and approved items you own.
              </li>
              <li>
                <strong>Submit Kaizen</strong> — capture problem, improvement, productivity, and citations.
              </li>
              <li>
                <strong>All Kaizens</strong> — filter/sort; click a row for the side panel, or open full detail.
              </li>
              <li>
                <strong>Search</strong> — top bar search finds by ID or title.
              </li>
            </ol>
            <div className="row" style={{ flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              <Link to="/" className="btn btn-secondary btn-sm">
                Go to Dashboard
              </Link>
              <Link to="/submit" className="btn btn-secondary btn-sm">
                Submit a Kaizen
              </Link>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="row" style={{ gap: 8, margin: 0 }}>
              <IconList size={16} /> Navigation map (old → new)
            </h3>
          </div>
          <div className="card-body">
            <table className="data-table help-map-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Where in 2.0</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Home / summary</td>
                  <td>Dashboard (left nav)</td>
                </tr>
                <tr>
                  <td>My submissions</td>
                  <td>My Kaizens</td>
                </tr>
                <tr>
                  <td>Browse / review all</td>
                  <td>All Kaizens + side panel</td>
                </tr>
                <tr>
                  <td>Create</td>
                  <td>Submit Kaizen or top-bar action</td>
                </tr>
                <tr>
                  <td>Reports</td>
                  <td>Analytics (export CSV preserved)</td>
                </tr>
                <tr>
                  <td>People & roles</td>
                  <td>User Management (Administrators)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="row" style={{ gap: 8, margin: 0 }}>
              <IconInfo size={16} /> IT support playbook
            </h3>
          </div>
          <div className="card-body">
            <ul className="help-list">
              <li>
                <strong>Compatibility:</strong> UI is a modern SPA shell over the same Kaizen domain
                concepts (ID, status, team, productivity). No change to Kaizen ID format.
              </li>
              <li>
                <strong>Phased approach:</strong> Pilot banner + onboarding tour reduce ticket volume.
                Encourage users to complete the 5-step layout tour once.
              </li>
              <li>
                <strong>Training:</strong> Share this Help page and restart the tour from Settings or
                the pilot banner. Role demos are under Settings for focals/admins.
              </li>
              <li>
                <strong>Common tickets:</strong> “Where is report?” → Analytics. “Where is approve?”
                → open drawer or detail as Reviewer/Focal. “Lost my draft?” → My Kaizens → Draft tab.
              </li>
              <li>
                <strong>Local demo data:</strong> This build stores drafts/preferences in browser
                localStorage for the pilot UI; production will use the enterprise backend.
              </li>
            </ul>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="row" style={{ gap: 8, margin: 0 }}>
              <IconShield size={16} /> Admin & regulatory notes
            </h3>
          </div>
          <div className="card-body">
            <ul className="help-list">
              <li>
                <strong>Reporting continuity:</strong> Status, productivity hours, citations, and team
                breakdowns remain available; Analytics supports CSV export for existing report packs.
              </li>
              <li>
                <strong>Data handling:</strong> Approval actions write audit history on the Kaizen.
                User role changes record audit entries in User Management.
              </li>
              <li>
                <strong>Security testing:</strong> Use Settings role override only in pilot; production
                must enforce server-side RBAC. Deactivate users instead of deleting for traceability.
              </li>
              <li>
                <strong>Privacy:</strong> Limit PII in free-text fields; attachments follow existing
                corporate retention policy when backend storage is connected.
              </li>
            </ul>
            <Link to="/settings" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }}>
              Open Settings & compliance
            </Link>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="row" style={{ gap: 8, margin: 0 }}>
            <IconChart size={16} /> Adoption risks addressed in this pilot UI
          </h3>
        </div>
        <div className="card-body">
          <ul className="list-rank">
            <li>
              <span>End-user navigation confusion</span>
              <span className="muted">Onboarding tour + nav map</span>
            </li>
            <li>
              <span>IT training & compatibility questions</span>
              <span className="muted">IT playbook on this page</span>
            </li>
            <li>
              <span>Phased rollout / support load</span>
              <span className="muted">Pilot banner + Help entry point</span>
            </li>
            <li>
              <span>Reporting & audit continuity</span>
              <span className="muted">CSV export + audit panels</span>
            </li>
            <li>
              <span>Security & role governance</span>
              <span className="muted">Admin notes + user audit trail</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
