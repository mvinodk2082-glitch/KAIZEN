import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import DataTable from "../components/DataTable";
import StatusBadge, { HighImpactBadge } from "../components/StatusBadge";
import KpiCard from "../components/KpiCard";
import { formatHours } from "../utils/productivity";
import { exportCsv } from "../utils/exportCsv";

const TABS = ["All", "Draft", "Pending Review", "Approved", "Completed"];

export default function MyKaizens() {
  const {
    userKaizens,
    innovation,
    setDrawerKaizenId,
    cloneKaizen,
    currentUser,
  } = useKaizenStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState("All");
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  const filtered = useMemo(() => {
    let list = [...userKaizens];
    if (tab === "Pending Review") {
      list = list.filter((k) =>
        ["Submitted", "Pending Review"].includes(k.status)
      );
    } else if (tab !== "All") {
      list = list.filter((k) => k.status === tab);
    }
    list.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [userKaizens, tab, sortKey, sortDir]);

  const mostCited = [...userKaizens].sort(
    (a, b) => (b.citationCount || 0) - (a.citationCount || 0)
  )[0];
  const highestProd = [...userKaizens].sort(
    (a, b) => (b.annualHoursSaved || 0) - (a.annualHoursSaved || 0)
  )[0];
  const drafts = userKaizens.filter((k) => k.status === "Draft");
  const myHours = userKaizens.reduce((s, k) => s + (k.annualHoursSaved || 0), 0);

  function onSort(key) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const columns = [
    { key: "id", label: "Kaizen ID" },
    {
      key: "title",
      label: "Title",
      render: (r) => (
        <span style={{ maxWidth: 240, display: "inline-block", overflow: "hidden", textOverflow: "ellipsis" }}>
          {r.title}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <StatusBadge status={r.status} />,
    },
    { key: "type", label: "Type" },
    {
      key: "highImpact",
      label: "High Impact",
      render: (r) => (r.highImpact ? <HighImpactBadge /> : "—"),
    },
    {
      key: "annualHoursSaved",
      label: "Productivity Saved",
      render: (r) => formatHours(r.annualHoursSaved),
    },
    { key: "citationCount", label: "Citations" },
    { key: "createdAt", label: "Created" },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (r) => (
        <span onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setDrawerKaizenId(r.id)}
          >
            View
          </button>
          {r.status === "Draft" && (
            <Link to={`/submit?edit=${r.id}`} className="btn btn-ghost btn-sm">
              Edit Draft
            </Link>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              const id = cloneKaizen(r.id);
              if (id) navigate(`/submit?edit=${id}`);
            }}
          >
            Clone
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              exportCsv(
                `${r.id}.csv`,
                [r],
                [
                  { key: "id", label: "ID" },
                  { key: "title", label: "Title" },
                  { key: "status", label: "Status" },
                  { key: "annualHoursSaved", label: "Hours" },
                ]
              )
            }
          >
            Export
          </button>
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Kaizens</h1>
          <div className="page-header-meta">
            {currentUser.name} · Innovation Index {innovation.score}
          </div>
        </div>
        <div className="page-header-actions">
          <Link to="/submit" className="btn btn-primary">
            Submit New Kaizen
          </Link>
        </div>
      </div>

      {drafts.length > 0 && tab !== "Draft" && (
        <div className="reminder-card" role="status">
          <div>
            <div className="reminder-title">Draft reminder</div>
            <p>
              You have {drafts.length} saved draft{drafts.length > 1 ? "s" : ""}.
              Complete and submit when ready.
            </p>
            <div style={{ marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setTab("Draft")}
              >
                View drafts
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <KpiCard label="My submissions" value={userKaizens.length} />
        <KpiCard label="Drafts" value={drafts.length} />
        <KpiCard label="Productivity contribution" value={formatHours(myHours)} />
        <KpiCard label="Innovation Index" value={innovation.score} />
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-body">
            <div className="card-title">Most cited Kaizen</div>
            {mostCited ? (
              <>
                <strong>{mostCited.id}</strong>
                <p style={{ margin: "4px 0" }}>{mostCited.title}</p>
                <span className="muted">{mostCited.citationCount} citations</span>
              </>
            ) : (
              <p className="muted">No Kaizens yet.</p>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <div className="card-title">Highest productivity Kaizen</div>
            {highestProd ? (
              <>
                <strong>{highestProd.id}</strong>
                <p style={{ margin: "4px 0" }}>{highestProd.title}</p>
                <span className="muted">
                  {formatHours(highestProd.annualHoursSaved)}/year
                </span>
              </>
            ) : (
              <p className="muted">No Kaizens yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="tabs">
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

      <DataTable
        columns={columns}
        rows={filtered}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
        onRowClick={(r) => setDrawerKaizenId(r.id)}
      />
    </div>
  );
}
