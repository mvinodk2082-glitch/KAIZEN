import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import Breadcrumbs from "./Breadcrumbs";
import KaizenDrawer from "../components/KaizenDrawer";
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
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
      <KaizenDrawer />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
