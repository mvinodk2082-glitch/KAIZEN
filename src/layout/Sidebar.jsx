import { useLocation, useNavigate } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import { NAV_ICONS, IconLogoMark } from "../components/Icons";

const NAV = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/my-kaizens", label: "My Kaizens" },
  { to: "/all-kaizens", label: "All Kaizens" },
  { to: "/submit", label: "Submit Kaizen" },
  { to: "/trending", label: "Trending" },
  { to: "/analytics", label: "Analytics" },
  { to: "/teams", label: "Teams" },
  { to: "/users", label: "User Management", roles: ["Administrator"] },
  { to: "/help", label: "Help & training" },
  { to: "/settings", label: "Settings" },
];

function isActivePath(pathname, to, end) {
  if (end) return pathname === to;
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Sidebar({ open, collapsed, onNavigate }) {
  const { currentUser } = useKaizenStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const items = NAV.filter(
    (item) => !item.roles || item.roles.includes(currentUser.role)
  );

  function handleNav(to) {
    navigate(to);
    onNavigate?.();
  }

  return (
    <aside className={`sidebar${collapsed ? " collapsed" : ""}${open ? " open" : ""}`}>
      <div className="sidebar-brand">
        <div className="logo-mark" aria-hidden="true">
          <IconLogoMark size={18} />
        </div>
        <span className="brand-text">Kaizen Portal 2.0</span>
      </div>
      <nav className="sidebar-nav" aria-label="Main">
        {items.map((item) => {
          const NavIcon = NAV_ICONS[item.to] || IconLogoMark;
          const active = isActivePath(pathname, item.to, item.end);
          return (
            <button
              key={item.to}
              type="button"
              className={`nav-item${active ? " active" : ""}`}
              onClick={() => handleNav(item.to)}
              title={item.label}
              aria-current={active ? "page" : undefined}
            >
              <span className="nav-icon">
                <NavIcon size={16} />
              </span>
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
