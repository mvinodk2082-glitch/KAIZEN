import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import StatusBadge, { HighImpactBadge } from "../components/StatusBadge";
import { formatHours } from "../utils/productivity";

export default function KaizenDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getKaizen,
    getUser,
    getTeam,
    incrementView,
    canReview,
    updateStatus,
    addComment,
    cloneKaizen,
    currentUser,
  } = useKaizenStore();
  const [comment, setComment] = useState("");
  const kaizen = getKaizen(id);

  useEffect(() => {
    if (id) incrementView(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!kaizen) {
    return (
      <div className="empty-state">
        <p>Kaizen not found.</p>
        <Link to="/all-kaizens">Back to All Kaizens</Link>
      </div>
    );
  }

  const owner = getUser(kaizen.ownerId);
  const team = getTeam(kaizen.teamId);
  const reviewer = getUser(kaizen.reviewerId);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="muted" style={{ fontSize: 13 }}>{kaizen.id}</div>
          <h1>{kaizen.title}</h1>
          <div className="row" style={{ marginTop: 8, flexWrap: "wrap" }}>
            <StatusBadge status={kaizen.status} />
            {kaizen.highImpact && <HighImpactBadge />}
            <span className="badge">{team?.name}</span>
            <span className="badge">{kaizen.type}</span>
          </div>
        </div>
        <div className="page-header-actions">
          {kaizen.ownerId === currentUser.id && kaizen.status === "Draft" && (
            <Link to={`/submit?edit=${kaizen.id}`} className="btn btn-secondary">
              Edit draft
            </Link>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              const nid = cloneKaizen(kaizen.id);
              if (nid) navigate(`/submit?edit=${nid}`);
            }}
          >
            Clone
          </button>
          <Link to={`/submit?cite=${kaizen.id}`} className="btn btn-secondary">
            Cite in new Kaizen
          </Link>
          {canReview && ["Submitted", "Pending Review"].includes(kaizen.status) && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => updateStatus(kaizen.id, "Rejected")}
              >
                Reject
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => updateStatus(kaizen.id, "Approved")}
              >
                Approve
              </button>
            </>
          )}
          {canReview && kaizen.status === "Approved" && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => updateStatus(kaizen.id, "Completed")}
            >
              Mark completed
            </button>
          )}
        </div>
      </div>

      <div className="meta-grid card" style={{ padding: 16, marginBottom: 16 }}>
        <div className="meta-item">
          <label>Owner</label>
          <span>{owner?.name}</span>
        </div>
        <div className="meta-item">
          <label>Team</label>
          <span>{team?.name}</span>
        </div>
        <div className="meta-item">
          <label>Submitted</label>
          <span>{kaizen.createdAt}</span>
        </div>
        <div className="meta-item">
          <label>Modified</label>
          <span>{kaizen.modifiedAt}</span>
        </div>
        <div className="meta-item">
          <label>Reviewer</label>
          <span>{reviewer?.name || "—"}</span>
        </div>
        <div className="meta-item">
          <label>HOS element</label>
          <span>{kaizen.hosElement}</span>
        </div>
        <div className="meta-item">
          <label>Citations</label>
          <span>{kaizen.citationCount}</span>
        </div>
        <div className="meta-item">
          <label>Adoption</label>
          <span>{kaizen.adoptionCount} teams</span>
        </div>
        <div className="meta-item">
          <label>Views</label>
          <span>{kaizen.viewCount}</span>
        </div>
        <div className="meta-item">
          <label>Productivity</label>
          <span>{formatHours(kaizen.annualHoursSaved)}/year</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="stack">
          <div className="card">
            <div className="card-body">
              <div className="detail-section">
                <h3>Summary</h3>
                <p>{kaizen.summary || "—"}</p>
              </div>
              <div className="detail-section">
                <h3>Problem statement</h3>
                <p>{kaizen.problem || "—"}</p>
              </div>
              <div className="detail-section">
                <h3>Implemented improvement</h3>
                <p>{kaizen.improvement || "—"}</p>
              </div>
              <div className="detail-section">
                <h3>Benefits</h3>
                <p>{kaizen.benefits || "—"}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Productivity calculation</h3>
            </div>
            <div className="card-body">
              <div className="productivity-preview" style={{ marginBottom: 12 }}>
                This Kaizen saved an estimated{" "}
                <strong>{formatHours(kaizen.annualHoursSaved)}/year</strong>.
              </div>
              <div className="meta-grid">
                <div className="meta-item">
                  <label>Minutes / activity</label>
                  <span>{kaizen.productivity?.minutesSaved ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Frequency / year</label>
                  <span>{kaizen.productivity?.frequencyPerYear ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Users benefited</label>
                  <span>{kaizen.productivity?.usersBenefited ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Teams benefited</label>
                  <span>{kaizen.productivity?.teamsBenefited ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Steps eliminated</label>
                  <span>{kaizen.productivity?.stepsEliminated ?? "—"}</span>
                </div>
                <div className="meta-item">
                  <label>Cost estimate</label>
                  <span>
                    {kaizen.productivity?.costSaving != null
                      ? `$${Number(kaizen.productivity.costSaving).toLocaleString()}`
                      : "—"}
                  </span>
                </div>
              </div>
              <p className="detail-text">
                Quality: {kaizen.productivity?.quality || "—"}
              </p>
              <p className="detail-text">
                Safety / compliance: {kaizen.productivity?.safety || "—"}
              </p>
              <p className="form-hint">
                Formula: minutes × frequency × users ÷ 60
              </p>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-header">
              <h3>Citations / referenced Kaizens</h3>
            </div>
            <div className="card-body">
              <p>
                Cited by others: <strong>{kaizen.citationCount}</strong> times
              </p>
              {(kaizen.citations || []).length === 0 ? (
                <p className="muted">This Kaizen does not reference others.</p>
              ) : (
                <ul className="list-rank">
                  {kaizen.citations.map((cid) => {
                    const ref = getKaizen(cid);
                    return (
                      <li key={cid}>
                        <Link to={`/kaizens/${cid}`}>
                          {cid} {ref ? `— ${ref.title}` : ""}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Attachments</h3>
            </div>
            <div className="card-body">
              {(kaizen.attachments || []).length === 0 ? (
                <p className="muted">No attachments.</p>
              ) : (
                <ul className="list-rank">
                  {kaizen.attachments.map((a, i) => (
                    <li key={i}>
                      <span>{a.name}</span>
                      <span className="muted">{a.size}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Comments</h3>
            </div>
            <div className="card-body">
              {(kaizen.comments || []).map((c) => (
                <div key={c.id} style={{ marginBottom: 12 }}>
                  <strong>{getUser(c.userId)?.name}</strong>
                  <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>
                    {c.createdAt}
                  </span>
                  <p style={{ marginTop: 4 }}>{c.text}</p>
                </div>
              ))}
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
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Audit history</h3>
            </div>
            <div className="card-body">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
