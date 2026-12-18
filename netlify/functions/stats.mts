import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { aggregateKeys, formatUtcDate } from "./_shared/analytics-codec.ts";

export function verifyBearerToken(authHeader: string | null, expectedSecret: string | undefined): {
  ok: boolean;
  status: number;
  error?: string;
} {
  if (!expectedSecret) {
    return {
      ok: false,
      status: 503,
      error: "STATS_SECRET is not configured in Netlify environment variables."
    };
  }
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  const provided = authHeader.slice(7).trim();
  if (!provided) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const a = crypto.createHash("sha256").update(provided).digest();
  const b = crypto.createHash("sha256").update(expectedSecret).digest();
  if (!crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  return { ok: true, status: 200 };
}

function buildDateWindow(days: number): string[] {
  const out: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400_000);
    out.push(formatUtcDate(d));
  }
  return out;
}

async function listKeysForDate(store: ReturnType<typeof getStore>, date: string): Promise<string[]> {
  const keys: string[] = [];
  for await (const page of store.list({ prefix: `v1/${date}/`, paginate: true })) {
    for (const blob of page.blobs) {
      keys.push(blob.key);
    }
  }
  return keys;
}

export default async (req: Request, context: Context) => {
  const auth = verifyBearerToken(req.headers.get("authorization"), Netlify.env.get("STATS_SECRET"));
  if (!auth.ok) {
    return Response.json(
      { error: auth.error },
      { status: auth.status, headers: { "cache-control": "no-store" } }
    );
  }

  const url = new URL(req.url);
  const rawDays = Number(url.searchParams.get("days") || "30");
  const days = [7, 30, 90].includes(rawDays) ? rawDays : 30;
  const dateRange = buildDateWindow(days);

  const isProd = context.deploy?.context === "production";
  const storeName = isProd ? "site-analytics" : "site-analytics-preview";
  const store = getStore({ name: storeName, consistency: "strong" });

  const allKeys: string[] = [];
  const batchSize = 10;
  for (let i = 0; i < dateRange.length; i += batchSize) {
    const slice = dateRange.slice(i, i + batchSize);
    const results = await Promise.all(slice.map((d) => listKeysForDate(store, d)));
    for (const list of results) {
      allKeys.push(...list);
    }
  }

  const aggregated = aggregateKeys(allKeys, dateRange);
  return Response.json(
    {
      ...aggregated,
      days,
      context: context.deploy?.context || "unknown",
      generatedAt: new Date().toISOString()
    },
    { headers: { "cache-control": "no-store" } }
  );
};

export const config: Config = {
  path: "/api/stats",
  method: "GET"
};
