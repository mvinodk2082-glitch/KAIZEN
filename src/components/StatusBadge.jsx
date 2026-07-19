const CLASS_MAP = {
  Draft: "badge-draft",
  Submitted: "badge-submitted",
  "Pending Review": "badge-pending",
  Approved: "badge-approved",
  Completed: "badge-completed",
  Rejected: "badge-rejected",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${CLASS_MAP[status] || ""}`}>{status}</span>
  );
}

export function HighImpactBadge() {
  return <span className="badge badge-high-impact">High Impact</span>;
}
