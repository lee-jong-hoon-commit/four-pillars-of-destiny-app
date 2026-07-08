import type { FourPillars } from "@saju/core";
import { analyzeStructurally } from "./analyze.js";
import type { LlmClient } from "./llmClient.js";
import { fallbackInterpretation } from "./llmClient.js";
import { buildInterpretationPrompt, type PromptContext } from "./promptBuilder.js";
import type { InsightPoint, StructuredAnalysis } from "./types.js";

export interface InterpretationResult {
  analysis: StructuredAnalysis;
  text: string;
  /** false when the LLM step was skipped or failed and we fell back to the rule-based text. */
  usedLlm: boolean;
}

/**
 * The hybrid pipeline: rule engine produces structured, grounded points
 * (optionally extended with extra points, e.g. a day-pillar relation to a
 * partner's chart or to today's 일진), then an LLM turns them into natural
 * prose when a client is supplied. Falls back to the rule-based text if no
 * client is configured or the call throws, so callers never need their own
 * try/catch for this.
 */
export async function interpretWithExtraPoints(
  pillars: FourPillars,
  extraPoints: InsightPoint[],
  purpose: PromptContext["purpose"],
  llmClient?: LlmClient,
): Promise<InterpretationResult> {
  const baseAnalysis = analyzeStructurally(pillars);
  const analysis: StructuredAnalysis = extraPoints.length
    ? { ...baseAnalysis, points: [...baseAnalysis.points, ...extraPoints] }
    : baseAnalysis;

  if (!llmClient) {
    return { analysis, text: fallbackInterpretation(analysis), usedLlm: false };
  }

  try {
    const prompt = buildInterpretationPrompt({ pillars, analysis, purpose });
    const text = await llmClient.complete(prompt);
    return { analysis, text, usedLlm: true };
  } catch {
    return { analysis, text: fallbackInterpretation(analysis), usedLlm: false };
  }
}

export async function interpret(
  pillars: FourPillars,
  purpose: PromptContext["purpose"],
  llmClient?: LlmClient,
): Promise<InterpretationResult> {
  return interpretWithExtraPoints(pillars, [], purpose, llmClient);
}
