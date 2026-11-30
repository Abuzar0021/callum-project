/**
 * Semrush adapter.
 *
 * Live mode: only when SEMRUSH_API_KEY is set. Calls Semrush phrase_these.
 * Demo mode: returns clearly labeled synthetic metrics. Never claims a live
 * Semrush success when the key is missing.
 */

export type SemrushMode = "live" | "demo";

export type KeywordMetrics = {
  phrase: string;
  countryCode: string;
  searchVolume: number | null;
  cpc: number | null;
  competition: number | null;
  difficulty: number | null;
  mode: SemrushMode;
  provider: "semrush" | "callum-demo";
  rawError?: string;
};

export type SemrushLookupResult = {
  mode: SemrushMode;
  metrics: KeywordMetrics[];
  message: string;
};

const DEMO_SEED: Record<
  string,
  { volume: number; cpc: number; competition: number; difficulty: number }
> = {
  "editorial adult video": { volume: 2400, cpc: 1.2, competition: 0.42, difficulty: 38 },
  "studio adult film": { volume: 1800, cpc: 1.05, competition: 0.51, difficulty: 44 },
  "independent adult creators": { volume: 990, cpc: 0.88, competition: 0.33, difficulty: 29 },
  "slow burn adult": { volume: 720, cpc: 0.74, competition: 0.28, difficulty: 24 },
  "natural light adult video": { volume: 540, cpc: 0.61, competition: 0.22, difficulty: 21 },
};

export function getSemrushMode(): SemrushMode {
  return process.env.SEMRUSH_API_KEY?.trim() ? "live" : "demo";
}

export function hasSemrushCredentials(): boolean {
  return Boolean(process.env.SEMRUSH_API_KEY?.trim());
}

function demoMetrics(phrase: string, countryCode: string): KeywordMetrics {
  const key = phrase.trim().toLowerCase();
  const seeded = DEMO_SEED[key];
  if (seeded) {
    return {
      phrase,
      countryCode,
      searchVolume: seeded.volume,
      cpc: seeded.cpc,
      competition: seeded.competition,
      difficulty: seeded.difficulty,
      mode: "demo",
      provider: "callum-demo",
    };
  }

  // Deterministic pseudo metrics for unlabeled phrases (demo only).
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  const volume = 80 + (hash % 2400);
  const competition = Number((((hash % 90) + 5) / 100).toFixed(2));
  const difficulty = 12 + (hash % 70);
  const cpc = Number((0.35 + (hash % 180) / 100).toFixed(2));
  return {
    phrase,
    countryCode,
    searchVolume: volume,
    cpc,
    competition,
    difficulty,
    mode: "demo",
    provider: "callum-demo",
  };
}

async function livePhraseThese(
  phrases: string[],
  countryCode: string,
): Promise<KeywordMetrics[]> {
  const key = process.env.SEMRUSH_API_KEY!.trim();
  const database = countryCode.toLowerCase();
  const results: KeywordMetrics[] = [];

  // Semrush phrase_these accepts pipe-separated phrases.
  const chunkSize = 10;
  for (let i = 0; i < phrases.length; i += chunkSize) {
    const chunk = phrases.slice(i, i + chunkSize);
    const url = new URL("https://api.semrush.com/");
    url.searchParams.set("type", "phrase_these");
    url.searchParams.set("key", key);
    url.searchParams.set("export_columns", "Ph,Nq,Cp,Co,Kd");
    url.searchParams.set("database", database);
    url.searchParams.set("phrase", chunk.join(";"));

    const res = await fetch(url.toString(), { method: "GET", cache: "no-store" });
    const text = await res.text();

    if (!res.ok || text.startsWith("ERROR")) {
      for (const phrase of chunk) {
        results.push({
          phrase,
          countryCode: database,
          searchVolume: null,
          cpc: null,
          competition: null,
          difficulty: null,
          mode: "live",
          provider: "semrush",
          rawError: text.slice(0, 240) || `HTTP ${res.status}`,
        });
      }
      continue;
    }

    const lines = text.trim().split("\n").filter(Boolean);
    // First line is header when successful.
    const rows = lines.slice(1);
    const byPhrase = new Map<string, KeywordMetrics>();
    for (const row of rows) {
      const [Ph, Nq, Cp, Co, Kd] = row.split(";");
      if (!Ph) continue;
      byPhrase.set(Ph.toLowerCase(), {
        phrase: Ph,
        countryCode: database,
        searchVolume: Nq ? Number(Nq) : null,
        cpc: Cp ? Number(Cp) : null,
        competition: Co ? Number(Co) : null,
        difficulty: Kd ? Number(Kd) : null,
        mode: "live",
        provider: "semrush",
      });
    }

    for (const phrase of chunk) {
      results.push(
        byPhrase.get(phrase.toLowerCase()) ?? {
          phrase,
          countryCode: database,
          searchVolume: null,
          cpc: null,
          competition: null,
          difficulty: null,
          mode: "live",
          provider: "semrush",
          rawError: "Phrase not returned by Semrush",
        },
      );
    }
  }

  return results;
}

export async function lookupKeywordMetrics(
  phrases: string[],
  countryCode = "us",
): Promise<SemrushLookupResult> {
  const cleaned = phrases.map((p) => p.trim()).filter(Boolean);
  if (!cleaned.length) {
    return {
      mode: getSemrushMode(),
      metrics: [],
      message: "No phrases provided.",
    };
  }

  if (!hasSemrushCredentials()) {
    return {
      mode: "demo",
      metrics: cleaned.map((p) => demoMetrics(p, countryCode)),
      message:
        "Demo mode: SEMRUSH_API_KEY is not set. Metrics are synthetic labels for UI testing, not live Semrush data.",
    };
  }

  try {
    const metrics = await livePhraseThese(cleaned, countryCode);
    const failed = metrics.filter((m) => m.rawError).length;
    return {
      mode: "live",
      metrics,
      message:
        failed > 0
          ? `Live Semrush lookup finished with ${failed} phrase error(s).`
          : "Live Semrush lookup succeeded.",
    };
  } catch (err) {
    return {
      mode: "live",
      metrics: cleaned.map((phrase) => ({
        phrase,
        countryCode,
        searchVolume: null,
        cpc: null,
        competition: null,
        difficulty: null,
        mode: "live" as const,
        provider: "semrush" as const,
        rawError: err instanceof Error ? err.message : "Semrush request failed",
      })),
      message: "Live Semrush request failed. No demo metrics were substituted.",
    };
  }
}
