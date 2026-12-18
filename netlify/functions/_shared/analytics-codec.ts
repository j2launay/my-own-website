export interface AnalyticsKeyFields {
  date: string;
  tsMs: number;
  rand: string;
  event: string;
  country: string;
  city: string;
  path: string;
  referrer: string;
  device: "mobile" | "tablet" | "desktop";
  visitorHash: string;
  label: string;
}

const VALID_DEVICES = new Set(["mobile", "tablet", "desktop"]);

export function encodeSegment(value: string, maxLen = 48): string {
  const cleaned = String(value || "")
    .trim()
    .slice(0, maxLen);
  if (!cleaned) return "-";
  return encodeURIComponent(cleaned).replace(/~/g, "%7E");
}

export function decodeSegment(segment: string): string {
  if (!segment || segment === "-") return "";
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function buildAnalyticsKey(fields: AnalyticsKeyFields): string {
  const date = fields.date.slice(0, 10);
  const idPart = `${fields.tsMs}-${fields.rand}`;
  const parts = [
    idPart,
    encodeSegment(fields.event || "pageview", 24),
    encodeSegment((fields.country || "XX").toUpperCase(), 8),
    encodeSegment(fields.city || "Unknown", 40),
    encodeSegment(fields.path || "/", 64),
    encodeSegment(fields.referrer || "direct", 64),
    VALID_DEVICES.has(fields.device) ? fields.device : "desktop",
    encodeSegment(fields.visitorHash || "00000000", 12),
    encodeSegment(fields.label || "-", 48)
  ];
  return `v1/${date}/${parts.join("~")}`;
}

export function parseAnalyticsKey(key: string): AnalyticsKeyFields | null {
  if (!key || !key.startsWith("v1/")) return null;
  const firstSlash = key.indexOf("/");
  const secondSlash = key.indexOf("/", firstSlash + 1);
  if (secondSlash === -1) return null;

  const date = key.slice(firstSlash + 1, secondSlash);
  const rest = key.slice(secondSlash + 1);
  const parts = rest.split("~");
  if (parts.length < 8) return null;

  const [idPart, eventSeg, countrySeg, citySeg, pathSeg, refSeg, deviceSeg, hashSeg, labelSeg = "-"] = parts;
  const [tsRaw, rand = ""] = idPart.split("-");
  const tsMs = Number(tsRaw) || 0;
  const device = VALID_DEVICES.has(deviceSeg) ? (deviceSeg as "mobile" | "tablet" | "desktop") : "desktop";

  return {
    date,
    tsMs,
    rand,
    event: decodeSegment(eventSeg) || "pageview",
    country: decodeSegment(countrySeg) || "XX",
    city: decodeSegment(citySeg) || "Unknown",
    path: decodeSegment(pathSeg) || "/",
    referrer: decodeSegment(refSeg) || "direct",
    device,
    visitorHash: decodeSegment(hashSeg) || "00000000",
    label: decodeSegment(labelSeg)
  };
}

export function extractReferrerDomain(rawReferrer: string | undefined | null, siteHost = "julien-delaunay.netlify.app"): string {
  if (!rawReferrer) return "direct";
  try {
    const parsed = new URL(rawReferrer);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === siteHost || host === "localhost" || host === "127.0.0.1") {
      return "direct";
    }
    return host;
  } catch {
    return "direct";
  }
}

export function detectDevice(userAgent: string, screenWidth?: number): "mobile" | "tablet" | "desktop" {
  const ua = (userAgent || "").toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return "tablet";
  }
  if (/mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    return "mobile";
  }
  if (typeof screenWidth === "number" && screenWidth > 0) {
    if (screenWidth < 640) return "mobile";
    if (screenWidth < 1024) return "tablet";
  }
  return "desktop";
}

export function formatUtcDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function aggregateKeys(keys: string[], dateRange: string[]) {
  const dailyMap = new Map<string, { pageviews: number; visitors: Set<string> }>();
  for (const d of dateRange) {
    dailyMap.set(d, { pageviews: 0, visitors: new Set() });
  }

  const allVisitors = new Set<string>();
  const countriesMap = new Map<string, number>();
  const citiesMap = new Map<string, { city: string; country: string; count: number }>();
  const referrersMap = new Map<string, number>();
  const pagesMap = new Map<string, number>();
  const eventsMap = new Map<string, { event: string; label: string; count: number }>();
  const devices = { desktop: 0, mobile: 0, tablet: 0 };

  let totalPageviews = 0;
  let totalEvents = 0;
  let cvDownloads = 0;
  let demoInteractions = 0;
  let bibtexCopies = 0;
  let llmCopies = 0;

  for (const key of keys) {
    const parsed = parseAnalyticsKey(key);
    if (!parsed) continue;

    if (parsed.event === "pageview") {
      totalPageviews++;
      allVisitors.add(parsed.visitorHash);

      const dayBucket = dailyMap.get(parsed.date) || { pageviews: 0, visitors: new Set<string>() };
      dayBucket.pageviews++;
      dayBucket.visitors.add(parsed.visitorHash);
      dailyMap.set(parsed.date, dayBucket);

      countriesMap.set(parsed.country, (countriesMap.get(parsed.country) || 0) + 1);

      const cityKey = `${parsed.city}|${parsed.country}`;
      const existingCity = citiesMap.get(cityKey) || { city: parsed.city, country: parsed.country, count: 0 };
      existingCity.count++;
      citiesMap.set(cityKey, existingCity);

      referrersMap.set(parsed.referrer, (referrersMap.get(parsed.referrer) || 0) + 1);
      pagesMap.set(parsed.path, (pagesMap.get(parsed.path) || 0) + 1);
      devices[parsed.device]++;
    } else {
      totalEvents++;
      if (parsed.event === "cv_download") cvDownloads++;
      else if (parsed.event === "demo_interact") demoInteractions++;
      else if (parsed.event === "bibtex_copy") bibtexCopies++;
      else if (parsed.event === "copy_llm") llmCopies++;

      const evtKey = `${parsed.event}|${parsed.label}`;
      const existingEvt = eventsMap.get(evtKey) || { event: parsed.event, label: parsed.label || "-", count: 0 };
      existingEvt.count++;
      eventsMap.set(evtKey, existingEvt);
    }
  }

  return {
    summary: {
      totalPageviews,
      uniqueVisitors: allVisitors.size,
      totalEvents,
      cvDownloads,
      demoInteractions,
      bibtexCopies,
      llmCopies
    },
    daily: dateRange.map((date) => {
      const b = dailyMap.get(date);
      return {
        date,
        pageviews: b ? b.pageviews : 0,
        uniqueVisitors: b ? b.visitors.size : 0
      };
    }),
    countries: Array.from(countriesMap.entries())
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20),
    cities: Array.from(citiesMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 15),
    referrers: Array.from(referrersMap.entries())
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15),
    pages: Array.from(pagesMap.entries())
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15),
    events: Array.from(eventsMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 20),
    devices
  };
}
