// Cloudflare Worker: a tiny proxy so Fic Shelf can read ONE AO3 work page you ask for.
// It only accepts https://archiveofourown.org/works/<id> (optionally ?view_adult=true).
// Set ALLOWED_ORIGIN to your GitHub Pages address, e.g. "https://yourname.github.io".
const ALLOWED_ORIGIN = "*";

export default {
  async fetch(req) {
    const cors = { "access-control-allow-origin": ALLOWED_ORIGIN };
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: { ...cors, "access-control-allow-methods": "GET", "access-control-allow-headers": "*" } });
    }
    const target = new URL(req.url).searchParams.get("url") || "";
    if (!/^https:\/\/archiveofourown\.org\/works\/\d+(\?view_adult=true)?$/.test(target)) {
      return new Response("Only single AO3 work pages are allowed", { status: 400, headers: cors });
    }
    const r = await fetch(target, {
      headers: { "user-agent": "FicShelf personal tracker (one page, user-initiated)" },
      cf: { cacheTtl: 3600, cacheEverything: true },
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, "content-type": "text/html; charset=utf-8" } });
  },
};
