import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import Breadcrumbs from "./Breadcrumbs";
import KaizenDrawer from "../components/KaizenDrawer";
import PilotBanner from "../components/PilotBanner";
import OnboardingTour from "../components/OnboardingTour";
import PageTip from "../components/PageTip";
import FeedbackWidget from "../components/FeedbackWidget";
import { useKaizenStore } from "../store/KaizenStore";

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { toast } = useKaizenStore();

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <Sidebar
        open={mobileOpen}
        collapsed={collapsed}
        onNavigate={() => setMobileOpen(false)}
      />
      <div className="app-main">
        <TopBar
          onToggleSidebar={() => setMobileOpen((v) => !v)}
          onToggleCollapse={() => setCollapsed((v) => !v)}
        />
        <main className="app-content">
          <PilotBanner />
          <Breadcrumbs />
          <PageTip />
          <Outlet />
        </main>
      </div>
      <KaizenDrawer />
      <OnboardingTour />
      <FeedbackWidget />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
