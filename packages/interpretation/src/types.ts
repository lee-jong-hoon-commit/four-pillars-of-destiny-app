import type { Element } from "@saju/core";
import type { SipSung } from "@saju/core";

/** A single structured, rule-derived observation ready to hand to an LLM as grounding context. */
export interface InsightPoint {
  category: "오행" | "십성" | "일간" | "관계";
  label: string;
  detail: string;
}

export interface StructuredAnalysis {
  dayMasterElement: Element;
  dominantElements: Element[];
  deficientElements: Element[];
  dominantSipSung: SipSung[];
  points: InsightPoint[];
}
