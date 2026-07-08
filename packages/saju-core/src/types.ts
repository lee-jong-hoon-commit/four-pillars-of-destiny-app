import type { Ganji } from "./constants.js";

export interface BirthInput {
  year: number;
  month: number; // 1-12, solar (Gregorian) calendar
  day: number;
  hour: number; // 0-23, local civil time. Ignored if timeUnknown.
  minute: number; // 0-59
  /** Set when the exact birth time isn't known; hour/minute are ignored and no hour pillar is produced. */
  timeUnknown?: boolean;
  /** Minutes east of UTC for the birth location. Defaults to 540 (KST, UTC+9). */
  timezoneOffsetMinutes?: number;
  gender?: "male" | "female";
}

export interface FourPillars {
  year: Ganji;
  month: Ganji;
  day: Ganji;
  /** Absent when the birth time is unknown. */
  hour: Ganji | null;
}
