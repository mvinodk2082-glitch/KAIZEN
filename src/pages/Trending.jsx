import { useMemo, useState } from "react";
import { useKaizenStore } from "../store/KaizenStore";
import TrendingCard from "../components/TrendingCard";
import { computeTrendingScores } from "../utils/trending";

export default function Trending() {
  const { kaizens, teams, getUser, getTeam, setDrawerKaizenId } = useKaizenStore();
  const [sortBy, setSortBy] = useState("score");
  const [teamFilter, setTeamFilter] = useState("");

  const ranked = useMemo(() => {
    let list = computeTrendingScores(
      kaizens.filter((k) => !["Draft", "Rejected"].includes(k.status))
    );
    if (teamFilter) list = list.filter((k) => k.teamId === teamFilter);
    if (sortBy === "citations")
      list = [...list].sort((a, b) => b.citationCount - a.citationCount);
    else if (sortBy === "views")
      list = [...list].sort((a, b) => b.viewCount - a.viewCount);
    else if (sortBy === "adoption")
      list = [...list].sort((a, b) => b.adoptionCount - a.adoptionCount);
    return list;
  }, [kaizens, sortBy, teamFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Trending Kaizens</h1>
          <div className="page-header-meta">
            Score = 40% citations + 25% views + 20% team adoption + 15% comments
          </div>
        </div>
        <div className="page-header-actions">
          <select
            className="form-control"
            style={{ width: 160 }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="score">Sort by score</option>
            <option value="citations">Citations</option>
            <option value="views">Views</option>
            <option value="adoption">Adoption</option>
          </select>
          <select
            className="form-control"
            style={{ width: 160 }}
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
          >
            <option value="">All teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="stack">
        {ranked.length === 0 && (
          <div className="empty-state">No trending Kaizens match filters.</div>
        )}
        {ranked.map((k, i) => (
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
  );
}
