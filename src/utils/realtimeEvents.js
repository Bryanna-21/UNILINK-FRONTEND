// Pure rules for the live events the server sends over Socket.IO (the same rules as the app's utils/realtimeEvents.ts).
// Everything that arrives is treated as untrusted and cleaned here, so a malformed or hostile event can never crash the
// page, show markup, or send the person somewhere unexpected. Unit-tested in utils/__tests__/realtimeEvents.test.js.

const ID = /^[A-Za-z0-9_-]{6,64}$/;
const CATEGORIES = ["all", "followers", "activity", "mentions", "updates"];
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// Plain one-line text, control characters removed, capped.
function text(value, max) {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001F\u007F\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function count(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(Math.floor(value), 9999) : 0;
}

export function parseNotificationEvent(raw) {
  if (!isObject(raw)) return null;
  const type = text(raw.type, 40);
  const title = text(raw.title, 140);
  if (!type || !title) return null;
  return {
    id: typeof raw.id === "string" && ID.test(raw.id) ? raw.id : null,
    type,
    category: CATEGORIES.includes(raw.category) ? raw.category : "",
    title,
    message: text(raw.message, 240),
    link: typeof raw.link === "string" && raw.link.startsWith("/") && !raw.link.startsWith("//") ? raw.link.slice(0, 200) : "",
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 40) : "",
    actorName: text(raw.actorName, 80) || null,
    actorAvatarUrl: typeof raw.actorAvatarUrl === "string" && /^https:\/\//i.test(raw.actorAvatarUrl) ? raw.actorAvatarUrl.slice(0, 500) : null,
  };
}

export function parseCountEvent(raw) {
  if (!isObject(raw) || !isObject(raw.counts)) return null;
  const counts = {};
  for (const key of CATEGORIES) counts[key] = count(raw.counts[key]);
  return { unreadCount: raw.unreadCount === undefined ? counts.all : count(raw.unreadCount), counts };
}

export function parseMessageEvent(raw) {
  if (!isObject(raw)) return null;
  const { conversationId, messageId, senderId } = raw;
  if (![conversationId, messageId, senderId].every((v) => typeof v === "string" && ID.test(v))) return null;
  return { conversationId, messageId, senderId, preview: text(raw.preview, 120), createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 40) : "" };
}

// What a toast says. The person who did it is named once.
export function copyForNotification(n) {
  return { title: n.actorName && !n.title.includes(n.actorName) ? `${n.actorName}: ${n.title}` : n.title, body: n.message };
}
export function copyForMessage(m) {
  return { title: "New message", body: m.preview || "You have a new message." };
}

// No toast for a message while its own conversation is open.
export function isInThread(pathname, conversationId) {
  return typeof pathname === "string" && pathname.replace(/\/+$/, "") === `/messages/${conversationId}`;
}
