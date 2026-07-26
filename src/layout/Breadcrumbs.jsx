import { Link, useLocation } from "react-router-dom";

const LABELS = {
  "": "Dashboard",
  "my-kaizens": "My Kaizens",
  "all-kaizens": "All Kaizens",
  submit: "Submit Kaizen",
  trending: "Trending Kaizens",
  analytics: "Analytics",
  teams: "Teams",
  users: "User Management",
  settings: "Settings",
  help: "Help & training",
  profile: "Profile",
  kaizens: "Kaizens",
};

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const parts = pathname.split("/").filter(Boolean);

  if (parts.length === 0) {
    return (
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <span>Home</span>
        <span className="sep">/</span>
        <span>Dashboard</span>
      </nav>
    );
  }

  const crumbs = [];
  let path = "";
  parts.forEach((part, i) => {
    path += `/${part}`;
    const isLast = i === parts.length - 1;
    const label =
      LABELS[part] ||
      (parts[i - 1] === "kaizens" ? part : part.replace(/-/g, " "));
    crumbs.push({ path, label, isLast });
  });

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {crumbs.map((c) => (
        <span key={c.path} style={{ display: "contents" }}>
          <span className="sep">/</span>
          {c.isLast ? <span>{c.label}</span> : <Link to={c.path}>{c.label}</Link>}
        </span>
      ))}
    </nav>
  );
}
