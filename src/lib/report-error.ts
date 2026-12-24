import { randomUUID } from "node:crypto";

/**
 * Tells Sentry about errors on the server, so we hear about a problem before an institute calls.
 * Only the kind of error, a short message and the place in the code are sent: no names, no form data, no addresses.
 */
const DSN = new URL("https://7a19fd8717579e9ee97abb6fcb0c0f53@o4512641489633280.ingest.de.sentry.io/4512656910909520");
const seen = new WeakSet<object>();
let sent = 0;
let hour = 0;

/** Database errors repeat the whole query with its values. Keep the last line, and hide anything in quotes, emails and long numbers. */
function clean(message: string): string {
  const last = message.split("\n").map((l) => l.trim()).filter(Boolean).at(-1) ?? "";
  return last.replace(/(["'`]).*?\1/g, "…").replace(/\S+@\S+/g, "…").replace(/\d{4,}/g, "…").slice(0, 200);
}

export async function reportError(error: unknown, where: string): Promise<void> {
  if (process.env.NODE_ENV !== "production" || !process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")) return;
  if (!(error instanceof Error) || seen.has(error)) return;
  seen.add(error);
  const now = Math.floor(Date.now() / 3600_000);
  if (now !== hour) { hour = now; sent = 0; }
  if (++sent > 30) return;
  const frames = (error.stack ?? "").split("\n").slice(1, 25).flatMap((l) => {
    const m = /at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/.exec(l.trim());
    return m ? [{ function: m[1] ?? "?", filename: m[2].replace(/^.*\/(?=\.next\/|node_modules\/)/, ""), lineno: Number(m[3]), colno: Number(m[4]), in_app: !m[2].includes("node_modules") }] : [];
  }).reverse();
  const id = randomUUID().replace(/-/g, "");
  const event = {
    event_id: id, timestamp: Date.now() / 1000, platform: "node", level: "error", environment: "production", transaction: where,
    tags: { where, code: String((error as { code?: unknown }).code ?? "none").slice(0, 40) },
    exception: { values: [{ type: error.name, value: clean(error.message), ...(frames.length ? { stacktrace: { frames } } : {}) }] },
  };
  const body = [{ event_id: id, sent_at: new Date().toISOString() }, { type: "event" }, event].map((x) => JSON.stringify(x)).join("\n");
  await fetch(`https://${DSN.host}/api${DSN.pathname}/envelope/`, {
    method: "POST", body, signal: AbortSignal.timeout(5000),
    headers: { "content-type": "application/x-sentry-envelope", "x-sentry-auth": `Sentry sentry_version=7, sentry_client=academydost/1.0, sentry_key=${DSN.username}` },
  }).catch(() => {});
}
