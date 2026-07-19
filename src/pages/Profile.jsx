import { useKaizenStore } from "../store/KaizenStore";
import { formatHours } from "../utils/productivity";
import KpiCard from "../components/KpiCard";

export default function Profile() {
  const {
    currentUser,
    getTeam,
    innovation,
    userKaizens,
  } = useKaizenStore();
  const team = getTeam(currentUser.teamId);
  const hours = userKaizens.reduce((s, k) => s + (k.annualHoursSaved || 0), 0);
  const cites = userKaizens.reduce((s, k) => s + (k.citationCount || 0), 0);

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <div className="page-header-meta">Contribution and Innovation Index</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body">
          <div className="row" style={{ gap: 16, marginBottom: 16 }}>
            <div className="avatar" style={{ width: 48, height: 48, fontSize: 16 }}>
              {currentUser.name
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <h2 style={{ margin: 0 }}>{currentUser.name}</h2>
              <div className="muted">
                {currentUser.title} · {currentUser.email}
              </div>
              <div className="muted">
                {team?.name} · {currentUser.role}
              </div>
            </div>
          </div>
          <div className="kpi-grid">
            <KpiCard label="Innovation Index" value={innovation.score} hero />
            <KpiCard label="Productivity contribution" value={formatHours(hours)} />
            <KpiCard label="Kaizens" value={userKaizens.length} />
            <KpiCard label="Citations received" value={cites} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Innovation Index breakdown</h3>
        </div>
        <div className="card-body">
          <p className="muted" style={{ marginBottom: 16 }}>
            25% approved Kaizens · 25% productivity impact · 25% citation count ·
            25% team adoption (normalized vs peers)
          </p>
          <div className="stack">
            {[
              {
                label: "Approved Kaizens",
                value: innovation.components.approved,
                norm: innovation.components.approvedNorm,
              },
              {
                label: "Productivity impact (hours/yr)",
                value: innovation.components.productivity,
                norm: innovation.components.productivityNorm,
              },
              {
                label: "Citation count",
                value: innovation.components.citations,
                norm: innovation.components.citationsNorm,
              },
              {
                label: "Team adoption",
                value: innovation.components.adoption,
                norm: innovation.components.adoptionNorm,
              },
            ].map((row) => (
              <div key={row.label}>
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 13 }}>{row.label}</span>
                  <span className="muted" style={{ fontSize: 12 }}>
                    {row.value} · {row.norm}% of max
                  </span>
                </div>
                <div
                  style={{
                    height: 8,
                    background: "var(--color-bg)",
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${row.norm}%`,
                      height: "100%",
                      background: "var(--color-primary)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
