// The "coming soon" list the server sends (GET /api/config -> comingSoon). Cleans whatever arrived, so a bad entry can
// never break the page. Plain text only. Unit-tested in utils/__tests__/comingSoon.test.js.
export function cleanComingSoon(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 60) : "";
    if (!title) continue;
    out.push({
      key: typeof raw.key === "string" && raw.key ? raw.key.slice(0, 32) : title.slice(0, 32),
      title,
      description: typeof raw.description === "string" ? raw.description.trim().slice(0, 200) : "",
      icon: typeof raw.icon === "string" ? raw.icon.slice(0, 32) : "",
      eta: typeof raw.eta === "string" && raw.eta.trim() ? raw.eta.trim().slice(0, 30) : null,
    });
    if (out.length >= 12) break;
  }
  return out;
}
