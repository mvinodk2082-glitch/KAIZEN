import { useState } from "react";
import { Link } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import StatusBadge, { HighImpactBadge } from "./StatusBadge";
import { formatHours } from "../utils/productivity";
import { IconClose } from "./Icons";

const TABS = ["Overview", "Productivity", "Citations", "Comments", "Audit"];

export default function KaizenDrawer() {
  const {
    drawerKaizenId,
    setDrawerKaizenId,
    getKaizen,
    getUser,
    getTeam,
    canReview,
    updateStatus,
    addComment,
    currentUser,
  } = useKaizenStore();
  const [tab, setTab] = useState("Overview");
  const [comment, setComment] = useState("");

  const kaizen = drawerKaizenId ? getKaizen(drawerKaizenId) : null;
  if (!kaizen) return null;

  const owner = getUser(kaizen.ownerId);
  const team = getTeam(kaizen.teamId);

  function close() {
    setDrawerKaizenId(null);
    setTab("Overview");
    setComment("");
  }

  return (
    <>
      <div className="drawer-overlay" onClick={close} />
      <aside className="drawer" role="dialog" aria-label="Kaizen quick view">
        <div className="drawer-header">
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
              {kaizen.id}
            </div>
            <h2 style={{ margin: 0, fontSize: 16 }}>{kaizen.title}</h2>
            <div className="row" style={{ marginTop: 8, flexWrap: "wrap" }}>
              <StatusBadge status={kaizen.status} />
              {kaizen.highImpact && <HighImpactBadge />}
              <span className="badge">{team?.name}</span>
            </div>
          </div>
          <button type="button" className="btn-icon" onClick={close} aria-label="Close">
            <IconClose size={16} />
          </button>
        </div>

        <div className="tabs" style={{ padding: "0 16px", marginBottom: 0 }}>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`tab${tab === t ? " active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="drawer-body">
          {tab === "Overview" && (
            <>
              <div className="meta-grid">
                <div className="meta-item">
                  <label>Owner</label>
                  <span>{owner?.name}</span>
                </div>
                <div className="meta-item">
                  <label>Type</label>
                  <span>{kaizen.type}</span>
                </div>
                <div className="meta-item">
                  <label>HOS</label>
                  <span>{kaizen.hosElement}</span>
                </div>
                <div className="meta-item">
                  <label>Created</label>
                  <span>{kaizen.createdAt}</span>
                </div>
              </div>
              <div className="detail-section">
                <h3>Summary</h3>
                <p>{kaizen.summary || "—"}</p>
              </div>
              <div className="detail-section">
                <h3>Problem</h3>
                <p>{kaizen.problem || "—"}</p>
              </div>
              <div className="detail-section">
                <h3>Improvement</h3>
                <p>{kaizen.improvement || "—"}</p>
              </div>
            </>
          )}

          {tab === "Productivity" && (
            <>
              <div className="productivity-preview" style={{ marginBottom: 16 }}>
                Estimated impact:{" "}
                <strong>{formatHours(kaizen.annualHoursSaved)}/year</strong>
              </div>
              <div className="meta-grid">
                <div className="meta-item">
                  <label>Minutes saved</label>
                  <span>{kaizen.productivity?.minutesSaved ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Frequency / year</label>
                  <span>{kaizen.productivity?.frequencyPerYear ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Users</label>
                  <span>{kaizen.productivity?.usersBenefited ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Teams</label>
                  <span>{kaizen.productivity?.teamsBenefited ?? "—"}</span>
                </div>
              </div>
              <p className="detail-text">
                Quality: {kaizen.productivity?.quality || "—"}
              </p>
              <p className="detail-text">
                Safety: {kaizen.productivity?.safety || "—"}
              </p>
            </>
          )}

          {tab === "Citations" && (
            <>
              <p>
                Citation count: <strong>{kaizen.citationCount}</strong> · Adoption:{" "}
                <strong>{kaizen.adoptionCount}</strong> teams · Views:{" "}
                <strong>{kaizen.viewCount}</strong>
              </p>
              <h3 style={{ fontSize: 13 }}>Referenced Kaizens</h3>
              {(kaizen.citations || []).length === 0 && (
                <p className="muted">No references.</p>
              )}
              <ul className="list-rank">
                {(kaizen.citations || []).map((id) => (
                  <li key={id}>
                    <Link to={`/kaizens/${id}`} onClick={close}>
                      {id}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          {tab === "Comments" && (
            <>
              {(kaizen.comments || []).length === 0 && (
                <p className="muted">No comments yet.</p>
              )}
              {(kaizen.comments || []).map((c) => (
                <div key={c.id} style={{ marginBottom: 12 }}>
                  <strong style={{ fontSize: 13 }}>
                    {getUser(c.userId)?.name || "User"}
                  </strong>
                  <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>
                    {c.createdAt}
                  </span>
                  <p style={{ marginTop: 4 }}>{c.text}</p>
                </div>
              ))}
              <div className="form-group" style={{ marginTop: 12 }}>
                <textarea
                  className="form-control"
                  placeholder="Add a comment…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    addComment(kaizen.id, comment);
                    setComment("");
                  }}
                >
                  Post comment
                </button>
              </div>
            </>
          )}

          {tab === "Audit" && (
            <ul className="list-rank">
              {(kaizen.audit || []).length === 0 && (
                <li className="muted">No audit entries.</li>
              )}
              {(kaizen.audit || []).map((a, i) => (
                <li key={i}>
                  <span>
                    {a.at} — {a.action}
                  </span>
                  <span className="muted">{getUser(a.by)?.name || a.by}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="drawer-footer">
          {canReview &&
            ["Submitted", "Pending Review"].includes(kaizen.status) && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => updateStatus(kaizen.id, "Rejected")}
                >
                  Reject
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => updateStatus(kaizen.id, "Approved")}
                >
                  Approve
                </button>
              </>
            )}
          {kaizen.ownerId === currentUser.id && kaizen.status === "Draft" && (
            <Link
              to={`/submit?edit=${kaizen.id}`}
              className="btn btn-secondary btn-sm"
              onClick={close}
            >
              Edit draft
            </Link>
          )}
          <Link
            to={`/kaizens/${kaizen.id}`}
            className="btn btn-primary btn-sm"
            onClick={close}
          >
            Open full page
          </Link>
        </div>
      </aside>
    </>
  );
}
