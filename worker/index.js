// UniLink edge Worker. Cloudflare serves the website's files itself; only /api/* and /socket.io/* reach this code
// (see run_worker_first in wrangler.jsonc). It forwards them to the UniLink server so phones and browsers only need to
// reach Cloudflare's own network, which every ISP we tested can reach.
// The real caller's address and a shared secret go along so the server's per-address rate limits still see each person
// separately (see the server's edgeClientIp middleware).
const DEFAULT_BACKEND = "https://unilink-backend-1.onrender.com";

export default {
  async fetch(request, env) {
    // Setup check: reports only WHETHER the secret exists and the NAMES of the variables, never a value.
    if (new URL(request.url).pathname === "/api/_edge") {
      return new Response(JSON.stringify({ secretPresent: Boolean(env.EDGE_PROXY_SECRET), variableNames: Object.keys(env).sort() }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" },
      });
    }
    if (!env.EDGE_PROXY_SECRET) {
      // Fail closed: without the secret the server would see one address for everybody and throttle the whole campus.
      return new Response(JSON.stringify({ status: "error", message: "Service is being set up. Please try again shortly." }), {
        status: 503,
        headers: { "content-type": "application/json" },
      });
    }
    const incoming = new URL(request.url);
    const target = (env.BACKEND_ORIGIN || DEFAULT_BACKEND).replace(/\/+$/, "") + incoming.pathname + incoming.search;

    const upstream = new Request(target, request);
    // Never trust these two from the caller; set them ourselves.
    upstream.headers.delete("x-unilink-client-ip");
    upstream.headers.delete("x-unilink-edge-secret");
    upstream.headers.set("x-unilink-edge-secret", env.EDGE_PROXY_SECRET);
    const clientIp = request.headers.get("cf-connecting-ip");
    if (clientIp) upstream.headers.set("x-unilink-client-ip", clientIp);

    return fetch(upstream);
  },
};
