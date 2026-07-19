import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import DataTable from "../components/DataTable";
import StatusBadge, { HighImpactBadge } from "../components/StatusBadge";
import { STATUSES, KAIZEN_TYPES, HOS_ELEMENTS } from "../data/mockKaizens";
import { formatHours } from "../utils/productivity";
import { exportCsv } from "../utils/exportCsv";

const PAGE_SIZE = 8;
const FILTER_VIEWS_KEY = "kaizen-filter-views";

const ALL_COLUMNS = [
  { key: "id", label: "Kaizen ID", default: true },
  { key: "title", label: "Title", default: true },
  { key: "owner", label: "Owner", default: true },
  { key: "team", label: "Team", default: true },
  { key: "status", label: "Status", default: true },
  { key: "type", label: "Type", default: true },
  { key: "highImpact", label: "High Impact", default: true },
  { key: "hosElement", label: "HOS Element", default: false },
  { key: "citationCount", label: "Citations", default: true },
  { key: "annualHoursSaved", label: "Productivity Impact", default: true },
  { key: "createdAt", label: "Created", default: true },
  { key: "modifiedAt", label: "Modified", default: false },
];

export default function AllKaizens() {
  const {
    kaizens,
    teams,
    users,
    getUser,
    getTeam,
    setDrawerKaizenId,
    canReview,
    updateStatus,
  } = useKaizenStore();
  const [params] = useSearchParams();

  const [filters, setFilters] = useState({
    q: params.get("q") || "",
    owner: "",
    team: "",
    status: "",
    type: "",
    hos: "",
    highImpact: "",
    dateFrom: "",
    dateTo: "",
    citeMin: "",
    citeMax: "",
    hoursMin: "",
    hoursMax: "",
  });
  const [sortKey, setSortKey] = useState("modifiedAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [visibleCols, setVisibleCols] = useState(
    () => new Set(ALL_COLUMNS.filter((c) => c.default).map((c) => c.key))
  );
  const [showColMenu, setShowColMenu] = useState(false);
  const [savedViews, setSavedViews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FILTER_VIEWS_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const q = params.get("q");
    if (q) setFilters((f) => ({ ...f, q }));
  }, [params]);

  function setFilter(key, value) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  const filtered = useMemo(() => {
    let list = kaizens.map((k) => ({
      ...k,
      owner: getUser(k.ownerId)?.name || "",
      team: getTeam(k.teamId)?.name || "",
    }));

    const q = filters.q.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (k) =>
          k.id.toLowerCase().includes(q) ||
          k.title.toLowerCase().includes(q)
      );
    }
    if (filters.owner) list = list.filter((k) => k.ownerId === filters.owner);
    if (filters.team) list = list.filter((k) => k.teamId === filters.team);
    if (filters.status) list = list.filter((k) => k.status === filters.status);
    if (filters.type) list = list.filter((k) => k.type === filters.type);
    if (filters.hos) list = list.filter((k) => k.hosElement === filters.hos);
    if (filters.highImpact === "yes") list = list.filter((k) => k.highImpact);
    if (filters.highImpact === "no") list = list.filter((k) => !k.highImpact);
    if (filters.dateFrom) list = list.filter((k) => k.createdAt >= filters.dateFrom);
    if (filters.dateTo) list = list.filter((k) => k.createdAt <= filters.dateTo);
    if (filters.citeMin !== "")
      list = list.filter((k) => (k.citationCount || 0) >= Number(filters.citeMin));
    if (filters.citeMax !== "")
      list = list.filter((k) => (k.citationCount || 0) <= Number(filters.citeMax));
    if (filters.hoursMin !== "")
      list = list.filter((k) => (k.annualHoursSaved || 0) >= Number(filters.hoursMin));
    if (filters.hoursMax !== "")
      list = list.filter((k) => (k.annualHoursSaved || 0) <= Number(filters.hoursMax));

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
  }, [kaizens, filters, sortKey, sortDir, getUser, getTeam]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function onSort(key) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function toggleSelect(ids, on) {
    setSelected((prev) => {
      if (on) return Array.from(new Set([...prev, ...ids]));
      return prev.filter((id) => !ids.includes(id));
    });
  }

  function saveView() {
    const name = window.prompt("Name this filter view");
    if (!name) return;
    const next = [...savedViews, { name, filters }];
    setSavedViews(next);
    localStorage.setItem(FILTER_VIEWS_KEY, JSON.stringify(next));
  }

  function loadView(view) {
    setFilters(view.filters);
    setPage(1);
  }

  const columnDefs = ALL_COLUMNS.filter((c) => visibleCols.has(c.key)).map((c) => {
    if (c.key === "status")
      return { ...c, render: (r) => <StatusBadge status={r.status} /> };
    if (c.key === "highImpact")
      return { ...c, render: (r) => (r.highImpact ? <HighImpactBadge /> : "—") };
    if (c.key === "annualHoursSaved")
      return { ...c, render: (r) => formatHours(r.annualHoursSaved) };
    if (c.key === "title")
      return {
        ...c,
        render: (r) => (
          <span style={{ maxWidth: 220, display: "inline-block", overflow: "hidden", textOverflow: "ellipsis" }}>
            {r.title}
          </span>
        ),
      };
    return c;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>All Kaizens</h1>
          <div className="page-header-meta">
            {filtered.length} matching records · enterprise data grid
          </div>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={saveView}>
            Save filter view
          </button>
          <div style={{ position: "relative" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowColMenu((v) => !v)}
            >
              Columns
            </button>
            {showColMenu && (
              <div className="dropdown-menu" style={{ right: 0, minWidth: 180 }}>
                {ALL_COLUMNS.map((c) => (
                  <label key={c.key} className="dropdown-item" style={{ display: "flex", gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={visibleCols.has(c.key)}
                      onChange={(e) => {
                        setVisibleCols((prev) => {
                          const n = new Set(prev);
                          if (e.target.checked) n.add(c.key);
                          else n.delete(c.key);
                          return n;
                        });
                      }}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!selected.length}
            onClick={() =>
              exportCsv(
                "kaizens-export.csv",
                filtered.filter((k) => selected.includes(k.id)),
                [
                  { key: "id", label: "ID" },
                  { key: "title", label: "Title" },
                  { key: "owner", label: "Owner" },
                  { key: "team", label: "Team" },
                  { key: "status", label: "Status" },
                  { key: "citationCount", label: "Citations" },
                  { key: "annualHoursSaved", label: "Hours" },
                ]
              )
            }
          >
            Export selected
          </button>
          {canReview && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!selected.length}
              onClick={() => {
                selected.forEach((id) => {
                  const k = kaizens.find((x) => x.id === id);
                  if (k && ["Submitted", "Pending Review"].includes(k.status)) {
                    updateStatus(id, "Approved");
                  }
                });
                setSelected([]);
              }}
            >
              Bulk approve
            </button>
          )}
        </div>
      </div>

      {savedViews.length > 0 && (
        <div className="row" style={{ marginBottom: 12, flexWrap: "wrap" }}>
          <span className="muted" style={{ fontSize: 12 }}>
            Saved views:
          </span>
          {savedViews.map((v, i) => (
            <button
              key={i}
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => loadView(v)}
            >
              {v.name}
            </button>
          ))}
        </div>
      )}

      <div className="filter-bar card" style={{ padding: 12 }}>
        <div className="form-group">
          <label className="form-label">Search ID / title</label>
          <input
            className="form-control"
            value={filters.q}
            onChange={(e) => setFilter("q", e.target.value)}
            placeholder="CS2026…"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Owner</label>
          <select
            className="form-control"
            value={filters.owner}
            onChange={(e) => setFilter("owner", e.target.value)}
          >
            <option value="">All</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Team</label>
          <select
            className="form-control"
            value={filters.team}
            onChange={(e) => setFilter("team", e.target.value)}
          >
            <option value="">All</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select
            className="form-control"
            value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}
          >
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Type</label>
          <select
            className="form-control"
            value={filters.type}
            onChange={(e) => setFilter("type", e.target.value)}
          >
            <option value="">All</option>
            {KAIZEN_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">HOS</label>
          <select
            className="form-control"
            value={filters.hos}
            onChange={(e) => setFilter("hos", e.target.value)}
          >
            <option value="">All</option>
            {HOS_ELEMENTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">High impact</label>
          <select
            className="form-control"
            value={filters.highImpact}
            onChange={(e) => setFilter("highImpact", e.target.value)}
          >
            <option value="">All</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">From</label>
          <input
            type="date"
            className="form-control"
            value={filters.dateFrom}
            onChange={(e) => setFilter("dateFrom", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">To</label>
          <input
            type="date"
            className="form-control"
            value={filters.dateTo}
            onChange={(e) => setFilter("dateTo", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Citations min</label>
          <input
            type="number"
            className="form-control"
            value={filters.citeMin}
            onChange={(e) => setFilter("citeMin", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Citations max</label>
          <input
            type="number"
            className="form-control"
            value={filters.citeMax}
            onChange={(e) => setFilter("citeMax", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Hours min</label>
          <input
            type="number"
            className="form-control"
            value={filters.hoursMin}
            onChange={(e) => setFilter("hoursMin", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Hours max</label>
          <input
            type="number"
            className="form-control"
            value={filters.hoursMax}
            onChange={(e) => setFilter("hoursMax", e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setFilters({
              q: "",
              owner: "",
              team: "",
              status: "",
              type: "",
              hos: "",
              highImpact: "",
              dateFrom: "",
              dateTo: "",
              citeMin: "",
              citeMax: "",
              hoursMin: "",
              hoursMax: "",
            });
            setPage(1);
          }}
        >
          Clear
        </button>
      </div>

      <DataTable
        columns={columnDefs}
        rows={pageRows}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
        onRowClick={(r) => setDrawerKaizenId(r.id)}
        selectedIds={selected}
        onToggleSelect={toggleSelect}
      />

      <div className="pagination">
        <span>
          Page {page} of {totalPages} · {filtered.length} rows
        </span>
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
