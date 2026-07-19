import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { useKaizenStore } from "../store/KaizenStore";
import { formatHours } from "../utils/productivity";
import { exportCsv } from "../utils/exportCsv";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const chartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: "bottom" } },
};

export default function Analytics() {
  const { kaizens, teamStats, getUser } = useKaizenStore();

  const monthly = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    // Demo trend derived from counts + fixed curve for polish
    const base = [3, 4, 5, 6, 7, kaizens.length > 10 ? 8 : 5];
    const hours = [320, 410, 480, 560, 640, 720];
    return { months, base, hours };
  }, [kaizens.length]);

  const teamBar = useMemo(() => {
    const sorted = [...teamStats].sort((a, b) => b.kaizenCount - a.kaizenCount);
    return {
      labels: sorted.map((t) => t.name),
      counts: sorted.map((t) => t.kaizenCount),
      hours: sorted.map((t) => t.productivityHours),
    };
  }, [teamStats]);

  const statusDonut = useMemo(() => {
    const statuses = [
      "Draft",
      "Submitted",
      "Pending Review",
      "Approved",
      "Completed",
      "Rejected",
    ];
    return {
      labels: statuses,
      data: statuses.map((s) => kaizens.filter((k) => k.status === s).length),
    };
  }, [kaizens]);

  const impactStack = useMemo(() => {
    const labels = teamStats.map((t) => t.name);
    const high = teamStats.map(
      (t) =>
        kaizens.filter((k) => k.teamId === t.id && k.highImpact).length
    );
    const normal = teamStats.map(
      (t) =>
        kaizens.filter((k) => k.teamId === t.id && !k.highImpact).length
    );
    return { labels, high, normal };
  }, [teamStats, kaizens]);

  const mostCited = [...kaizens]
    .sort((a, b) => b.citationCount - a.citationCount)
    .slice(0, 8);
  const mostAdopted = [...kaizens]
    .sort((a, b) => b.adoptionCount - a.adoptionCount)
    .slice(0, 8);

  const hosDist = useMemo(() => {
    const map = {};
    kaizens.forEach((k) => {
      map[k.hosElement] = (map[k.hosElement] || 0) + 1;
    });
    return map;
  }, [kaizens]);

  const highImpactRatio =
    kaizens.length === 0
      ? 0
      : Math.round(
          (kaizens.filter((k) => k.highImpact).length / kaizens.length) * 100
        );
  const completionRate =
    kaizens.length === 0
      ? 0
      : Math.round(
          (kaizens.filter((k) => k.status === "Completed").length /
            kaizens.length) *
            100
        );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <div className="page-header-meta">
            Executive-ready productivity, contribution, and reuse insights
          </div>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              exportCsv(
                "analytics-kaizens.csv",
                kaizens,
                [
                  { key: "id", label: "ID" },
                  { key: "title", label: "Title" },
                  { key: "status", label: "Status" },
                  { key: "citationCount", label: "Citations" },
                  { key: "annualHoursSaved", label: "Hours" },
                  {
                    key: "owner",
                    label: "Owner",
                    accessor: (r) => getUser(r.ownerId)?.name,
                  },
                ]
              )
            }
          >
            Export report CSV
          </button>
        </div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <div className="kpi-card">
          <div className="kpi-label">High impact ratio</div>
          <div className="kpi-value">{highImpactRatio}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Completion rate</div>
          <div className="kpi-value">{completionRate}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total productivity</div>
          <div className="kpi-value">
            {formatHours(
              kaizens.reduce((s, k) => s + (k.annualHoursSaved || 0), 0)
            )}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total citations</div>
          <div className="kpi-value">
            {kaizens.reduce((s, k) => s + (k.citationCount || 0), 0)}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3>Monthly Kaizen trend</h3>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Line
                data={{
                  labels: monthly.months,
                  datasets: [
                    {
                      label: "Submissions",
                      data: monthly.base,
                      borderColor: "#0078D4",
                      backgroundColor: "rgba(0,120,212,0.1)",
                      tension: 0.3,
                    },
                  ],
                }}
                options={chartOpts}
              />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Productivity saved trend</h3>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Line
                data={{
                  labels: monthly.months,
                  datasets: [
                    {
                      label: "Hours / year (est.)",
                      data: monthly.hours,
                      borderColor: "#107C10",
                      backgroundColor: "rgba(16,124,16,0.08)",
                      tension: 0.3,
                    },
                  ],
                }}
                options={chartOpts}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3>Team-wise contribution</h3>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Bar
                data={{
                  labels: teamBar.labels,
                  datasets: [
                    {
                      label: "Kaizen count",
                      data: teamBar.counts,
                      backgroundColor: "#0078D4",
                    },
                  ],
                }}
                options={chartOpts}
              />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Status distribution</h3>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Doughnut
                data={{
                  labels: statusDonut.labels,
                  datasets: [
                    {
                      data: statusDonut.data,
                      backgroundColor: [
                        "#A19F9D",
                        "#0078D4",
                        "#FFB900",
                        "#5B9BD5",
                        "#107C10",
                        "#D13438",
                      ],
                    },
                  ],
                }}
                options={chartOpts}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header">
            <h3>Normal vs high impact by team</h3>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Bar
                data={{
                  labels: impactStack.labels,
                  datasets: [
                    {
                      label: "Normal",
                      data: impactStack.normal,
                      backgroundColor: "#C8C6C4",
                    },
                    {
                      label: "High impact",
                      data: impactStack.high,
                      backgroundColor: "#D13438",
                    },
                  ],
                }}
                options={{
                  ...chartOpts,
                  scales: { x: { stacked: true }, y: { stacked: true } },
                }}
              />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>HOS element distribution</h3>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Bar
                data={{
                  labels: Object.keys(hosDist),
                  datasets: [
                    {
                      label: "Count",
                      data: Object.values(hosDist),
                      backgroundColor: "#005A9E",
                    },
                  ],
                }}
                options={chartOpts}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Most cited Kaizens</h3>
          </div>
          <div className="card-body">
            <ul className="list-rank">
              {mostCited.map((k, i) => (
                <li key={k.id}>
                  <span>
                    <span className="rank-num">#{i + 1}</span>
                    {k.id} · {k.title}
                  </span>
                  <strong>{k.citationCount}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Most adopted Kaizens</h3>
          </div>
          <div className="card-body">
            <ul className="list-rank">
              {mostAdopted.map((k, i) => (
                <li key={k.id}>
                  <span>
                    <span className="rank-num">#{i + 1}</span>
                    {k.id} · {k.title}
                  </span>
                  <strong>{k.adoptionCount} teams</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
