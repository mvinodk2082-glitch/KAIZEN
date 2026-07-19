import { useMemo, useState } from "react";
import { useKaizenStore } from "../store/KaizenStore";
import { ROLES } from "../data/mockUsers";
import { computeInnovationScore } from "../utils/innovationScore";
import { formatHours } from "../utils/productivity";
import DataTable from "../components/DataTable";
import { IconClose } from "../components/Icons";

const emptyForm = {
  id: "",
  name: "",
  email: "",
  teamId: "",
  role: "Employee",
  title: "",
  active: true,
};

export default function Users() {
  const { users, teams, kaizens, upsertUser, isAdmin } = useKaizenStore();
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [audit, setAudit] = useState([
    {
      at: "2026-05-01",
      action: "Role assigned: Team Focal",
      target: "Priya Sharma",
      by: "Admin User",
    },
    {
      at: "2026-04-12",
      action: "User deactivated",
      target: "Sofia Nguyen",
      by: "Admin User",
    },
  ]);

  const rows = useMemo(() => {
    return users.map((u) => {
      const uk = kaizens.filter((k) => k.ownerId === u.id);
      const inv = computeInnovationScore(uk, kaizens);
      const hours = uk.reduce((s, k) => s + (k.annualHoursSaved || 0), 0);
      return {
        ...u,
        teamName: teams.find((t) => t.id === u.teamId)?.name || "—",
        kaizenCount: uk.length,
        innovationScore: inv.score,
        hours,
      };
    });
  }, [users, teams, kaizens]);

  const selected = rows.find((r) => r.id === selectedId);

  if (!isAdmin) {
    return (
      <div className="empty-state">
        <p>User Management is available to Administrators only.</p>
        <p className="muted">Switch demo role in Settings to Administrator.</p>
      </div>
    );
  }

  function openCreate() {
    setForm({ ...emptyForm, teamId: teams[0]?.id || "" });
    setShowForm(true);
  }

  function openEdit(u) {
    setForm({
      id: u.id,
      name: u.name,
      email: u.email,
      teamId: u.teamId,
      role: u.role,
      title: u.title || "",
      active: u.active,
    });
    setShowForm(true);
  }

  function save() {
    if (!form.name || !form.email) {
      alert("Name and email are required.");
      return;
    }
    const isNew = !form.id;
    upsertUser(form);
    setAudit((prev) => [
      {
        at: new Date().toISOString().slice(0, 10),
        action: isNew
          ? `User created · ${form.role}`
          : `User updated · ${form.role} · ${form.active ? "Active" : "Inactive"}`,
        target: form.name,
        by: "Admin User",
      },
      ...prev,
    ]);
    setShowForm(false);
    setForm(emptyForm);
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "teamName", label: "Team" },
    { key: "role", label: "Role" },
    {
      key: "active",
      label: "Status",
      render: (r) => (
        <span className={`badge ${r.active ? "badge-approved" : "badge-rejected"}`}>
          {r.active ? "Active" : "Inactive"}
        </span>
      ),
    },
    { key: "kaizenCount", label: "Kaizens" },
    { key: "innovationScore", label: "Innovation Index" },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (r) => (
        <span onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => openEdit(r)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              upsertUser({ ...r, active: !r.active });
              setAudit((prev) => [
                {
                  at: new Date().toISOString().slice(0, 10),
                  action: r.active ? "User deactivated" : "User activated",
                  target: r.name,
                  by: "Admin User",
                },
                ...prev,
              ]);
            }}
          >
            {r.active ? "Deactivate" : "Activate"}
          </button>
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <div className="page-header-meta">
            Roles, teams, activation, contribution summary, and audit trail
          </div>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Add user
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        onRowClick={(r) => setSelectedId(r.id)}
        selectedIds={selectedId ? [selectedId] : []}
      />

      {selected && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-header">
            <h3>Contribution summary — {selected.name}</h3>
          </div>
          <div className="card-body">
            <div className="meta-grid">
              <div className="meta-item">
                <label>Role</label>
                <span>{selected.role}</span>
              </div>
              <div className="meta-item">
                <label>Team</label>
                <span>{selected.teamName}</span>
              </div>
              <div className="meta-item">
                <label>Kaizens</label>
                <span>{selected.kaizenCount}</span>
              </div>
              <div className="meta-item">
                <label>Innovation Index</label>
                <span>{selected.innovationScore}</span>
              </div>
              <div className="meta-item">
                <label>Productivity</label>
                <span>{formatHours(selected.hours)}/year</span>
              </div>
              <div className="meta-item">
                <label>Title</label>
                <span>{selected.title || "—"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header">
          <h3>Audit history</h3>
        </div>
        <div className="card-body">
          <ul className="list-rank">
            {audit.map((a, i) => (
              <li key={i}>
                <span>
                  {a.at} — {a.action} ({a.target})
                </span>
                <span className="muted">{a.by}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16 }}>
                {form.id ? "Edit user" : "Add user"}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <IconClose size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  className="form-control"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Team</label>
                <select
                  className="form-control"
                  value={form.teamId}
                  onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="form-control"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <label className="row" style={{ gap: 8 }}>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Active
              </label>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={save}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
