import cors from "@fastify/cors";
import Fastify from "fastify";
import { createAnthropicClient } from "./llm/anthropicClient.js";
import { registerBasicRoute } from "./routes/basic.js";
import { registerCompatibilityRoute } from "./routes/compatibility.js";
import { registerDailyFortuneRoute } from "./routes/dailyFortune.js";

const app = Fastify({ logger: true });
const llmClient = createAnthropicClient();

await app.register(cors, { origin: true });

app.get("/health", async () => ({ ok: true }));

registerBasicRoute(app, llmClient);
registerCompatibilityRoute(app, llmClient);
registerDailyFortuneRoute(app, llmClient);

const port = Number(process.env.PORT ?? 4000);
app.listen({ port, host: "0.0.0.0" }).then(() => {
  if (!llmClient) {
    app.log.warn("ANTHROPIC_API_KEY not set - interpretations will use rule-based fallback text only.");
  }
});
