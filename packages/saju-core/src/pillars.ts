import {
  ganjiFromCycleIndex,
  ganjiFromStemBranch,
  type Ganji,
} from "./constants.js";
import { findSolarTermJD } from "./solar.js";
import { toJulianDay } from "./julian.js";
import type { BirthInput, FourPillars } from "./types.js";

/** Sexagenary year cycle anchor: 1984 is the well-known 갑자년 (甲子年). */
const REFERENCE_JIAZI_YEAR = 1984;

/** SOLAR_TERMS indices of the 12 "절" (sectional) terms, in month order starting from 인월. */
const SECTIONAL_TERM_INDICES = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

/** Earthly-branch index for each month offset (0 = 인월 .. 11 = 축월). */
const MONTH_BRANCH_SEQUENCE = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1];

function localJulianDay(input: BirthInput): number {
  return toJulianDay({
    year: input.year,
    month: input.month,
    day: input.day,
    hour: input.timeUnknown ? 12 : input.hour,
    minute: input.timeUnknown ? 0 : input.minute,
  });
}

function utcJulianDay(input: BirthInput): number {
  const tzMinutes = input.timezoneOffsetMinutes ?? 540;
  return localJulianDay(input) - tzMinutes / 1440;
}

/** 일주(day pillar). Uses local calendar date only, matching the traditional convention. */
export function computeDayPillar(input: BirthInput): Ganji {
  const noonLocalJD = toJulianDay({
    year: input.year,
    month: input.month,
    day: input.day,
    hour: 12,
    minute: 0,
  });
  const cycleIndex = Math.floor(noonLocalJD) - 11;
  return ganjiFromCycleIndex(cycleIndex);
}

interface YearAndMonthResult {
  yearGanji: Ganji;
  monthGanji: Ganji;
  baziYear: number;
}

/**
 * 년주/월주(year & month pillars). The Bazi year turns over at 입춘 (立春), not
 * Jan 1st or the lunar new year; the month turns over at each of the 12
 * "절" (sectional) solar terms.
 */
export function computeYearAndMonthPillars(input: BirthInput): YearAndMonthResult {
  const birthJD = utcJulianDay(input);

  const ipchunThisYear = findSolarTermJD(input.year, 0);
  const baziYear = birthJD >= ipchunThisYear ? input.year : input.year - 1;

  const yearCycleIndex = baziYear - REFERENCE_JIAZI_YEAR;
  const yearGanji = ganjiFromCycleIndex(yearCycleIndex);
  const yearStemIndex = yearGanji.stem.index;

  const boundaries = SECTIONAL_TERM_INDICES.map((termIndex) =>
    findSolarTermJD(baziYear, termIndex),
  );
  const nextIpchun = findSolarTermJD(baziYear + 1, 0);

  let monthOffset = 11;
  for (let i = boundaries.length - 1; i >= 0; i--) {
    if (birthJD >= boundaries[i]) {
      monthOffset = i;
      break;
    }
  }
  // Sanity fallback: birth should never fall before boundaries[0] given baziYear's definition,
  // but guard against edge-of-precision cases at the very last boundary.
  if (birthJD >= nextIpchun) {
    monthOffset = 0;
  }

  // 오호둔법(五虎遁法): the year stem determines which stem 인월(寅月) starts on.
  const inMonthStemIndex = (2 + 2 * (yearStemIndex % 5)) % 10;
  const monthStemIndex = (inMonthStemIndex + monthOffset) % 10;
  const monthBranchIndex = MONTH_BRANCH_SEQUENCE[monthOffset];
  const monthGanji = ganjiFromStemBranch(monthStemIndex, monthBranchIndex);

  return { yearGanji, monthGanji, baziYear };
}

/** 시주(hour pillar). Based on local civil time of birth; null when the time is unknown. */
export function computeHourPillar(input: BirthInput, dayStemIndex: number): Ganji | null {
  if (input.timeUnknown) return null;

  const hourBranchIndex = Math.floor(((input.hour + 1) % 24) / 2);
  // 오서둔시법(五鼠遁時法): the day stem determines which stem 자시(子時) starts on.
  const zeroHourStemIndex = (2 * (dayStemIndex % 5)) % 10;
  const hourStemIndex = (zeroHourStemIndex + hourBranchIndex) % 10;

  return ganjiFromStemBranch(hourStemIndex, hourBranchIndex);
}

export function computeFourPillars(input: BirthInput): FourPillars {
  const day = computeDayPillar(input);
  const { yearGanji, monthGanji } = computeYearAndMonthPillars(input);
  const hour = computeHourPillar(input, day.stem.index);

  return { year: yearGanji, month: monthGanji, day, hour };
}
