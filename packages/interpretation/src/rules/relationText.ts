import type { CompatibilityResult } from "@saju/core";
import type { InsightPoint } from "../types.js";

const STEM_RELATION_TEXT: Record<CompatibilityResult["dayStemRelation"], string> = {
  생조: "두 일간이 서로 생(生)하는 관계라 자연스럽게 돕고 채워주는 흐름이 있습니다.",
  동일: "두 일간이 같은 오행이라 서로를 잘 이해하지만, 비슷한 성향이 부딪힐 수도 있습니다.",
  극: "두 일간이 서로 극(剋)하는 관계라 긴장감과 자극이 있지만 조율이 필요합니다.",
};

const BRANCH_RELATION_TEXT: Record<CompatibilityResult["dayBranchRelation"], string> = {
  합: "일지가 서로 합(合)을 이루어 정서적으로 편안하고 결속감이 강한 궁합입니다.",
  충: "일지가 서로 충(沖)을 이루어 관계 안에 변화와 자극이 잦을 수 있습니다.",
  중립: "일지 사이에 뚜렷한 합이나 충은 없이 무난하게 흘러가는 관계입니다.",
};

/** Turns a day-pillar compatibility result into prose points suitable for the 궁합 prompt. */
export function describeDayPillarCompatibility(relation: CompatibilityResult): InsightPoint[] {
  return [
    { category: "관계", label: relation.dayStemRelation, detail: STEM_RELATION_TEXT[relation.dayStemRelation] },
    { category: "관계", label: relation.dayBranchRelation, detail: BRANCH_RELATION_TEXT[relation.dayBranchRelation] },
  ];
}

/** Turns the relation between a person's day master and today's 일진 into 오늘의 운세 prose points. */
export function describeDailyFortune(relation: CompatibilityResult): InsightPoint[] {
  const stemText: Record<CompatibilityResult["dayStemRelation"], string> = {
    생조: "오늘의 일진 기운이 나의 일간과 서로 돕는 관계라 협업이나 새로운 시도에 유리한 하루입니다.",
    동일: "오늘의 일진이 나의 일간과 같은 기운이라 평소의 나다운 판단이 잘 통하는 하루입니다.",
    극: "오늘의 일진 기운이 나의 일간과 부딪히는 관계라 평소보다 신중한 판단이 필요한 하루입니다.",
  };
  const branchText: Record<CompatibilityResult["dayBranchRelation"], string> = {
    합: "오늘의 지지가 나의 일지와 합을 이루어 관계 속에서 협력과 조화가 따르는 하루입니다.",
    충: "오늘의 지지가 나의 일지와 충을 이루어 갑작스러운 변화나 마찰에 유의할 필요가 있는 하루입니다.",
    중립: "오늘의 지지는 나의 일지와 특별한 충돌이나 결합 없이 무난하게 흘러갑니다.",
  };

  return [
    { category: "관계", label: relation.dayStemRelation, detail: stemText[relation.dayStemRelation] },
    { category: "관계", label: relation.dayBranchRelation, detail: branchText[relation.dayBranchRelation] },
  ];
}
