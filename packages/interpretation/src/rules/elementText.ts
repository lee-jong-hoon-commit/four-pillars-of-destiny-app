import type { Element } from "@saju/core";

export const ELEMENT_KOREAN: Record<Element, string> = {
  wood: "목(木)",
  fire: "화(火)",
  earth: "토(土)",
  metal: "금(金)",
  water: "수(水)",
};

export const DAY_MASTER_TEXT: Record<Element, string> = {
  wood: "일간이 목(木)으로, 뻗어나가려는 성장 지향과 유연함이 바탕에 있습니다.",
  fire: "일간이 화(火)로, 표현력과 열정, 밝고 적극적인 기운이 바탕에 있습니다.",
  earth: "일간이 토(土)로, 안정과 신뢰, 중심을 지키는 힘이 바탕에 있습니다.",
  metal: "일간이 금(金)으로, 결단력과 원칙, 맺고 끊음이 분명한 기운이 바탕에 있습니다.",
  water: "일간이 수(水)로, 유연한 사고와 지혜, 상황에 적응하는 힘이 바탕에 있습니다.",
};

export const DOMINANT_ELEMENT_TEXT: Record<Element, string> = {
  wood: "목(木) 기운이 강해 추진력과 확장 욕구가 두드러지는 사주입니다.",
  fire: "화(火) 기운이 강해 표현력과 순간의 몰입도가 두드러지는 사주입니다.",
  earth: "토(土) 기운이 강해 안정 지향과 지속력이 두드러지는 사주입니다.",
  metal: "금(金) 기운이 강해 원칙과 결단력이 두드러지는 사주입니다.",
  water: "수(水) 기운이 강해 사고의 유연함과 적응력이 두드러지는 사주입니다.",
};

export const DEFICIENT_ELEMENT_TEXT: Record<Element, string> = {
  wood: "목(木) 기운이 약해 계획을 밀고 나가는 추진력을 의식적으로 보완하면 좋습니다.",
  fire: "화(火) 기운이 약해 자기 표현과 적극성을 의식적으로 보완하면 좋습니다.",
  earth: "토(土) 기운이 약해 중심을 잡고 꾸준히 지속하는 힘을 보완하면 좋습니다.",
  metal: "금(金) 기운이 약해 맺고 끊는 결단력을 보완하면 좋습니다.",
  water: "수(水) 기운이 약해 유연한 사고와 휴식을 통한 재충전을 보완하면 좋습니다.",
};
