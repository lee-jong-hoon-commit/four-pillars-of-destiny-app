import type { FastifyInstance } from "fastify";
import { computeFourPillars, ganjiHanja, ganjiLabel } from "@saju/core";
import { interpret, type LlmClient } from "@saju/interpretation";
import { birthInputSchema } from "../schemas.js";

export function registerBasicRoute(app: FastifyInstance, llmClient: LlmClient | undefined) {
  app.post("/saju/basic", async (request, reply) => {
    const parsed = birthInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }

    const pillars = computeFourPillars(parsed.data);
    const result = await interpret(pillars, "기본풀이", llmClient);

    return {
      pillars: {
        year: { label: ganjiLabel(pillars.year), hanja: ganjiHanja(pillars.year) },
        month: { label: ganjiLabel(pillars.month), hanja: ganjiHanja(pillars.month) },
        day: { label: ganjiLabel(pillars.day), hanja: ganjiHanja(pillars.day) },
        hour: pillars.hour
          ? { label: ganjiLabel(pillars.hour), hanja: ganjiHanja(pillars.hour) }
          : null,
      },
      analysis: result.analysis,
      interpretation: result.text,
      usedLlm: result.usedLlm,
    };
  });
}
