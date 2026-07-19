import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import CitationPicker from "../components/CitationPicker";
import ProductivityFields from "../components/ProductivityFields";
import { KAIZEN_TYPES, HOS_ELEMENTS } from "../data/mockKaizens";

const empty = {
  title: "",
  type: "Process Improvement",
  hosElement: "Efficiency",
  highImpact: false,
  summary: "",
  problem: "",
  improvement: "",
  benefits: "",
  productivity: {
    minutesSaved: "",
    frequencyPerYear: "",
    usersBenefited: "",
    teamsBenefited: "",
    stepsEliminated: "",
    costSaving: "",
    quality: "",
    safety: "",
  },
  citations: [],
};

export default function SubmitKaizen() {
  const { kaizens, getKaizen, saveKaizen } = useKaizenStore();
  const [params] = useSearchParams();
  const editId = params.get("edit");
  const citePrefill = params.get("cite");
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (editId) {
      const k = getKaizen(editId);
      if (k) {
        setForm({
          id: k.id,
          title: k.title,
          type: k.type,
          hosElement: k.hosElement,
          highImpact: k.highImpact,
          summary: k.summary,
          problem: k.problem,
          improvement: k.improvement,
          benefits: k.benefits,
          productivity: { ...k.productivity },
          citations: [...(k.citations || [])],
          status: k.status,
        });
      }
    } else if (citePrefill) {
      setForm((f) => ({
        ...f,
        citations: f.citations.includes(citePrefill)
          ? f.citations
          : [...f.citations, citePrefill],
      }));
    }
  }, [editId, citePrefill, getKaizen]);

  const others = useMemo(
    () => kaizens.filter((k) => k.id !== form.id),
    [kaizens, form.id]
  );

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(asDraft) {
    if (!form.title.trim()) {
      alert("Title is required.");
      return;
    }
    const id = saveKaizen(form, { asDraft });
    if (asDraft) navigate("/my-kaizens");
    else navigate(`/kaizens/${id}`);
  }

  return (
    <div style={{ maxWidth: 880 }}>
      <div className="page-header">
        <div>
          <h1>{editId ? "Edit Kaizen" : "Submit Kaizen"}</h1>
          <div className="page-header-meta">
            Document an improvement with productivity impact and citations
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="form-section">
            <h2 className="form-section-title">Basics</h2>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-control"
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="Short descriptive title"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-control"
                  value={form.type}
                  onChange={(e) => setField("type", e.target.value)}
                >
                  {KAIZEN_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">HOS element</label>
                <select
                  className="form-control"
                  value={form.hosElement}
                  onChange={(e) => setField("hosElement", e.target.value)}
                >
                  {HOS_ELEMENTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="row" style={{ gap: 8 }}>
              <input
                type="checkbox"
                checked={!!form.highImpact}
                onChange={(e) => setField("highImpact", e.target.checked)}
              />
              <span className="form-label" style={{ margin: 0 }}>
                High impact Kaizen
              </span>
            </label>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Description</h2>
            <div className="form-group">
              <label className="form-label">Summary</label>
              <textarea
                className="form-control"
                value={form.summary}
                onChange={(e) => setField("summary", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Problem statement</label>
              <textarea
                className="form-control"
                value={form.problem}
                onChange={(e) => setField("problem", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Implemented improvement</label>
              <textarea
                className="form-control"
                value={form.improvement}
                onChange={(e) => setField("improvement", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Benefits</label>
              <textarea
                className="form-control"
                value={form.benefits}
                onChange={(e) => setField("benefits", e.target.value)}
              />
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Productivity measurement</h2>
            <ProductivityFields
              value={form.productivity}
              onChange={(p) => setField("productivity", p)}
            />
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Related / Referenced Kaizens</h2>
            <CitationPicker
              kaizens={others}
              value={form.citations}
              onChange={(c) => setField("citations", c)}
              excludeId={form.id}
            />
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Attachments</h2>
            <input type="file" className="form-control" disabled />
            <div className="form-hint">
              File upload is simulated in this demo (UI only).
            </div>
          </div>

          <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleSubmit(true)}
            >
              Save draft
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSubmit(false)}
            >
              Submit Kaizen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
