/**
 * Innovation Score =
 * 25% Approved Kaizens + 25% Productivity Impact + 25% Citation Count + 25% Team Adoption
 */
export function computeInnovationScore(userKaizens = [], allUsersKaizens = []) {
  const approved = userKaizens.filter((k) =>
    ["Approved", "Completed"].includes(k.status)
  ).length;
  const productivity = userKaizens.reduce(
    (s, k) => s + (Number(k.annualHoursSaved) || 0),
    0
  );
  const citations = userKaizens.reduce(
    (s, k) => s + (Number(k.citationCount) || 0),
    0
  );
  const adoption = userKaizens.reduce(
    (s, k) => s + (Number(k.adoptionCount) || 0),
    0
  );

  // Normalize against max across all users if provided, else against self+1
  const byOwner = {};
  const source = allUsersKaizens.length ? allUsersKaizens : userKaizens;
  source.forEach((k) => {
    if (!byOwner[k.ownerId]) {
      byOwner[k.ownerId] = { approved: 0, productivity: 0, citations: 0, adoption: 0 };
    }
    if (["Approved", "Completed"].includes(k.status)) byOwner[k.ownerId].approved += 1;
    byOwner[k.ownerId].productivity += Number(k.annualHoursSaved) || 0;
    byOwner[k.ownerId].citations += Number(k.citationCount) || 0;
    byOwner[k.ownerId].adoption += Number(k.adoptionCount) || 0;
  });

  const vals = Object.values(byOwner);
  const maxA = Math.max(...vals.map((v) => v.approved), 1);
  const maxP = Math.max(...vals.map((v) => v.productivity), 1);
  const maxC = Math.max(...vals.map((v) => v.citations), 1);
  const maxD = Math.max(...vals.map((v) => v.adoption), 1);

  const score =
    0.25 * (approved / maxA) +
    0.25 * (productivity / maxP) +
    0.25 * (citations / maxC) +
    0.25 * (adoption / maxD);

  return {
    score: Math.round(score * 100),
    components: {
      approved,
      productivity,
      citations,
      adoption,
      approvedNorm: Math.round((approved / maxA) * 100),
      productivityNorm: Math.round((productivity / maxP) * 100),
      citationsNorm: Math.round((citations / maxC) * 100),
      adoptionNorm: Math.round((adoption / maxD) * 100),
    },
  };
}
