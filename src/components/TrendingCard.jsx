import StatusBadge, { HighImpactBadge } from "./StatusBadge";
import { formatHours } from "../utils/productivity";

export default function TrendingCard({ rank, kaizen, teamName, ownerName, onClick }) {
  return (
    <div className="trending-card" onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}>
      <div className="trending-rank">#{rank} · {kaizen.id}</div>
      <div className="trending-title">{kaizen.title}</div>
      <div className="trending-meta">
        <span>{ownerName}</span>
        <span>{teamName}</span>
        <span>Citations: {kaizen.citationCount}</span>
        <span>Views: {kaizen.viewCount}</span>
        <span>Adopted by: {kaizen.adoptionCount} teams</span>
        <span>Est. gain: {formatHours(kaizen.annualHoursSaved)}/year</span>
      </div>
      <div className="row" style={{ marginTop: 8, gap: 6 }}>
        <StatusBadge status={kaizen.status} />
        {kaizen.highImpact && <HighImpactBadge />}
        {kaizen.trendingScore != null && (
          <span className="badge">Score {(kaizen.trendingScore * 100).toFixed(0)}</span>
        )}
      </div>
    </div>
  );
}
