import Anthropic from "@anthropic-ai/sdk";
import type { LlmClient } from "@saju/interpretation";

/**
 * Returns an LlmClient backed by the Claude API, or undefined when no API
 * key is configured - callers pass the result straight through to
 * `interpret()`, which already knows how to fall back to rule-based text.
 */
export function createAnthropicClient(): LlmClient | undefined {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return undefined;

  const client = new Anthropic({ apiKey });

  return {
    async complete(prompt: string): Promise<string> {
      const response = await client.messages.create({
        model: "claude-sonnet-5",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      });
      const textBlock = response.content.find((block) => block.type === "text");
      if (!textBlock || textBlock.type !== "text") {
        throw new Error("Claude response did not contain a text block");
      }
      return textBlock.text;
    },
  };
}
