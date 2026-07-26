import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconClose } from "./Icons";
import { trackEvent } from "../utils/adoptionMetrics";

const KEY = "kaizen-onboarding-done";

const STEPS = [
  {
    title: "Welcome to Kaizen Portal 2.0",
    body: "The portal has a new enterprise layout. Core workflows are the same: submit, review, track productivity, and reuse Kaizens — with clearer navigation and status visibility.",
  },
  {
    title: "Left navigation",
    body: "Use the left menu for Dashboard, My Kaizens, All Kaizens, Submit, Trending, Analytics, and Teams. Active page is highlighted. On mobile, open the menu from the top bar.",
  },
  {
    title: "Search, submit, and alerts",
    body: "The top bar has global search, Submit New Kaizen, notifications, and your profile (including Logout). Breadcrumbs under the bar show where you are.",
  },
  {
    title: "Lists and quick review",
    body: "On My or All Kaizens, click a row to open the side panel for a quick review. Use Open full page for the complete record, comments, and audit history.",
  },
  {
    title: "Training and support",
    body: "IT and end-user guides live under Help & training. Restart this tour anytime from Help or the pilot banner. Export and reporting options remain on Analytics and list pages.",
  },
];

export default function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    function maybeOpen() {
      try {
        if (!localStorage.getItem(KEY)) setOpen(true);
      } catch {
        setOpen(true);
      }
    }
    maybeOpen();
    function onRestart() {
      setStep(0);
      setOpen(true);
      trackEvent("tour_started", { source: "restart" });
    }
    window.addEventListener("kaizen-restart-tour", onRestart);
    return () => window.removeEventListener("kaizen-restart-tour", onRestart);
  }, []);

  function finish() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    trackEvent("tour_completed");
    setOpen(false);
  }

  useEffect(() => {
    if (open && step === 0) {
      try {
        if (!localStorage.getItem(KEY)) trackEvent("tour_started", { source: "auto" });
      } catch {
        trackEvent("tour_started", { source: "auto" });
      }
    }
    // only when tour opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="modal-overlay onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="onboard-title">
      <div className="modal onboarding-modal">
        <div className="modal-header">
          <div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
              Layout tour · Step {step + 1} of {STEPS.length}
            </div>
            <h2 id="onboard-title" style={{ margin: 0, fontSize: 18 }}>
              {current.title}
            </h2>
          </div>
          <button type="button" className="btn-icon" onClick={finish} aria-label="Close tour">
            <IconClose size={16} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0, color: "var(--color-text)", lineHeight: 1.55 }}>{current.body}</p>
          <div className="onboarding-progress" aria-hidden="true">
            {STEPS.map((_, i) => (
              <span key={i} className={`onboarding-dot${i === step ? " active" : ""}${i < step ? " done" : ""}`} />
            ))}
          </div>
        </div>
        <div className="modal-footer" style={{ justifyContent: "space-between" }}>
          <Link to="/help" className="btn btn-ghost btn-sm" onClick={finish}>
            Open Help
          </Link>
          <div className="row" style={{ gap: 8 }}>
            {step > 0 && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStep((s) => s - 1)}>
                Back
              </button>
            )}
            {!isLast ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep((s) => s + 1)}>
                Next
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={finish}>
                Get started
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
