/**
 * Trending Score =
 * 40% Citation Count + 25% View Count + 20% Team Adoption + 15% Comments
 * Uses max-normalization across the provided set.
 */
export function computeTrendingScores(kaizens = []) {
  if (!kaizens.length) return [];

  const max = (key) => Math.max(...kaizens.map((k) => Number(k[key]) || 0), 1);

  const maxC = max("citationCount");
  const maxV = max("viewCount");
  const maxA = max("adoptionCount");
  const maxM = max("commentCount");

  return kaizens
    .map((k) => {
      const score =
        0.4 * ((Number(k.citationCount) || 0) / maxC) +
        0.25 * ((Number(k.viewCount) || 0) / maxV) +
        0.2 * ((Number(k.adoptionCount) || 0) / maxA) +
        0.15 * ((Number(k.commentCount) || 0) / maxM);
      return { ...k, trendingScore: Math.round(score * 1000) / 1000 };
    })
    .sort((a, b) => b.trendingScore - a.trendingScore);
}

export function trendingBreakdown(k, maxes) {
  return {
    citations: 0.4 * ((Number(k.citationCount) || 0) / (maxes.citations || 1)),
    views: 0.25 * ((Number(k.viewCount) || 0) / (maxes.views || 1)),
    adoption: 0.2 * ((Number(k.adoptionCount) || 0) / (maxes.adoption || 1)),
    comments: 0.15 * ((Number(k.commentCount) || 0) / (maxes.comments || 1)),
  };
}
