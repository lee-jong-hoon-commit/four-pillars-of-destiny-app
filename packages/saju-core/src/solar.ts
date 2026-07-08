import { julianCenturiesSinceJ2000, toJulianDay } from "./julian.js";

const DEG2RAD = Math.PI / 180;

function normalizeDegrees(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

/** Signed difference target-from where result is in (-180, 180]. */
function angleDiff(target: number, from: number): number {
  let d = normalizeDegrees(target - from);
  if (d > 180) d -= 360;
  return d;
}

/**
 * Apparent geocentric ecliptic longitude of the Sun, in degrees [0, 360).
 * Low-precision formula, Meeus "Astronomical Algorithms" ch. 25 (~0.01 deg accuracy),
 * which is well within the precision needed to place a birth time relative to a
 * solar-term boundary.
 */
export function apparentSolarLongitude(jd: number): number {
  const t = julianCenturiesSinceJ2000(jd);

  const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
  const m = 357.52911 + 35999.05029 * t - 0.0001537 * t * t;
  const mRad = m * DEG2RAD;

  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mRad) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * mRad) +
    0.000289 * Math.sin(3 * mRad);

  const trueLongitude = l0 + c;

  const omega = 125.04 - 1934.136 * t;
  const apparentLongitude =
    trueLongitude - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD);

  return normalizeDegrees(apparentLongitude);
}

/**
 * The 24 solar terms (절기), in order starting from 입춘 (315 deg).
 * Even indices are "절" (jie, month-starting terms); odd indices are "기" (qi, mid-month).
 */
export const SOLAR_TERMS = [
  { name: "입춘", hanja: "立春", longitude: 315, isSectional: true },
  { name: "우수", hanja: "雨水", longitude: 330, isSectional: false },
  { name: "경칩", hanja: "驚蟄", longitude: 345, isSectional: true },
  { name: "춘분", hanja: "春分", longitude: 0, isSectional: false },
  { name: "청명", hanja: "清明", longitude: 15, isSectional: true },
  { name: "곡우", hanja: "穀雨", longitude: 30, isSectional: false },
  { name: "입하", hanja: "立夏", longitude: 45, isSectional: true },
  { name: "소만", hanja: "小滿", longitude: 60, isSectional: false },
  { name: "망종", hanja: "芒種", longitude: 75, isSectional: true },
  { name: "하지", hanja: "夏至", longitude: 90, isSectional: false },
  { name: "소서", hanja: "小暑", longitude: 105, isSectional: true },
  { name: "대서", hanja: "大暑", longitude: 120, isSectional: false },
  { name: "입추", hanja: "立秋", longitude: 135, isSectional: true },
  { name: "처서", hanja: "處暑", longitude: 150, isSectional: false },
  { name: "백로", hanja: "白露", longitude: 165, isSectional: true },
  { name: "추분", hanja: "秋分", longitude: 180, isSectional: false },
  { name: "한로", hanja: "寒露", longitude: 195, isSectional: true },
  { name: "상강", hanja: "霜降", longitude: 210, isSectional: false },
  { name: "입동", hanja: "立冬", longitude: 225, isSectional: true },
  { name: "소설", hanja: "小雪", longitude: 240, isSectional: false },
  { name: "대설", hanja: "大雪", longitude: 255, isSectional: true },
  { name: "동지", hanja: "冬至", longitude: 270, isSectional: false },
  { name: "소한", hanja: "小寒", longitude: 285, isSectional: true },
  { name: "대한", hanja: "大寒", longitude: 300, isSectional: false },
] as const;

/**
 * Approximate average (month, day) for each of the 24 terms, used only as a
 * Newton's-method starting guess. Index-aligned with SOLAR_TERMS.
 */
const APPROX_TERM_DATE: Array<[month: number, day: number]> = [
  [2, 4], // 입춘
  [2, 19], // 우수
  [3, 6], // 경칩
  [3, 21], // 춘분
  [4, 5], // 청명
  [4, 20], // 곡우
  [5, 6], // 입하
  [5, 21], // 소만
  [6, 6], // 망종
  [6, 21], // 하지
  [7, 7], // 소서
  [7, 23], // 대서
  [8, 8], // 입추
  [8, 23], // 처서
  [9, 8], // 백로
  [9, 23], // 추분
  [10, 8], // 한로
  [10, 23], // 상강
  [11, 7], // 입동
  [11, 22], // 소설
  [12, 7], // 대설
  [12, 22], // 동지
  [1, 6], // 소한 (following year)
  [1, 20], // 대한 (following year)
];

const DEGREES_PER_DAY = 360 / 365.2422;

/**
 * Find the Julian Day (UT) at which the apparent solar longitude equals
 * `termIndex`'s target longitude, for the occurrence nearest `year`.
 * `termIndex` follows SOLAR_TERMS ordering (0 = 입춘 .. 23 = 대한).
 */
export function findSolarTermJD(year: number, termIndex: number): number {
  const term = SOLAR_TERMS[termIndex];
  const [approxMonth, approxDay] = APPROX_TERM_DATE[termIndex];
  // 소한/대한's average date falls in the following January.
  const guessYear = termIndex >= 22 ? year + 1 : year;

  let jd = toJulianDay({
    year: guessYear,
    month: approxMonth,
    day: approxDay,
    hour: 12,
    minute: 0,
  });

  for (let i = 0; i < 8; i++) {
    const longitude = apparentSolarLongitude(jd);
    const diff = angleDiff(term.longitude, longitude);
    jd += diff / DEGREES_PER_DAY;
  }

  return jd;
}
