import { useMemo, useState } from "react";
import { useKaizenStore } from "../store/KaizenStore";
import { formatHours } from "../utils/productivity";
import { computeInnovationScore } from "../utils/innovationScore";
import StatusBadge from "../components/StatusBadge";

export default function Teams() {
  const { teamStats, kaizens, users, setDrawerKaizenId } = useKaizenStore();
  const [selected, setSelected] = useState(null);

  const detail = useMemo(() => {
    if (!selected) return null;
    const team = teamStats.find((t) => t.id === selected);
    const tK = kaizens.filter((k) => k.teamId === selected);
    const members = users.filter((u) => u.teamId === selected);
    const memberScores = members.map((m) => {
      const mk = kaizens.filter((k) => k.ownerId === m.id);
      const inv = computeInnovationScore(mk, kaizens);
      return { ...m, score: inv.score, hours: mk.reduce((s, k) => s + (k.annualHoursSaved || 0), 0) };
    });
    return { team, tK, members: memberScores };
  }, [selected, teamStats, kaizens, users]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Teams</h1>
          <div className="page-header-meta">
            Contribution, productivity hours, and participation by team
          </div>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 16 }}>
        {teamStats.map((t) => (
          <button
            key={t.id}
            type="button"
            className="card"
            style={{
              textAlign: "left",
              cursor: "pointer",
              borderColor:
                selected === t.id ? "var(--color-primary)" : undefined,
            }}
            onClick={() => setSelected(t.id)}
          >
            <div className="card-body">
              <h3 style={{ marginBottom: 4 }}>{t.name}</h3>
              <p className="muted" style={{ marginBottom: 12, fontSize: 12 }}>
                {t.department}
              </p>
              <div className="meta-grid">
                <div className="meta-item">
                  <label>Members</label>
                  <span>{t.memberCount}</span>
                </div>
                <div className="meta-item">
                  <label>Kaizens</label>
                  <span>{t.kaizenCount}</span>
                </div>
                <div className="meta-item">
                  <label>Hours / yr</label>
                  <span>{formatHours(t.productivityHours)}</span>
                </div>
                <div className="meta-item">
                  <label>Pending</label>
                  <span>{t.pending}</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {detail && (
        <div className="card">
          <div className="card-header">
            <h3>
              {detail.team.name} — detail
            </h3>
            <span className="muted">
              Team productivity: {formatHours(detail.team.productivityHours)}/year
            </span>
          </div>
          <div className="card-body grid-2">
            <div>
              <h3 style={{ fontSize: 14 }}>Members & contribution score</h3>
              <ul className="list-rank">
                {detail.members.map((m) => (
                  <li key={m.id}>
                    <span>
                      {m.name}
                      {!m.active && (
                        <span className="badge" style={{ marginLeft: 6 }}>
                          Inactive
                        </span>
                      )}
                    </span>
                    <span>
                      Index {m.score} · {formatHours(m.hours)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 style={{ fontSize: 14 }}>Team Kaizens</h3>
              <ul className="list-rank">
                {detail.tK.map((k) => (
                  <li key={k.id}>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: 0, height: "auto" }}
                      onClick={() => setDrawerKaizenId(k.id)}
                    >
                      {k.id} · {k.title}
                    </button>
                    <StatusBadge status={k.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
