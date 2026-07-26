const KEY = "kaizen-adoption-metrics";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function trackEvent(name, payload = {}) {
  const data = read();
  const events = Array.isArray(data.events) ? data.events : [];
  events.unshift({
    name,
    at: new Date().toISOString(),
    ...payload,
  });
  data.events = events.slice(0, 200);
  data.counts = data.counts || {};
  data.counts[name] = (data.counts[name] || 0) + 1;
  write(data);
  return data;
}

export function getAdoptionSummary() {
  const data = read();
  const counts = data.counts || {};
  const feedback = (data.events || []).filter((e) => e.name === "page_feedback");
  const easy = feedback.filter((e) => e.rating === "easy").length;
  const hard = feedback.filter((e) => e.rating === "hard").length;
  return {
    tourCompleted: !!counts.tour_completed,
    tourStarts: counts.tour_started || 0,
    helpViews: counts.help_view || 0,
    feedbackEasy: easy,
    feedbackHard: hard,
    feedbackTotal: feedback.length,
    tipDismissals: counts.tip_dismissed || 0,
    events: data.events || [],
  };
}

export function clearAdoptionMetrics() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
