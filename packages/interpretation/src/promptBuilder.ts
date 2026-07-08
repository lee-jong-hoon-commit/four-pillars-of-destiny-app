import { ganjiHanja, ganjiLabel, type FourPillars } from "@saju/core";
import type { StructuredAnalysis } from "./types.js";

export interface PromptContext {
  pillars: FourPillars;
  analysis: StructuredAnalysis;
  /** What the request is for - shapes tone/length, not the underlying facts. */
  purpose: "기본풀이" | "오늘의운세" | "궁합";
}

/**
 * Builds the user-turn prompt for the LLM summarization step. The rule-based
 * `points` are handed over as ground truth the model must stay consistent
 * with - it's there to turn structured facts into natural prose, not to
 * invent new claims about the chart.
 */
export function buildInterpretationPrompt(ctx: PromptContext): string {
  const { pillars, analysis, purpose } = ctx;

  const pillarLines = [
    `년주: ${ganjiLabel(pillars.year)} (${ganjiHanja(pillars.year)})`,
    `월주: ${ganjiLabel(pillars.month)} (${ganjiHanja(pillars.month)})`,
    `일주: ${ganjiLabel(pillars.day)} (${ganjiHanja(pillars.day)})`,
    pillars.hour
      ? `시주: ${ganjiLabel(pillars.hour)} (${ganjiHanja(pillars.hour)})`
      : "시주: 모름 (출생시간 미상)",
  ].join("\n");

  const pointLines = analysis.points.map((p) => `- [${p.category}] ${p.detail}`).join("\n");

  const purposeInstruction: Record<PromptContext["purpose"], string> = {
    기본풀이: "이 사주의 타고난 성향과 강점/보완점을 자연스러운 문단으로 종합해줘.",
    오늘의운세: "위 사주를 가진 사람의 오늘 하루 운세를 짧고 실용적인 조언으로 정리해줘.",
    궁합: "위 사주 정보를 바탕으로 두 사람의 궁합 포인트를 자연스러운 문단으로 정리해줘.",
  };

  return [
    "다음은 명리학 규칙 엔진이 계산한 사주 정보와 구조화된 해석 포인트야.",
    "아래 사실 관계를 벗어나지 말고, 이 안에서만 자연스러운 한국어 문장으로 풀어써줘.",
    "",
    pillarLines,
    "",
    "해석 포인트:",
    pointLines,
    "",
    purposeInstruction[purpose],
  ].join("\n");
}
