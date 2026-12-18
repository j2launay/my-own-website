import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import {
  buildAnalyticsKey,
  detectDevice,
  extractReferrerDomain,
  formatUtcDate
} from "./_shared/analytics-codec.ts";

const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|pingdom|uptime|wget|curl|python-requests/i;

function computeVisitorHash(ip: string, ua: string, date: string, salt: string): string {
  return crypto
    .createHash("sha256")
    .update(`${ip}|${ua}|${date}|${salt}`)
    .digest("hex")
    .slice(0, 8);
}

export default async (req: Request, context: Context) => {
  const ua = req.headers.get("user-agent") || "";
  if (BOT_RE.test(ua)) {
    return new Response(null, { status: 204 });
  }

  let body: {
    path?: string;
    event?: string;
    label?: string;
    referrer?: string;
    screenWidth?: number;
  } = {};

  try {
    const raw = await req.text();
    if (raw) {
      body = JSON.parse(raw);
    }
  } catch {
    return new Response("Invalid payload", { status: 400 });
  }

  const now = new Date();
  const date = formatUtcDate(now);
  const tsMs = now.getTime();
  const rand = crypto.randomBytes(3).toString("hex");

  const rawPath = typeof body.path === "string" && body.path.startsWith("/") ? body.path : "/";
  const cleanPath = rawPath.split("?")[0].slice(0, 64) || "/";
  const event = typeof body.event === "string" && /^[a-z0-9_]{1,24}$/i.test(body.event)
    ? body.event.toLowerCase()
    : "pageview";
  const label = typeof body.label === "string" ? body.label.slice(0, 48) : "-";

  const country = context.geo?.country?.code || "XX";
  const city = context.geo?.city || "Unknown";
  const ip = context.ip || "0.0.0.0";
  const salt = Netlify.env.get("STATS_SECRET") || "public-daily-salt";
  const visitorHash = computeVisitorHash(ip, ua, date, salt);
  const referrer = extractReferrerDomain(body.referrer);
  const device = detectDevice(ua, body.screenWidth);

  const key = buildAnalyticsKey({
    date,
    tsMs,
    rand,
    event,
    country,
    city,
    path: cleanPath,
    referrer,
    device,
    visitorHash,
    label
  });

  const isProd = context.deploy?.context === "production";
  const storeName = isProd ? "site-analytics" : "site-analytics-preview";

  const writePromise = (async () => {
    try {
      const store = getStore(storeName);
      await store.set(key, "1");
    } catch (err) {
      console.error("Analytics blob write failed:", err);
    }
  })();

  if (typeof context.waitUntil === "function") {
    context.waitUntil(writePromise);
  } else {
    await writePromise;
  }

  return new Response(null, {
    status: 204,
    headers: { "cache-control": "no-store" }
  });
};

export const config: Config = {
  path: "/api/track",
  method: "POST"
};
