import { env } from "../config/env.js";
import type { ComparisonFinding } from "../types/entities.js";
import { AppError } from "../utils/app-error.js";

const systemPrompt = `You compare a placement slip against an insurance policy document.
Return only valid JSON with this shape:
{
  "summary": "short summary",
  "mismatchCount": 0,
  "mismatches": [
    {
      "clause": "name",
      "referenceText": "relevant text from reference",
      "comparisonText": "relevant text from policy",
      "severity": "low|medium|high|critical",
      "explanation": "why this is a mismatch",
      "recommendation": "what reviewer should do"
    }
  ]
}
If there are no mismatches, return an empty mismatches array and mismatchCount 0.`;

const comparisonFindingSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "mismatchCount", "mismatches"],
  properties: {
    summary: { type: "string" },
    mismatchCount: { type: "number" },
    mismatches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "clause",
          "referenceText",
          "comparisonText",
          "severity",
          "explanation",
          "recommendation",
        ],
        properties: {
          clause: { type: "string" },
          referenceText: { type: "string" },
          comparisonText: { type: "string" },
          severity: { type: "string", enum: ["low", "medium", "high", "critical"] },
          explanation: { type: "string" },
          recommendation: { type: "string" },
        },
      },
    },
  },
} as const;

function extractTextResponse(payload: unknown) {
  const data = payload as {
    output_text?: string;
    output?: Array<{
      content?: Array<{
        type?: string;
        text?: string;
      }>;
    }>;
  };

  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text;
  }

  return (
    data.output
      ?.flatMap((item) => item.content ?? [])
      .filter((item) => item.type === "output_text" || typeof item.text === "string")
      .map((item) => item.text ?? "")
      .join("") ?? ""
  );
}

function safeJsonParse(raw: string) {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned) as ComparisonFinding;
}

export const llmService = {
  async compareDocuments(referenceText: string, comparisonText: string, comparisonDocumentName: string) {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        instructions: systemPrompt,
        input: [
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: `Reference document text:\n${referenceText}\n\nComparison document (${comparisonDocumentName}) text:\n${comparisonText}`,
              },
            ],
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "comparison_finding",
            strict: true,
            schema: comparisonFindingSchema,
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new AppError(`OpenAI request failed: ${errorText}`, 502);
    }

    const payload = (await response.json()) as unknown;
    const rawText = extractTextResponse(payload);

    if (!rawText) {
      throw new AppError("OpenAI returned an empty response", 502);
    }

    return safeJsonParse(rawText);
  },
};
