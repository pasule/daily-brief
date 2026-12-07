import type { ChatMessage } from "../prompts/daily-brief";
import type { AppEnv } from "../types";

export interface LlmCompletionResult {
  text: string;
  provider: string;
  model: string;
}

/**
 * Extracts text content from both modern OpenAI-compatible Workers AI responses
 * (`choices[0].message.content`) and classic Workers AI `{ response: string }` outputs.
 */
export function extractWorkersAiText(raw: unknown): string {
  if (typeof raw === "string") return raw;
  if (!raw || typeof raw !== "object") return "";

  const obj = raw as Record<string, unknown>;

  if (typeof obj["response"] === "string") {
    return obj["response"];
  }
  if (obj["response"] && typeof obj["response"] === "object") {
    return JSON.stringify(obj["response"]);
  }

  const choices = obj["choices"];
  if (Array.isArray(choices) && choices.length > 0) {
    const first = choices[0] as Record<string, unknown> | undefined;
    const message = first?.["message"] as Record<string, unknown> | undefined;
    if (typeof message?.["content"] === "string") {
      return message["content"];
    }
    if (Array.isArray(message?.["content"])) {
      return message["content"]
        .map((part) =>
          typeof part === "string"
            ? part
            : typeof (part as Record<string, unknown>)?.["text"] === "string"
              ? String((part as Record<string, unknown>)["text"])
              : ""
        )
        .join("");
    }
  }

  if (typeof obj["output_text"] === "string") {
    return obj["output_text"];
  }

  return "";
}

/**
 * Robustly extracts the outermost JSON object from LLM text output, stripping
 * `<think>...</think>` blocks and markdown code fences if present.
 */
export function extractJsonObjectString(rawText: string): string {
  let cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();

  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
  if (fenceMatch?.[1]) {
    cleaned = fenceMatch[1].trim();
  }

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

async function runWorkersAiModel(
  env: AppEnv,
  model: string,
  messages: ChatMessage[]
): Promise<LlmCompletionResult> {
  const input: Record<string, unknown> = {
    messages,
    temperature: 0.3,
  };

  // Some Workers AI models (e.g. qwen3.8-27b) disallow max_tokens; only send when safe
  if (!model.includes("qwen3.8")) {
    input["max_tokens"] = 6144;
  }

  // Keep reasoning lightweight on reasoning-capable models for speed and low Neuron usage
  if (
    model.includes("gpt-oss") ||
    model.includes("qwen3.8") ||
    model.includes("gemma-4")
  ) {
    input["reasoning_effort"] = "low";
  }

  const aiRunner = env.AI as {
    run: (modelName: string, params: Record<string, unknown>) => Promise<unknown>;
  };

  const result = await aiRunner.run(model, input);
  const text = extractWorkersAiText(result).trim();
  if (!text) {
    throw new Error(`Workers AI model ${model} returned empty output`);
  }

  // Validate JSON right here so malformed outputs immediately trigger fallback model
  const extracted = extractJsonObjectString(text);
  JSON.parse(extracted);

  return { text: extracted, provider: "workers-ai", model };
}

async function callWorkersAi(
  env: AppEnv,
  messages: ChatMessage[]
): Promise<LlmCompletionResult> {
  const primaryModel: string = env.WORKERS_AI_MODEL || "@cf/openai/gpt-oss-120b";
  const fallbackModel: string =
    env.WORKERS_AI_FALLBACK_MODEL || "@cf/openai/gpt-oss-20b";

  try {
    return await runWorkersAiModel(env, primaryModel, messages);
  } catch (primaryErr) {
    const primaryMsg =
      primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
    console.error(
      JSON.stringify({
        message: "workers_ai_primary_failed",
        model: primaryModel,
        fallbackModel,
        error: primaryMsg,
      })
    );

    if (fallbackModel && fallbackModel !== primaryModel) {
      return await runWorkersAiModel(env, fallbackModel, messages);
    }
    throw primaryErr;
  }
}

async function callGemini(
  env: AppEnv,
  messages: ChatMessage[]
): Promise<LlmCompletionResult> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const systemMsg = messages.find((m) => m.role === "system")?.content ?? "";
  const userMsg = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n\n");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: systemMsg ? { parts: [{ text: systemMsg }] } : undefined,
      contents: [{ role: "user", parts: [{ text: userMsg }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errBody.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    throw new Error(`Gemini model ${model} returned empty output`);
  }

  return { text, provider: "gemini", model };
}

async function callOpenAiCompatible(
  env: AppEnv,
  messages: ChatMessage[]
): Promise<LlmCompletionResult> {
  const apiKey = env.OPENAI_API_KEY?.trim();
  const baseUrl = (env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: "json_object" },
    }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`OpenAI-compatible API HTTP ${response.status}: ${errBody.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim() ?? "";
  if (!text) {
    throw new Error(`OpenAI-compatible model ${model} returned empty output`);
  }

  return { text, provider: "openai-compatible", model };
}

/**
 * Generates JSON completion using the configured provider, automatically falling back
 * to Cloudflare Workers AI if an external provider is misconfigured or rate-limited.
 */
export async function generateEditorialCompletion(
  env: AppEnv,
  messages: ChatMessage[]
): Promise<LlmCompletionResult> {
  const provider = (env.LLM_PROVIDER || "workers-ai").toLowerCase();

  if (provider === "gemini") {
    try {
      return await callGemini(env, messages);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "gemini_failed_falling_back_to_workers_ai",
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return await callWorkersAi(env, messages);
    }
  }

  if (provider === "openai-compatible") {
    try {
      return await callOpenAiCompatible(env, messages);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "openai_compatible_failed_falling_back_to_workers_ai",
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return await callWorkersAi(env, messages);
    }
  }

  return await callWorkersAi(env, messages);
}
