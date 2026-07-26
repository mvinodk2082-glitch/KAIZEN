/**
 * Pilot vs production feature gates (study: phased rollout / admin trust).
 * Set VITE_DEMO_MODE=false in production builds to hide unsafe demo controls.
 */
export const isDemoMode =
  import.meta.env.VITE_DEMO_MODE !== "false" &&
  import.meta.env.VITE_DEMO_MODE !== "0";

export const APP_VERSION = "2.0.0-pilot";
