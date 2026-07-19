import { annualHoursSaved, formatHours } from "../utils/productivity";

export default function ProductivityFields({ value, onChange }) {
  const v = value || {};
  const hours = annualHoursSaved(v);

  function set(field, raw) {
    onChange({
      ...v,
      [field]: raw,
    });
  }

  return (
    <div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Time saved per activity (minutes)</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={v.minutesSaved ?? ""}
            onChange={(e) => set("minutesSaved", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Activity frequency per year</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={v.frequencyPerYear ?? ""}
            onChange={(e) => set("frequencyPerYear", e.target.value)}
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Users benefited</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={v.usersBenefited ?? ""}
            onChange={(e) => set("usersBenefited", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Teams benefited</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={v.teamsBenefited ?? ""}
            onChange={(e) => set("teamsBenefited", e.target.value)}
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Manual steps eliminated</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={v.stepsEliminated ?? ""}
            onChange={(e) => set("stepsEliminated", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Cost saving estimate (USD)</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={v.costSaving ?? ""}
            onChange={(e) => set("costSaving", e.target.value)}
          />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Quality improvement description</label>
        <textarea
          className="form-control"
          value={v.quality ?? ""}
          onChange={(e) => set("quality", e.target.value)}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Safety or compliance impact</label>
        <textarea
          className="form-control"
          value={v.safety ?? ""}
          onChange={(e) => set("safety", e.target.value)}
        />
      </div>
      <div className="productivity-preview">
        Estimated annual productivity: <strong>{formatHours(hours)}/year</strong>
        <div className="form-hint" style={{ marginTop: 4, marginBottom: 0 }}>
          Formula: minutes × frequency/year × users ÷ 60
        </div>
      </div>
    </div>
  );
}
