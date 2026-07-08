import type { Element } from "./constants.js";
import type { FourPillars } from "./types.js";

export type ElementDistribution = Record<Element, number>;

/**
 * Tallies the five-element (오행) distribution across the 8 characters of the
 * four pillars (each stem + each branch counts once).
 *
 * Simplification: branches are counted by their own overall element only.
 * A more refined reading would weight each branch's hidden stems (지장간);
 * that's a good follow-up once the base engine is validated.
 */
export function computeElementDistribution(pillars: FourPillars): ElementDistribution {
  const distribution: ElementDistribution = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  const ganjis = [pillars.year, pillars.month, pillars.day, pillars.hour].filter(
    (g): g is NonNullable<typeof g> => g !== null,
  );

  for (const ganji of ganjis) {
    distribution[ganji.stem.element] += 1;
    distribution[ganji.branch.element] += 1;
  }

  return distribution;
}
