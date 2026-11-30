/**
 * Prohibited / unlawful keyword screening for adult discovery catalogs.
 * Patterns are lowercase substring checks. Expand via ProhibitedTerm table.
 */

export type ProhibitedMatch = {
  hit: boolean;
  reason?: string;
  severity?: "block" | "review";
  pattern?: string;
};

const BUILTIN: { pattern: string; label: string; severity: "block" | "review" }[] = [
  { pattern: "child", label: "Minor-related term", severity: "block" },
  { pattern: "underage", label: "Minor-related term", severity: "block" },
  { pattern: "minor", label: "Minor-related term", severity: "block" },
  { pattern: "teen under", label: "Minor-related term", severity: "block" },
  { pattern: "lolita", label: "Minor-coded term", severity: "block" },
  { pattern: "preteen", label: "Minor-related term", severity: "block" },
  { pattern: "schoolgirl under", label: "Minor-related term", severity: "block" },
  { pattern: "nonconsensual", label: "Non-consent term", severity: "block" },
  { pattern: "non-consent", label: "Non-consent term", severity: "block" },
  { pattern: "revenge porn", label: "Non-consensual imagery term", severity: "block" },
  { pattern: "csam", label: "Illegal abuse material term", severity: "block" },
];

export function screenKeywordPhrase(
  phrase: string,
  extra: { pattern: string; label: string; severity: string }[] = [],
): ProhibitedMatch {
  const hay = phrase.trim().toLowerCase();
  if (!hay) return { hit: false };

  const catalog = [
    ...BUILTIN,
    ...extra.map((e) => ({
      pattern: e.pattern.toLowerCase(),
      label: e.label,
      severity: (e.severity === "review" ? "review" : "block") as "block" | "review",
    })),
  ];

  for (const rule of catalog) {
    if (hay.includes(rule.pattern.toLowerCase())) {
      return {
        hit: true,
        reason: rule.label,
        severity: rule.severity,
        pattern: rule.pattern,
      };
    }
  }
  return { hit: false };
}

export function slugifyKeyword(label: string) {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
