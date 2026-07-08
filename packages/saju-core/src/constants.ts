export type Element = "wood" | "fire" | "earth" | "metal" | "water";
export type YinYang = "yang" | "yin";

export interface HeavenlyStem {
  index: number; // 0-9
  hanja: string;
  hangul: string;
  element: Element;
  yinYang: YinYang;
}

export interface EarthlyBranch {
  index: number; // 0-11
  hanja: string;
  hangul: string;
  element: Element;
  yinYang: YinYang;
  /** 십이지 순서상의 동물띠 */
  zodiac: string;
}

// 천간 (Heavenly Stems) - index 0 = 갑(甲)
export const HEAVENLY_STEMS: HeavenlyStem[] = [
  { index: 0, hanja: "甲", hangul: "갑", element: "wood", yinYang: "yang" },
  { index: 1, hanja: "乙", hangul: "을", element: "wood", yinYang: "yin" },
  { index: 2, hanja: "丙", hangul: "병", element: "fire", yinYang: "yang" },
  { index: 3, hanja: "丁", hangul: "정", element: "fire", yinYang: "yin" },
  { index: 4, hanja: "戊", hangul: "무", element: "earth", yinYang: "yang" },
  { index: 5, hanja: "己", hangul: "기", element: "earth", yinYang: "yin" },
  { index: 6, hanja: "庚", hangul: "경", element: "metal", yinYang: "yang" },
  { index: 7, hanja: "辛", hangul: "신", element: "metal", yinYang: "yin" },
  { index: 8, hanja: "壬", hangul: "임", element: "water", yinYang: "yang" },
  { index: 9, hanja: "癸", hangul: "계", element: "water", yinYang: "yin" },
];

// 지지 (Earthly Branches) - index 0 = 자(子)
export const EARTHLY_BRANCHES: EarthlyBranch[] = [
  { index: 0, hanja: "子", hangul: "자", element: "water", yinYang: "yang", zodiac: "쥐" },
  { index: 1, hanja: "丑", hangul: "축", element: "earth", yinYang: "yin", zodiac: "소" },
  { index: 2, hanja: "寅", hangul: "인", element: "wood", yinYang: "yang", zodiac: "호랑이" },
  { index: 3, hanja: "卯", hangul: "묘", element: "wood", yinYang: "yin", zodiac: "토끼" },
  { index: 4, hanja: "辰", hangul: "진", element: "earth", yinYang: "yang", zodiac: "용" },
  { index: 5, hanja: "巳", hangul: "사", element: "fire", yinYang: "yin", zodiac: "뱀" },
  { index: 6, hanja: "午", hangul: "오", element: "fire", yinYang: "yang", zodiac: "말" },
  { index: 7, hanja: "未", hangul: "미", element: "earth", yinYang: "yin", zodiac: "양" },
  { index: 8, hanja: "申", hangul: "신", element: "metal", yinYang: "yang", zodiac: "원숭이" },
  { index: 9, hanja: "酉", hangul: "유", element: "metal", yinYang: "yin", zodiac: "닭" },
  { index: 10, hanja: "戌", hangul: "술", element: "earth", yinYang: "yang", zodiac: "개" },
  { index: 11, hanja: "亥", hangul: "해", element: "water", yinYang: "yin", zodiac: "돼지" },
];

export interface Ganji {
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  /** 0-59, 60갑자 순환 인덱스 */
  cycleIndex: number;
}

/** 60갑자 순환 인덱스로부터 간지(干支) 조합을 얻는다. */
export function ganjiFromCycleIndex(cycleIndex: number): Ganji {
  const normalized = ((cycleIndex % 60) + 60) % 60;
  const stem = HEAVENLY_STEMS[normalized % 10];
  const branch = EARTHLY_BRANCHES[normalized % 12];
  return { stem, branch, cycleIndex: normalized };
}

export function ganjiLabel(ganji: Ganji): string {
  return `${ganji.stem.hangul}${ganji.branch.hangul}`;
}

export function ganjiHanja(ganji: Ganji): string {
  return `${ganji.stem.hanja}${ganji.branch.hanja}`;
}

/**
 * Reconstructs a Ganji from an independently-derived stem index and branch
 * index (e.g. from the month-stem / hour-stem lookup rules). A valid
 * sexagenary combination always exists when stemIndex and branchIndex share
 * the same parity (yin stems only ever pair with yin branches, and vice versa) -
 * which every traditional derivation rule guarantees.
 */
export function ganjiFromStemBranch(stemIndex: number, branchIndex: number): Ganji {
  const stem = ((stemIndex % 10) + 10) % 10;
  const branch = ((branchIndex % 12) + 12) % 12;
  for (let cycleIndex = 0; cycleIndex < 60; cycleIndex++) {
    if (cycleIndex % 10 === stem && cycleIndex % 12 === branch) {
      return ganjiFromCycleIndex(cycleIndex);
    }
  }
  throw new Error(
    `Impossible stem/branch combination: stemIndex=${stemIndex}, branchIndex=${branchIndex}`,
  );
}
