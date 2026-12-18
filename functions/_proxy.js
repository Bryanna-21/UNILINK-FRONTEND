// Cloudflare Pages Function helper: forwards /api/* and /socket.io/* to the UniLink server.
// Phones and browsers then talk to Cloudflare's own network, which every ISP we tested can reach, and Cloudflare talks to
// the server. The real caller's address and a shared secret go along so the server's per-address rate limits still see
// each person separately (see the server's edgeClientIp middleware).
const DEFAULT_BACKEND = "https://unilink-backend-1.onrender.com";

export async function proxyToBackend({ request, env }) {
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
}
