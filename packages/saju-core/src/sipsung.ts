import type { Element, HeavenlyStem } from "./constants.js";

export type SipSung =
  | "비견"
  | "겁재"
  | "식신"
  | "상관"
  | "편재"
  | "정재"
  | "편관"
  | "정관"
  | "편인"
  | "정인";

const GENERATES: Record<Element, Element> = {
  wood: "fire",
  fire: "earth",
  earth: "metal",
  metal: "water",
  water: "wood",
};

const CONTROLS: Record<Element, Element> = {
  wood: "earth",
  earth: "water",
  water: "fire",
  fire: "metal",
  metal: "wood",
};

/**
 * 십성(Ten Gods): classifies `target` relative to the day master (`dayStem`),
 * based on the five-element generation/control cycle and whether yin-yang
 * matches.
 */
export function classifySipSung(dayStem: HeavenlyStem, target: HeavenlyStem): SipSung {
  const same = dayStem.yinYang === target.yinYang;

  if (target.element === dayStem.element) {
    return same ? "비견" : "겁재";
  }
  if (GENERATES[dayStem.element] === target.element) {
    return same ? "식신" : "상관";
  }
  if (CONTROLS[dayStem.element] === target.element) {
    return same ? "편재" : "정재";
  }
  if (CONTROLS[target.element] === dayStem.element) {
    return same ? "편관" : "정관";
  }
  if (GENERATES[target.element] === dayStem.element) {
    return same ? "편인" : "정인";
  }

  throw new Error(
    `Unreachable: no five-element relation found between ${dayStem.hanja} and ${target.hanja}`,
  );
}
