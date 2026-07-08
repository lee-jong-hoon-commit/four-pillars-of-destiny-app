import type { FastifyInstance } from "fastify";
import { compareDayPillars, computeFourPillars, ganjiHanja, ganjiLabel } from "@saju/core";
import { describeDailyFortune, interpretWithExtraPoints, type LlmClient } from "@saju/interpretation";
import { birthInputSchema } from "../schemas.js";

function todayAsBirthInput() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    hour: 12,
    minute: 0,
    timeUnknown: true as const,
  };
}

export function registerDailyFortuneRoute(app: FastifyInstance, llmClient: LlmClient | undefined) {
  app.post("/saju/daily-fortune", async (request, reply) => {
    const parsed = birthInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }

    const userPillars = computeFourPillars(parsed.data);
    const todayPillars = computeFourPillars(todayAsBirthInput());
    const relation = compareDayPillars(userPillars, todayPillars);

    const result = await interpretWithExtraPoints(
      userPillars,
      describeDailyFortune(relation),
      "오늘의운세",
      llmClient,
    );

    return {
      today: { label: ganjiLabel(todayPillars.day), hanja: ganjiHanja(todayPillars.day) },
      relation,
      interpretation: result.text,
      usedLlm: result.usedLlm,
    };
  });
}
