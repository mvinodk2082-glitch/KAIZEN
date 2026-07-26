import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useKaizenStore } from "../store/KaizenStore";
import {
  IconMenu,
  IconPanelLeft,
  IconSearch,
  IconBell,
  IconPlus,
  IconHelp,
} from "../components/Icons";

export default function TopBar({ onToggleSidebar, onToggleCollapse }) {
  const navigate = useNavigate();
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    getTeam,
  } = useKaizenStore();

  const [search, setSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unread = notifications.filter((n) => !n.read).length;
  const team = getTeam(currentUser.teamId);
  const initials = currentUser.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    function onDoc(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function submitSearch(e) {
    e.preventDefault();
    navigate(`/all-kaizens?q=${encodeURIComponent(search.trim())}`);
  }

  return (
    <header className="topbar">
      <button
        type="button"
        className="btn-icon mobile-nav-toggle"
        onClick={onToggleSidebar}
        aria-label="Open navigation"
      >
        <IconMenu size={18} />
      </button>
      <button
        type="button"
        className="btn-icon"
        onClick={onToggleCollapse}
        aria-label="Collapse sidebar"
        title="Collapse sidebar"
      >
        <IconPanelLeft size={18} />
      </button>

      <form className="topbar-search" onSubmit={submitSearch}>
        <span className="search-icon">
          <IconSearch size={14} />
        </span>
        <input
          type="search"
          placeholder="Search Kaizens by ID or title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search Kaizens"
        />
      </form>

      <div className="topbar-actions">
        <Link to="/help" className="btn-icon" aria-label="Help and training" title="Help & training">
          <IconHelp size={18} />
        </Link>
        <Link to="/submit" className="btn btn-primary btn-sm">
          <IconPlus size={14} />
          Submit New Kaizen
        </Link>

        <div className="dropdown" ref={notifRef}>
          <button
            type="button"
            className="btn-icon"
            style={{ position: "relative" }}
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
          >
            <IconBell size={18} />
            {unread > 0 && <span className="notif-badge" />}
          </button>
          {notifOpen && (
            <div className="dropdown-menu notifications">
              <div className="dropdown-header row-between">
                <span>Notifications</span>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={markAllNotificationsRead}
                >
                  Mark all read
                </button>
              </div>
              {notifications.length === 0 && (
                <div className="dropdown-item muted">No notifications</div>
              )}
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`dropdown-item${n.read ? "" : " unread"}`}
                  onClick={() => markNotificationRead(n.id)}
                  role="button"
                  tabIndex={0}
                >
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{n.title}</div>
                  <div className="muted" style={{ fontSize: 12, whiteSpace: "normal" }}>
                    {n.message}
                  </div>
                  <button
                    type="button"
                    className="btn-ghost btn-sm"
                    style={{ marginTop: 4, padding: 0 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      dismissNotification(n.id);
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dropdown" ref={profileRef}>
          <button
            type="button"
            className="avatar"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="User menu"
            title={currentUser.name}
          >
            {initials}
          </button>
          {profileOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                {currentUser.name}
                <div className="muted" style={{ fontWeight: 400 }}>
                  {team?.name} · {currentUser.role}
                </div>
              </div>
              <div className="dropdown-divider" />
              <Link className="dropdown-item" to="/profile" onClick={() => setProfileOpen(false)}>
                Profile & Innovation Index
              </Link>
              <Link className="dropdown-item" to="/settings" onClick={() => setProfileOpen(false)}>
                Settings
              </Link>
              <div className="dropdown-divider" />
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  alert("Logout is simulated in this demo.");
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
