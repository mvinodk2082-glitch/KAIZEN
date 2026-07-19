/**
 * Annual hours saved =
 * Minutes Saved Per Activity × Activity Frequency Per Year × Number of Users / 60
 */
export function annualHoursSaved(productivity = {}) {
  const minutes = Number(productivity.minutesSaved) || 0;
  const frequency = Number(productivity.frequencyPerYear) || 0;
  const users = Number(productivity.usersBenefited) || 0;
  if (!minutes || !frequency || !users) return 0;
  return Math.round((minutes * frequency * users) / 60);
}

export function formatHours(hours) {
  if (hours == null || Number.isNaN(hours)) return "0 hrs";
  const n = Number(hours);
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k hrs`;
  return `${n.toLocaleString()} hrs`;
}
