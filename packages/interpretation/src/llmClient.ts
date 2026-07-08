import type { StructuredAnalysis } from "./types.js";

/**
 * Minimal contract the interpretation package depends on - implemented in
 * apps/api using the Claude API (keeping the API key and network call out of
 * this shared package). Keeping the surface this small makes it trivial to
 * swap providers or mock in tests.
 */
export interface LlmClient {
  complete(prompt: string): Promise<string>;
}

/**
 * Deterministic, no-network fallback: joins the rule-based points into
 * readable prose. Used when no LlmClient is configured (e.g. local dev
 * without an API key) or if the LLM call fails, so the feature degrades
 * gracefully instead of showing nothing.
 */
export function fallbackInterpretation(analysis: StructuredAnalysis): string {
  return analysis.points.map((p) => p.detail).join(" ");
}
