import type { EarthlyBranch, HeavenlyStem } from "./constants.js";
import type { FourPillars } from "./types.js";

export type StemRelation = "생조" | "동일" | "극";
export type BranchRelation = "합" | "충" | "중립";

export interface CompatibilityResult {
  dayStemRelation: StemRelation;
  dayBranchRelation: BranchRelation;
}

const GENERATES: Record<HeavenlyStem["element"], HeavenlyStem["element"]> = {
  wood: "fire",
  fire: "earth",
  earth: "metal",
  metal: "water",
  water: "wood",
};

// 육합(六合): 자축, 인해, 묘술, 진유, 사신, 오미
const SIX_COMBINATIONS: Array<[number, number]> = [
  [0, 1],
  [2, 11],
  [3, 10],
  [4, 9],
  [5, 8],
  [6, 7],
];

function isSixCombination(a: EarthlyBranch, b: EarthlyBranch): boolean {
  return SIX_COMBINATIONS.some(
    ([x, y]) =>
      (a.index === x && b.index === y) || (a.index === y && b.index === x),
  );
}

// 충(沖): 정반대 지지, 즉 인덱스가 6 차이
function isClash(a: EarthlyBranch, b: EarthlyBranch): boolean {
  return Math.abs(a.index - b.index) === 6;
}

/**
 * A simplified 궁합(compatibility) read based on the two day pillars (일주),
 * traditionally treated as each person's core self in Bazi. This is a first
 * cut suitable for an MVP summary card - a fuller reading would also weigh
 * the year/month/hour pillars and 대운 interaction.
 */
export function compareDayPillars(a: FourPillars, b: FourPillars): CompatibilityResult {
  const stemA = a.day.stem;
  const stemB = b.day.stem;

  let dayStemRelation: StemRelation;
  if (stemA.element === stemB.element) {
    dayStemRelation = "동일";
  } else if (GENERATES[stemA.element] === stemB.element || GENERATES[stemB.element] === stemA.element) {
    dayStemRelation = "생조";
  } else {
    dayStemRelation = "극";
  }

  const branchA = a.day.branch;
  const branchB = b.day.branch;
  let dayBranchRelation: BranchRelation = "중립";
  if (isSixCombination(branchA, branchB)) {
    dayBranchRelation = "합";
  } else if (isClash(branchA, branchB)) {
    dayBranchRelation = "충";
  }

  return { dayStemRelation, dayBranchRelation };
}
