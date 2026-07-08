import { describe, expect, it } from "vitest";
import { ganjiHanja, ganjiLabel } from "../src/constants.js";
import { computeDayPillar, computeFourPillars, computeYearAndMonthPillars } from "../src/pillars.js";
import { findSolarTermJD, SOLAR_TERMS } from "../src/solar.js";
import { toJulianDay } from "../src/julian.js";

describe("computeDayPillar", () => {
  it("matches the published lunar-javascript example (1986-05-29 -> 癸酉)", () => {
    const day = computeDayPillar({
      year: 1986,
      month: 5,
      day: 29,
      hour: 12,
      minute: 0,
    });
    expect(ganjiHanja(day)).toBe("癸酉");
  });

  it("is internally consistent 60 days apart", () => {
    const d1 = computeDayPillar({ year: 2024, month: 3, day: 1, hour: 0, minute: 0 });
    const d2 = computeDayPillar({ year: 2024, month: 4, day: 30, hour: 0, minute: 0 });
    expect(d1.cycleIndex).toBe(d2.cycleIndex);
  });
});

describe("findSolarTermJD", () => {
  it("places 입춘 (立春) within its well-known Feb 3-5 window", () => {
    for (const year of [1990, 2000, 2010, 2020, 2024, 2030]) {
      const jd = findSolarTermJD(year, 0);
      const jdFeb3 = toJulianDay({ year, month: 2, day: 3, hour: 0, minute: 0 });
      const jdFeb6 = toJulianDay({ year, month: 2, day: 6, hour: 0, minute: 0 });
      expect(jd).toBeGreaterThanOrEqual(jdFeb3);
      expect(jd).toBeLessThanOrEqual(jdFeb6);
    }
  });

  it("places 동지 (冬至) within its well-known Dec 21-23 window", () => {
    const dongjiIndex = SOLAR_TERMS.findIndex((t) => t.name === "동지");
    for (const year of [2000, 2010, 2020, 2024]) {
      const jd = findSolarTermJD(year, dongjiIndex);
      const jdDec20 = toJulianDay({ year, month: 12, day: 20, hour: 0, minute: 0 });
      const jdDec23 = toJulianDay({ year, month: 12, day: 23, hour: 0, minute: 0 });
      expect(jd).toBeGreaterThanOrEqual(jdDec20);
      expect(jd).toBeLessThanOrEqual(jdDec23);
    }
  });
});

describe("computeYearAndMonthPillars", () => {
  it("assigns 1984 the 갑자년 (before 입춘 still counts as prior year)", () => {
    const { yearGanji, baziYear } = computeYearAndMonthPillars({
      year: 1984,
      month: 6,
      day: 15,
      hour: 12,
      minute: 0,
    });
    expect(baziYear).toBe(1984);
    expect(ganjiHanja(yearGanji)).toBe("甲子");
  });

  it("rolls a birth in early January back to the previous bazi year", () => {
    const { baziYear } = computeYearAndMonthPillars({
      year: 2024,
      month: 1,
      day: 15,
      hour: 12,
      minute: 0,
    });
    expect(baziYear).toBe(2023);
  });

  it("rolls a birth just after 입춘 forward to the new bazi year", () => {
    const { baziYear } = computeYearAndMonthPillars({
      year: 2024,
      month: 2,
      day: 10,
      hour: 12,
      minute: 0,
    });
    expect(baziYear).toBe(2024);
  });
});

describe("computeFourPillars", () => {
  it("produces four labeled pillars including an hour pillar when time is known", () => {
    const pillars = computeFourPillars({
      year: 1990,
      month: 9,
      day: 12,
      hour: 14,
      minute: 30,
      gender: "female",
    });
    expect(pillars.hour).not.toBeNull();
    for (const g of [pillars.year, pillars.month, pillars.day, pillars.hour]) {
      expect(ganjiLabel(g!)).toMatch(/^[가-힣]{2}$/);
    }
  });

  it("omits the hour pillar when birth time is unknown", () => {
    const pillars = computeFourPillars({
      year: 1990,
      month: 9,
      day: 12,
      hour: 0,
      minute: 0,
      timeUnknown: true,
    });
    expect(pillars.hour).toBeNull();
  });
});
