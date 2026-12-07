/**
 * Turns a "where to go next" value from a URL or form into a same-site path, or the fallback.
 * Used wherever we redirect after sign-in, so nobody can be sent to another site.
 * No imports, so it works on the server, in middleware and in plain scripts.
 */
const BASE = "https://app.invalid";

// Control characters (tab, CR, LF… browsers silently drop some of these), backslashes (browsers treat "\" like "/").
const BAD = /[\u0000-\u001f\u007f-\u009f\\]/;

export function safeInternalPath(raw: unknown, fallback = "/"): string {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2000) return fallback;
  // Must be a path on this site: one leading "/", not "//".
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  // Check the raw text and its decoded forms (a couple of layers, in case something decodes it later).
  let text = raw;
  for (let i = 0; i < 3; i++) {
    if (BAD.test(text) || text.startsWith("//")) return fallback;
    let next: string;
    try {
      next = decodeURIComponent(text);
    } catch {
      return fallback; // malformed escape
    }
    if (next === text) break;
    text = next;
    if (!text.startsWith("/")) return fallback;
  }
  if (BAD.test(text) || text.startsWith("//")) return fallback;
  // No "." or ".." path segments (the URL parser collapses them, e.g. "/.//x" becomes "//x").
  if (text.split(/[?#]/)[0].split("/").some((seg) => seg === "." || seg === "..")) return fallback;
  // Finally let the URL parser have the last word: it must stay on our (fixed) origin.
  let u: URL;
  try {
    u = new URL(raw, BASE);
  } catch {
    return fallback;
  }
  if (u.origin !== BASE) return fallback;
  const out = u.pathname + u.search + u.hash;
  // Check what we actually return, after the parser's normalising.
  if (!out.startsWith("/") || out.startsWith("//") || BAD.test(out)) return fallback;
  return out;
}
