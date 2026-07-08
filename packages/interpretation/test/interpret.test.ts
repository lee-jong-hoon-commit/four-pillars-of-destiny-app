import { computeFourPillars } from "@saju/core";
import { describe, expect, it } from "vitest";
import { interpret } from "../src/interpret.js";

describe("interpret", () => {
  const pillars = computeFourPillars({
    year: 1990,
    month: 9,
    day: 12,
    hour: 14,
    minute: 30,
  });

  it("falls back to rule-based text when no LLM client is given", async () => {
    const result = await interpret(pillars, "기본풀이");
    expect(result.usedLlm).toBe(false);
    expect(result.text.length).toBeGreaterThan(0);
    expect(result.analysis.points.length).toBeGreaterThan(0);
  });

  it("uses the LLM client when provided and it succeeds", async () => {
    const result = await interpret(pillars, "기본풀이", {
      complete: async () => "LLM이 생성한 문장",
    });
    expect(result.usedLlm).toBe(true);
    expect(result.text).toBe("LLM이 생성한 문장");
  });

  it("falls back gracefully when the LLM client throws", async () => {
    const result = await interpret(pillars, "기본풀이", {
      complete: async () => {
        throw new Error("network error");
      },
    });
    expect(result.usedLlm).toBe(false);
    expect(result.text.length).toBeGreaterThan(0);
  });
});
