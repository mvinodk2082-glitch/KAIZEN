import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { IconClose, IconInfo } from "./Icons";
import { trackEvent } from "../utils/adoptionMetrics";

const TIPS = {
  "/": {
    id: "tip-dashboard",
    title: "Dashboard tip",
    body: "Start here for KPIs, trending Kaizens, and your productivity contribution. Use left nav for day-to-day lists and Submit.",
  },
  "/all-kaizens": {
    id: "tip-all",
    title: "All Kaizens tip",
    body: "Filter by team, status, or citations. Click a row to open the quick-review panel without leaving the list.",
  },
  "/my-kaizens": {
    id: "tip-my",
    title: "My Kaizens tip",
    body: "Use tabs for Drafts and Pending. Edit drafts from Actions, or clone a completed Kaizen as a starting point.",
  },
  "/submit": {
    id: "tip-submit",
    title: "Submit tip",
    body: "Fill productivity fields to see live hours/year. Reference related Kaizens so citation counts measure reuse.",
  },
  "/analytics": {
    id: "tip-analytics",
    title: "Analytics tip",
    body: "Charts support leadership reviews. Use Export and the report-parity checklist to align with existing reporting packs.",
  },
  "/help": {
    id: "tip-help",
    title: "Help tip",
    body: "Share this page with IT and new users. Print or export for training desks during the pilot rollout.",
  },
};

export default function PageTip() {
  const { pathname } = useLocation();
  const base = pathname.startsWith("/kaizens/") ? null : pathname;
  const tip = base ? TIPS[base] : null;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!tip) {
      setVisible(false);
      return;
    }
    try {
      setVisible(!localStorage.getItem(`kaizen-${tip.id}`));
    } catch {
      setVisible(true);
    }
  }, [tip]);

  if (!tip || !visible) return null;

  function dismiss() {
    try {
      localStorage.setItem(`kaizen-${tip.id}`, "1");
    } catch {
      /* ignore */
    }
    trackEvent("tip_dismissed", { tipId: tip.id, path: base });
    setVisible(false);
  }

  return (
    <div className="page-tip" role="note">
      <span className="page-tip-icon" aria-hidden="true">
        <IconInfo size={16} />
      </span>
      <div className="page-tip-body">
        <strong>{tip.title}</strong>
        <span>{tip.body}</span>
      </div>
      <button type="button" className="btn-icon" onClick={dismiss} aria-label="Dismiss tip">
        <IconClose size={14} />
      </button>
    </div>
  );
}
