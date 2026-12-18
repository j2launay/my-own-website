import type { Context } from "@netlify/functions";
import staticPublications from "../../data/publications.json" with { type: "json" };

export interface PublicationRecord {
  id: string;
  title: string;
  authors: Array<{ name: string; url?: string }>;
  year: number;
  venue: string;
  venueShort: string;
  type: "preprint" | "journal" | "conference" | "workshop" | "thesis";
  featured: boolean;
  image: string | null;
  doi: string | null;
  openalexId: string | null;
  fallbackCitations: number;
  abstract: string;
  bibtex: string;
  links: Array<{ label: string; url: string; kind: string }>;
}

interface OpenAlexWork {
  id: string;
  cited_by_count?: number;
  abstract_inverted_index?: Record<string, number[]> | null;
}

const MAILTO = "jdelaunay.ai@gmail.com";

export function reconstructAbstract(inv: Record<string, number[]> | null | undefined): string | null {
  if (!inv || typeof inv !== "object") return null;
  const words: string[] = [];
  for (const [word, positions] of Object.entries(inv)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  const text = words.filter(Boolean).join(" ").replace(/\\emph\{([^}]+)\}/g, "$1").trim();
  return text || null;
}

export function computeHIndex(citationCounts: number[]): number {
  const sorted = [...citationCounts].sort((a, b) => b - a);
  let h = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i] >= i + 1) {
      h = i + 1;
    } else {
      break;
    }
  }
  return h;
}

async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": `JulienDelaunayWebsite/2.0 (mailto:${MAILTO})`
      }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function enrichPublications(
  baseList: PublicationRecord[] = staticPublications as PublicationRecord[]
) {
  const openalexIds = baseList
    .map((p) => p.openalexId)
    .filter((id): id is string => Boolean(id));

  const workMap = new Map<string, OpenAlexWork>();
  let liveHits = 0;

  if (openalexIds.length > 0) {
    const batchUrl = `https://api.openalex.org/works?filter=openalex:${openalexIds.join("|")}&per-page=50&select=id,cited_by_count,abstract_inverted_index&mailto=${MAILTO}`;
    const batchData = await fetchJsonWithTimeout(batchUrl, 6500);
    if (batchData && Array.isArray(batchData.results)) {
      for (const work of batchData.results as OpenAlexWork[]) {
        const shortId = work.id?.replace("https://openalex.org/", "");
        if (shortId) {
          workMap.set(shortId, work);
          liveHits++;
        }
      }
    }

    const missingIds = openalexIds.filter((id) => !workMap.has(id));
    if (missingIds.length > 0 && missingIds.length <= 5) {
      const lookups = await Promise.all(
        missingIds.map((id) =>
          fetchJsonWithTimeout(
            `https://api.openalex.org/works/${id}?select=id,cited_by_count,abstract_inverted_index&mailto=${MAILTO}`,
            4000
          )
        )
      );
      for (const work of lookups) {
        if (work && work.id) {
          const shortId = String(work.id).replace("https://openalex.org/", "");
          workMap.set(shortId, work);
          liveHits++;
        }
      }
    }
  }

  const papers = baseList
    .map((pub) => {
      const oa = pub.openalexId ? workMap.get(pub.openalexId) : undefined;
      const citationCount =
        typeof oa?.cited_by_count === "number" ? oa.cited_by_count : pub.fallbackCitations || 0;
      const reconstructed = reconstructAbstract(oa?.abstract_inverted_index);
      return {
        ...pub,
        citationCount,
        abstract: pub.abstract || reconstructed || "",
        citationSource: oa ? "OpenAlex" : "Fallback"
      };
    })
    .sort((a, b) => (b.year || 0) - (a.year || 0));

  const counts = papers.map((p) => p.citationCount);
  const totalCitations = counts.reduce((sum, n) => sum + n, 0);
  const hIndex = computeHIndex(counts);

  return {
    metrics: {
      totalCitations,
      hIndex,
      totalPapers: papers.length,
      source: liveHits > 0 ? "OpenAlex" : "Static fallback",
      updatedAt: new Date().toISOString()
    },
    papers
  };
}

export default async (_req: Request, _context: Context) => {
  const payload = await enrichPublications();
  return Response.json(payload, {
    headers: {
      "cache-control": "public, s-maxage=3600, max-age=600"
    }
  });
};
