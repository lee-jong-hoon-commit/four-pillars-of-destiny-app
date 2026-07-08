import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { compareDayPillars, computeFourPillars, ganjiHanja, ganjiLabel } from "@saju/core";
import { describeDayPillarCompatibility, interpretWithExtraPoints, type LlmClient } from "@saju/interpretation";
import { birthInputSchema } from "../schemas.js";

const requestSchema = z.object({ a: birthInputSchema, b: birthInputSchema });

export function registerCompatibilityRoute(app: FastifyInstance, llmClient: LlmClient | undefined) {
  app.post("/saju/compatibility", async (request, reply) => {
    const parsed = requestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }

    const pillarsA = computeFourPillars(parsed.data.a);
    const pillarsB = computeFourPillars(parsed.data.b);
    const relation = compareDayPillars(pillarsA, pillarsB);

    // Compatibility prose is grounded in person A's chart plus the day-pillar
    // relation; a fuller version would blend both charts' rule-based points.
    const result = await interpretWithExtraPoints(
      pillarsA,
      describeDayPillarCompatibility(relation),
      "궁합",
      llmClient,
    );

    return {
      dayPillars: {
        a: { label: ganjiLabel(pillarsA.day), hanja: ganjiHanja(pillarsA.day) },
        b: { label: ganjiLabel(pillarsB.day), hanja: ganjiHanja(pillarsB.day) },
      },
      relation,
      interpretation: result.text,
      usedLlm: result.usedLlm,
    };
  });
}
