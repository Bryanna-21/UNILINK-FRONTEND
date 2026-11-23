// A tiny in-page channel: the live connection publishes, the bell badge and the Notifications page subscribe.
// One broken listener never stops the others.
const listeners = new Map();

export function subscribe(event, fn) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(fn);
  return () => listeners.get(event)?.delete(fn);
}

export function publish(event, payload) {
  for (const fn of [...(listeners.get(event) || [])]) {
    try {
      fn(payload);
    } catch (error) {
      console.error("live listener failed:", error && error.message);
    }
  }
}
