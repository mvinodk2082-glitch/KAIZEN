import { useMemo, useState } from "react";
import { IconClose } from "./Icons";

export default function CitationPicker({ kaizens, value = [], onChange, excludeId }) {
  const [query, setQuery] = useState("");

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    return kaizens
      .filter((k) => k.id !== excludeId && k.status !== "Draft")
      .filter((k) => !value.includes(k.id))
      .filter(
        (k) =>
          !q ||
          k.id.toLowerCase().includes(q) ||
          k.title.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [kaizens, query, value, excludeId]);

  const selected = kaizens.filter((k) => value.includes(k.id));

  function add(id) {
    onChange([...value, id]);
    setQuery("");
  }

  function remove(id) {
    onChange(value.filter((x) => x !== id));
  }

  return (
    <div>
      <div className="chip-list" style={{ marginBottom: 8 }}>
        {selected.map((k) => (
          <span key={k.id} className="chip">
            {k.id} — {k.title.slice(0, 40)}
            {k.title.length > 40 ? "…" : ""}
            <button type="button" onClick={() => remove(k.id)} aria-label="Remove">
              <IconClose size={12} />
            </button>
          </span>
        ))}
      </div>
      <input
        className="form-control"
        placeholder="Search by ID or title to reference a Kaizen…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {query && options.length > 0 && (
        <div
          className="card"
          style={{ marginTop: 4, maxHeight: 200, overflow: "auto" }}
        >
          {options.map((k) => (
            <button
              key={k.id}
              type="button"
              className="dropdown-item"
              onClick={() => add(k.id)}
            >
              <strong>{k.id}</strong> — {k.title}
            </button>
          ))}
        </div>
      )}
      <div className="form-hint">
        Each reference increases the citation count of the selected Kaizen when you submit.
      </div>
    </div>
  );
}
