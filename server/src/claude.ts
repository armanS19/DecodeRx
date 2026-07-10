import Anthropic from "@anthropic-ai/sdk";

/**
 * LLM fallback jargon detection.
 *
 * The glossary is the fast path; this pass catches medical jargon the
 * glossary doesn't cover. It runs asynchronously after the caption (and any
 * glossary hits) are already on screen — it never blocks rendering.
 *
 * Cost controls:
 *  - the prompt is just the new sentence, never transcript history
 *  - structured output keeps responses tiny and guaranteed-parseable
 *  - explanations are cached per term, so a term is explained by the
 *    LLM at most once per server process
 */

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const CLAUDE_MODEL = process.env.CLAUDE_MODEL ?? "claude-haiku-4-5-20251001";

export const llmFallbackEnabled = Boolean(ANTHROPIC_API_KEY);

const client = llmFallbackEnabled ? new Anthropic() : null;

export interface LlmJargonHit {
  term: string;
  explanation: string;
}

/** term (lowercase) -> explanation, filled by previous LLM calls */
const explanationCache = new Map<string, string>();

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function appearsIn(text: string, term: string): boolean {
  return new RegExp(`\\b${escapeRegExp(term)}\\b`, "i").test(text);
}

/** Terms already explained by the LLM earlier that appear in this text. */
export function findCachedLlmTerms(text: string): LlmJargonHit[] {
  const hits: LlmJargonHit[] = [];
  for (const [term, explanation] of explanationCache) {
    if (appearsIn(text, term)) hits.push({ term, explanation });
  }
  return hits;
}

const SYSTEM_PROMPT =
  "You spot medical jargon in one sentence spoken during a medical " +
  "appointment and translate it for the patient. Flag only genuinely " +
  "technical medical terms (conditions, procedures, medications, anatomy, " +
  "clinical shorthand) — never everyday words. For each term, write one " +
  "short plain-English sentence a worried patient would instantly " +
  "understand. Copy each term exactly as it appears in the sentence. If " +
  "there is no medical jargon, return an empty list.";

const OUTPUT_SCHEMA = {
  type: "object" as const,
  properties: {
    terms: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          term: { type: "string" as const },
          explanation: { type: "string" as const },
        },
        required: ["term", "explanation"],
        additionalProperties: false,
      },
    },
  },
  required: ["terms"],
  additionalProperties: false,
};

/**
 * Ask Claude to find jargon in a single sentence. Returns only terms that
 * actually appear verbatim in the text (so the UI can underline them).
 * Failures degrade gracefully to "no extra terms" — captions are unaffected.
 */
export async function detectJargonWithClaude(
  sentence: string
): Promise<LlmJargonHit[]> {
  if (!client) return [];
  try {
    const response = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      output_config: { format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
      messages: [{ role: "user", content: sentence }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") return [];
    const parsed = JSON.parse(textBlock.text) as { terms?: LlmJargonHit[] };

    const hits: LlmJargonHit[] = [];
    for (const hit of parsed.terms ?? []) {
      if (!hit.term || !hit.explanation) continue;
      if (!appearsIn(sentence, hit.term)) continue;
      explanationCache.set(hit.term.toLowerCase(), hit.explanation);
      hits.push(hit);
    }
    return hits;
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      console.warn("Claude fallback rate-limited; skipping this sentence");
    } else if (err instanceof Anthropic.APIError) {
      console.warn(`Claude fallback API error ${err.status}: ${err.message}`);
    } else {
      console.warn("Claude fallback failed:", err);
    }
    return [];
  }
}
