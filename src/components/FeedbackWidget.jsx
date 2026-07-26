import { useState } from "react";
import { useLocation } from "react-router-dom";
import { IconClose } from "./Icons";
import { trackEvent } from "../utils/adoptionMetrics";
import { useKaizenStore } from "../store/KaizenStore";

/**
 * Lightweight usability signal capture (validates study end-user reactions in pilot).
 */
export default function FeedbackWidget() {
  const { pathname } = useLocation();
  const { showToast } = useKaizenStore();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  function send(rating) {
    trackEvent("page_feedback", {
      rating,
      path: pathname,
      note: note.trim().slice(0, 280),
    });
    setNote("");
    setOpen(false);
    showToast(
      rating === "easy"
        ? "Thanks — marked as easy to use"
        : "Thanks — we'll use this to improve navigation"
    );
  }

  return (
    <div className="feedback-widget">
      {!open ? (
        <button
          type="button"
          className="feedback-launcher btn btn-secondary btn-sm"
          onClick={() => setOpen(true)}
        >
          Page feedback
        </button>
      ) : (
        <div className="feedback-panel card" role="dialog" aria-label="Page feedback">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Was this page easy to use?</h3>
            <button type="button" className="btn-icon" onClick={() => setOpen(false)} aria-label="Close">
              <IconClose size={14} />
            </button>
          </div>
          <div className="card-body">
            <p className="muted" style={{ fontSize: 12, marginTop: 0 }}>
              Optional pilot signal for adoption (stored locally in this browser).
            </p>
            <textarea
              className="form-control"
              placeholder="Optional comment…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
            <div className="row" style={{ marginTop: 10, gap: 8 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => send("easy")}>
                Easy
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => send("hard")}>
                Confusing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
