import { useKaizenStore } from "../store/KaizenStore";
import { ROLES } from "../data/mockUsers";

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

  return (
    <div style={{ maxWidth: 640 }}>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <div className="page-header-meta">
            Profile preferences and demo controls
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
            Signed in as {currentUser.name} · base role {users.find((u) => u.id === currentUserId)?.role}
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
            Effective role now: <strong>{currentUser.role}</strong>. Affects
            navigation (Analytics, User Management) and approve actions.
          </p>
        </div>
      </div>
    </div>
  );
}
