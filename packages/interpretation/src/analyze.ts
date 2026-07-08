import {
  classifySipSung,
  computeElementDistribution,
  type Element,
  type FourPillars,
  type SipSung,
} from "@saju/core";
import { DAY_MASTER_TEXT, DEFICIENT_ELEMENT_TEXT, DOMINANT_ELEMENT_TEXT } from "./rules/elementText.js";
import { SIPSUNG_TEXT } from "./rules/sipsungText.js";
import type { InsightPoint, StructuredAnalysis } from "./types.js";

const ALL_ELEMENTS: Element[] = ["wood", "fire", "earth", "metal", "water"];

/** An element counted at least this many times (out of 8 characters) reads as dominant. */
const DOMINANT_THRESHOLD = 3;

/**
 * Runs the rule-based first pass over a computed set of four pillars: five-element
 * balance and which Ten Gods show up among the supporting stems. The resulting
 * points are meant to ground an LLM's prose, not to be shown verbatim as the
 * final product (though they're readable enough to stand alone if the LLM step
 * is skipped or fails).
 */
export function analyzeStructurally(pillars: FourPillars): StructuredAnalysis {
  const distribution = computeElementDistribution(pillars);
  const dayMasterElement = pillars.day.stem.element;

  const dominantElements = ALL_ELEMENTS.filter((e) => distribution[e] >= DOMINANT_THRESHOLD);
  const deficientElements = ALL_ELEMENTS.filter((e) => distribution[e] === 0);

  const supportingStems = [pillars.year.stem, pillars.month.stem, pillars.hour?.stem].filter(
    (s): s is NonNullable<typeof s> => s !== undefined && s !== null,
  );
  const sipSungCounts = new Map<SipSung, number>();
  for (const stem of supportingStems) {
    const classification = classifySipSung(pillars.day.stem, stem);
    sipSungCounts.set(classification, (sipSungCounts.get(classification) ?? 0) + 1);
  }
  const dominantSipSung = [...sipSungCounts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([sipSung]) => sipSung);

  const points: InsightPoint[] = [
    { category: "일간", label: dayMasterElement, detail: DAY_MASTER_TEXT[dayMasterElement] },
    ...dominantElements.map((e) => ({
      category: "오행" as const,
      label: `${e}-dominant`,
      detail: DOMINANT_ELEMENT_TEXT[e],
    })),
    ...deficientElements.map((e) => ({
      category: "오행" as const,
      label: `${e}-deficient`,
      detail: DEFICIENT_ELEMENT_TEXT[e],
    })),
    ...[...sipSungCounts.keys()].map((s) => ({
      category: "십성" as const,
      label: s,
      detail: SIPSUNG_TEXT[s],
    })),
  ];

  return {
    dayMasterElement,
    dominantElements,
    deficientElements,
    dominantSipSung,
    points,
  };
}
