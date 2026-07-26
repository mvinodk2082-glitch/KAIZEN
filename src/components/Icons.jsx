/**
 * Enterprise outline icons (Fluent / Azure style).
 * 16×16 viewBox, 1.5 stroke, currentColor — no emoji, no playful glyphs.
 */

const defaults = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

function Icon({ children, size = 16, className, title, ...rest }) {
  return (
    <svg
      {...defaults}
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function IconDashboard(props) {
  return (
    <Icon {...props}>
      <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="0.5" />
      <rect x="9" y="1.5" width="5.5" height="5.5" rx="0.5" />
      <rect x="1.5" y="9" width="5.5" height="5.5" rx="0.5" />
      <rect x="9" y="9" width="5.5" height="5.5" rx="0.5" />
    </Icon>
  );
}

export function IconList(props) {
  return (
    <Icon {...props}>
      <path d="M5 4h9.5M5 8h9.5M5 12h9.5" />
      <circle cx="2.5" cy="4" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="2.5" cy="8" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="2.5" cy="12" r="0.75" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function IconTable(props) {
  return (
    <Icon {...props}>
      <rect x="1.5" y="2" width="13" height="12" rx="1" />
      <path d="M1.5 5.5h13M1.5 9h13M6 5.5V14M10.5 5.5V14" />
    </Icon>
  );
}

export function IconPlus(props) {
  return (
    <Icon {...props}>
      <path d="M8 3v10M3 8h10" />
    </Icon>
  );
}

export function IconTrending(props) {
  return (
    <Icon {...props}>
      <path d="M2 12.5 6.2 8.3 8.8 10.9 14 5.5" />
      <path d="M10 5.5h4v4" />
    </Icon>
  );
}

export function IconChart(props) {
  return (
    <Icon {...props}>
      <path d="M2 13.5h12" />
      <path d="M4 13.5V7.5M8 13.5V4M12 13.5V9.5" />
    </Icon>
  );
}

export function IconTeams(props) {
  return (
    <Icon {...props}>
      <circle cx="6" cy="5.5" r="2" />
      <circle cx="11" cy="6.5" r="1.6" />
      <path d="M2 13c0-2.2 1.8-4 4-4s4 1.8 4 4" />
      <path d="M10.2 13c.3-1.5 1.5-2.7 3.1-2.9" />
    </Icon>
  );
}

export function IconUsers(props) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="5" r="2.5" />
      <path d="M2.5 13.5c0-2.8 2.5-5 5.5-5s5.5 2.2 5.5 5" />
    </Icon>
  );
}

export function IconSettings(props) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.1 3.1l1.1 1.1M11.8 11.8l1.1 1.1M12.9 3.1l-1.1 1.1M4.2 11.8l-1.1 1.1" />
    </Icon>
  );
}

export function IconSearch(props) {
  return (
    <Icon {...props}>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5 14 14" />
    </Icon>
  );
}

export function IconBell(props) {
  return (
    <Icon {...props}>
      <path d="M4 6.5a4 4 0 0 1 8 0c0 3.2 1.2 4.2 1.2 4.2H2.8S4 9.7 4 6.5Z" />
      <path d="M6.5 13a1.5 1.5 0 0 0 3 0" />
    </Icon>
  );
}

export function IconMenu(props) {
  return (
    <Icon {...props}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
    </Icon>
  );
}

export function IconPanelLeft(props) {
  return (
    <Icon {...props}>
      <rect x="1.5" y="2" width="13" height="12" rx="1" />
      <path d="M5.5 2v12" />
    </Icon>
  );
}

export function IconClose(props) {
  return (
    <Icon {...props}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </Icon>
  );
}

export function IconChevronRight(props) {
  return (
    <Icon {...props}>
      <path d="M6 3.5 10.5 8 6 12.5" />
    </Icon>
  );
}

export function IconChevronLeft(props) {
  return (
    <Icon {...props}>
      <path d="M10 3.5 5.5 8 10 12.5" />
    </Icon>
  );
}

export function IconLogoMark(props) {
  return (
    <Icon size={18} strokeWidth={1.75} {...props}>
      <path d="M3 12.5 6.5 3.5h2L12 12.5h-2.1l-.7-2H5.8l-.7 2H3Z" fill="currentColor" stroke="none" />
      <path d="M6.2 8.5h3.6" stroke="#fff" strokeWidth="1.25" />
    </Icon>
  );
}

export function IconHelp(props) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="6" />
      <path d="M6.2 6.2a1.8 1.8 0 1 1 2.5 1.6c-.6.4-1 1-1 1.7V10" />
      <circle cx="8" cy="12.2" r="0.6" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function IconShield(props) {
  return (
    <Icon {...props}>
      <path d="M8 1.8 13.5 4v4.2c0 3.2-2.2 5.6-5.5 6.5C4.7 13.8 2.5 11.4 2.5 8.2V4L8 1.8Z" />
      <path d="M5.5 8.2 7.2 9.9 10.8 6" />
    </Icon>
  );
}

export function IconInfo(props) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 7v4.5M8 5.2v.2" />
    </Icon>
  );
}

/** Map route keys to icons for the sidebar */
export const NAV_ICONS = {
  "/": IconDashboard,
  "/my-kaizens": IconList,
  "/all-kaizens": IconTable,
  "/submit": IconPlus,
  "/trending": IconTrending,
  "/analytics": IconChart,
  "/teams": IconTeams,
  "/users": IconUsers,
  "/settings": IconSettings,
  "/help": IconHelp,
};
