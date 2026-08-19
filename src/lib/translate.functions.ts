import { createServerFn } from "@tanstack/react-start";
import { streamText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const TranslateInput = z.object({
  text: z.string().min(1).max(5000),
  target: z.string().min(1),
  source: z.string().optional(),
});

export const translateText = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => TranslateInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI is not configured");

    const gateway = createLovableAiGatewayProvider(key);
    const from = data.source && data.source !== "auto" ? data.source : "the detected source language";

    const result = streamText({
      model: gateway("google/gemini-3.6-flash"),
      system:
        "You are a professional translator. Translate the user's text faithfully, preserving tone, formatting and line breaks. Reply with the translation ONLY — no notes, no quotes, no explanations.",
      prompt: `Translate the following text from ${from} into ${data.target}:\n\n${data.text}`,
    });

    return { translation: (await result.text).trim() };
  });
