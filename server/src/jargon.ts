import glossaryJson from "./glossary.json" with { type: "json" };

/**
 * Fast-path jargon detection: deterministic lookup against a curated
 * glossary of ~200 common medical terms. Zero latency, zero API cost.
 * The Claude fallback pass (claude.ts) catches terms this misses.
 */

const glossary = new Map<string, string>(
  Object.entries(glossaryJson as Record<string, string>).map(([term, def]) => [
    term.toLowerCase(),
    def,
  ])
);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// One alternation over every term, longest-first so "pulmonary embolism"
// wins over "pulmonary". Optional trailing "s" catches simple plurals.
const matcher = new RegExp(
  `\\b(${[...glossary.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|")})s?\\b`,
  "gi"
);

export interface GlossaryHit {
  term: string;
  explanation: string;
}

/** Find glossary terms in a caption. Deduped, in order of appearance. */
export function findGlossaryTerms(text: string): GlossaryHit[] {
  const hits: GlossaryHit[] = [];
  const seen = new Set<string>();
  for (const match of text.matchAll(matcher)) {
    const canonical = match[1].toLowerCase();
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    const explanation = glossary.get(canonical);
    if (explanation) hits.push({ term: match[1], explanation });
  }
  return hits;
}

export function isInGlossary(term: string): boolean {
  return glossary.has(term.toLowerCase().replace(/s$/, "")) ||
    glossary.has(term.toLowerCase());
}
