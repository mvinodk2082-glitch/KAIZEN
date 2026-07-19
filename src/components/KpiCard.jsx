export default function KpiCard({
  label,
  value,
  delta,
  deltaUp,
  icon,
  hero = false,
}) {
  return (
    <div className={`kpi-card${hero ? " hero" : ""}`}>
      <div className="kpi-label">
        {icon && <span aria-hidden="true">{icon}</span>}
        {label}
      </div>
      <div className="kpi-value">{value}</div>
      {delta != null && delta !== "" && (
        <div className={`kpi-delta${deltaUp === true ? " up" : deltaUp === false ? " down" : ""}`}>
          {delta}
        </div>
      )}
    </div>
  );
}
