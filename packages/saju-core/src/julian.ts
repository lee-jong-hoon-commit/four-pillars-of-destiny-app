/**
 * Julian Day helpers.
 *
 * The conversion formula follows Meeus, "Astronomical Algorithms" (ch. 7),
 * the same formula used by the widely-used 6tail/lunar-javascript library,
 * cross-checked against its published example (1986-05-29 -> day pillar 癸酉).
 */

export interface CalendarDateTime {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  second?: number;
}

/** Julian Day Number for a *local* calendar date/time (no timezone conversion applied). */
export function toJulianDay(dt: CalendarDateTime): number {
  let y = dt.year;
  let m = dt.month;
  const dayFraction =
    dt.day + ((dt.second ?? 0) / 60 + dt.minute) / 60 / 24 + dt.hour / 24;

  const isGregorian = y * 372 + m * 31 + Math.floor(dayFraction) >= 588829;

  if (m <= 2) {
    m += 12;
    y -= 1;
  }

  let n = 0;
  if (isGregorian) {
    const century = Math.floor(y / 100);
    n = 2 - century + Math.floor(century / 4);
  }

  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    dayFraction +
    n -
    1524.5
  );
}

/** Julian centuries since J2000.0 (JD 2451545.0), used by low-precision solar formulas. */
export function julianCenturiesSinceJ2000(jd: number): number {
  return (jd - 2451545.0) / 36525;
}
