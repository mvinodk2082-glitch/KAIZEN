import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { useKaizenStore } from "../store/KaizenStore";
import KpiCard from "../components/KpiCard";
import TrendingCard from "../components/TrendingCard";
import ReminderCard from "../components/ReminderCard";
import StatusBadge from "../components/StatusBadge";
import { computeTrendingScores } from "../utils/trending";
import { formatHours } from "../utils/productivity";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

function countByStatus(list, status) {
  return list.filter((k) => k.status === status).length;
}

export default function Dashboard() {
  const {
    kaizens,
    userKaizens,
    currentUser,
    getTeam,
    getUser,
    innovation,
    activity,
    isFocal,
    isAdmin,
    teamStats,
    users,
    setDrawerKaizenId,
    notifications,
  } = useKaizenStore();

  const [reminderDismissed, setReminderDismissed] = useState(false);
  const team = getTeam(currentUser.teamId);

  const kpis = useMemo(() => {
    const total = kaizens.length;
    const hours = kaizens.reduce((s, k) => s + (k.annualHoursSaved || 0), 0);
    const cites = kaizens.reduce((s, k) => s + (k.citationCount || 0), 0);
    return [
      { label: "Total Kaizens", value: total, delta: "+4 this month", deltaUp: true },
      { label: "Draft", value: countByStatus(kaizens, "Draft"), delta: "Open drafts" },
      { label: "Submitted", value: countByStatus(kaizens, "Submitted"), delta: "Awaiting queue" },
      {
        label: "Pending Review",
        value: countByStatus(kaizens, "Pending Review"),
        delta: "Needs action",
        deltaUp: false,
      },
      { label: "Approved", value: countByStatus(kaizens, "Approved"), delta: "+2 this month", deltaUp: true },
      { label: "Completed", value: countByStatus(kaizens, "Completed"), delta: "+3 this month", deltaUp: true },
      {
        label: "High Impact",
        value: kaizens.filter((k) => k.highImpact).length,
        delta: "Flagged",
      },
      { label: "Rejected", value: countByStatus(kaizens, "Rejected"), delta: "Closed" },
      {
        label: "Productivity Saved",
        value: formatHours(hours),
        delta: "Annual estimate",
        deltaUp: true,
      },
      { label: "Citations Received", value: cites, delta: "Knowledge reuse", deltaUp: true },
    ];
  }, [kaizens]);

  const trending = useMemo(
    () =>
      computeTrendingScores(
        kaizens.filter((k) => !["Draft", "Rejected"].includes(k.status))
      ).slice(0, 5),
    [kaizens]
  );

  const mostImpactful = useMemo(
    () =>
      [...kaizens]
        .filter((k) => !["Draft", "Rejected"].includes(k.status))
        .sort((a, b) => (b.annualHoursSaved || 0) - (a.annualHoursSaved || 0))
        .slice(0, 5),
    [kaizens]
  );

  const myHours = userKaizens.reduce((s, k) => s + (k.annualHoursSaved || 0), 0);
  const draftCount = userKaizens.filter((k) => k.status === "Draft").length;

  const reminder = useMemo(() => {
    if (draftCount > 0) {
      return {
        title: "Draft reminder",
        message: "You have a saved Kaizen draft. Complete and submit it when ready.",
        actionLabel: "Continue draft",
        actionTo: "/my-kaizens",
      };
    }
    const thisQuarter = userKaizens.filter((k) => {
      const m = new Date(k.createdAt).getMonth();
      const now = new Date().getMonth();
      return Math.floor(m / 3) === Math.floor(now / 3);
    });
    if (thisQuarter.length === 0) {
      return {
        title: "Share an improvement",
        message:
          "You have not submitted a Kaizen this quarter. Share an improvement that helped your work or team.",
        actionLabel: "Submit Kaizen",
        actionTo: "/submit",
      };
    }
    return {
      title: "Team participation",
      message:
        "Your team has active Kaizen contributions this month. Add your improvement to keep the momentum going.",
      actionLabel: "Submit Kaizen",
      actionTo: "/submit",
    };
  }, [draftCount, userKaizens]);

  const sparkData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Hours saved (org)",
        data: [420, 510, 580, 640, 720, 810],
        borderColor: "#0078D4",
        backgroundColor: "rgba(0, 120, 212, 0.08)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };

  const sparkOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: "#E1DFDD" } },
    },
  };

  const pendingTeam = kaizens.filter(
    (k) =>
      k.teamId === currentUser.teamId &&
      ["Submitted", "Pending Review"].includes(k.status)
  );

  return (
    <div>
      {/* Hybrid B: hero banner */}
      <div className="hero-banner">
        <div className="hero-welcome">
          <h1>Welcome, {currentUser.name.split(" ")[0]}</h1>
          <div className="page-header-meta">
            {team?.name} · {currentUser.role} Dashboard
          </div>
          <div style={{ marginTop: 16 }}>
            <Link to="/submit" className="btn btn-primary">
              Submit New Kaizen
            </Link>
          </div>
        </div>
        <div>
          <div className="hero-stat-label">Innovation Index</div>
          <div className="hero-stat-value">{innovation.score}</div>
          <div className="hero-stat-sub">Balanced contribution score</div>
        </div>
        <div>
          <div className="hero-stat-label">Your productivity</div>
          <div className="hero-stat-value">{formatHours(myHours)}</div>
          <div className="hero-stat-sub">Estimated hours / year</div>
        </div>
        <div>
          <div className="hero-stat-label">Your Kaizens</div>
          <div className="hero-stat-value">{userKaizens.length}</div>
          <div className="hero-stat-sub">
            {userKaizens.filter((k) => ["Approved", "Completed"].includes(k.status)).length}{" "}
            approved / completed
          </div>
        </div>
      </div>

      {!reminderDismissed && (
        <ReminderCard
          {...reminder}
          onDismiss={() => setReminderDismissed(true)}
        />
      )}

      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3>Productivity saved trend</h3>
          <Link to="/analytics">View analytics</Link>
        </div>
        <div className="card-body">
          <div className="chart-container" style={{ height: 200 }}>
            <Line data={sparkData} options={sparkOptions} />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3>Trending Kaizens</h3>
            <Link to="/trending">See all</Link>
          </div>
          <div className="card-body stack">
            {trending.map((k, i) => (
              <TrendingCard
                key={k.id}
                rank={i + 1}
                kaizen={k}
                teamName={getTeam(k.teamId)?.name}
                ownerName={getUser(k.ownerId)?.name}
                onClick={() => setDrawerKaizenId(k.id)}
              />
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Most impactful Kaizens</h3>
          </div>
          <div className="card-body">
            <ul className="list-rank">
              {mostImpactful.map((k, i) => (
                <li key={k.id}>
                  <span style={{ display: "flex", gap: 8, minWidth: 0 }}>
                    <span className="rank-num">#{i + 1}</span>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: 0, height: "auto", textAlign: "left" }}
                      onClick={() => setDrawerKaizenId(k.id)}
                    >
                      {k.id} · {k.title}
                    </button>
                  </span>
                  <strong>{formatHours(k.annualHoursSaved)}/yr</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3>My Kaizen summary</h3>
            <Link to="/my-kaizens">Open</Link>
          </div>
          <div className="card-body">
            <div className="kpi-grid">
              <KpiCard label="Mine" value={userKaizens.length} />
              <KpiCard label="Drafts" value={draftCount} />
              <KpiCard
                label="Citations on mine"
                value={userKaizens.reduce((s, k) => s + (k.citationCount || 0), 0)}
              />
              <KpiCard label="Innovation Index" value={innovation.score} />
            </div>
            <div style={{ marginTop: 16 }}>
              {userKaizens.slice(0, 4).map((k) => (
                <div
                  key={k.id}
                  className="row-between"
                  style={{ padding: "8px 0", borderBottom: "1px solid var(--color-border)" }}
                >
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ padding: 0, height: "auto" }}
                    onClick={() => setDrawerKaizenId(k.id)}
                  >
                    {k.id}
                  </button>
                  <StatusBadge status={k.status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent activity</h3>
            <span className="muted" style={{ fontSize: 12 }}>
              {notifications.filter((n) => !n.read).length} unread notices
            </span>
          </div>
          <div className="card-body">
            <ul className="list-rank">
              {activity.slice(0, 8).map((a) => (
                <li key={a.id}>
                  <span>{a.text}</span>
                  <span className="muted">{a.at}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {isFocal && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <h3>Focal view — pending reviews & team productivity</h3>
          </div>
          <div className="card-body">
            <div className="grid-2">
              <div>
                <h3 style={{ fontSize: 13 }}>Pending in your team</h3>
                {pendingTeam.length === 0 && <p className="muted">No pending items.</p>}
                <ul className="list-rank">
                  {pendingTeam.map((k) => (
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
              <div>
                <h3 style={{ fontSize: 13 }}>Team productivity</h3>
                <ul className="list-rank">
                  {teamStats
                    .slice()
                    .sort((a, b) => b.productivityHours - a.productivityHours)
                    .slice(0, 5)
                    .map((t) => (
                      <li key={t.id}>
                        <span>{t.name}</span>
                        <strong>{formatHours(t.productivityHours)}</strong>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="card">
          <div className="card-header">
            <h3>Admin shortcuts</h3>
          </div>
          <div className="card-body row" style={{ flexWrap: "wrap", gap: 12 }}>
            <Link to="/users" className="btn btn-secondary btn-sm">
              User management ({users.length})
            </Link>
            <Link to="/analytics" className="btn btn-secondary btn-sm">
              System analytics
            </Link>
            <Link to="/teams" className="btn btn-secondary btn-sm">
              Teams overview
            </Link>
            <span className="muted" style={{ fontSize: 13 }}>
              Active users: {users.filter((u) => u.active).length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
