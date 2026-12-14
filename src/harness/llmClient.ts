export type ChatContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export interface ChatCompletionMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | ChatContentPart[] | null;
  tool_call_id?: string;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }>;
}

export interface OpenAIToolDef {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

const PRIMARY_MODELS = ["deepseek/deepseek-v4.1-flash"];
const DEFAULT_FALLBACK_MODELS = ["deepseek-v4.1-flash:free", "mimo-v2.6-flash:free"];
const DEFAULT_GEMINI_MODELS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
const DEFAULT_GEMINI_VISION_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-4-hydrogen"];

interface GatewayTarget {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
}

function buildGatewayChain(hasImage?: boolean): GatewayTarget[] {
  const targets: GatewayTarget[] = [];
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    const preferred = hasImage
      ? [
          process.env.GEMINI_VISION_MODEL?.trim(),
          ...DEFAULT_GEMINI_VISION_MODELS,
        ]
      : [
          process.env.GEMINI_MODEL?.trim(),
          ...DEFAULT_GEMINI_MODELS,
        ];
    const geminiModels = Array.from(new Set(preferred.filter((m): m is string => Boolean(m))));
    for (const model of geminiModels) {
      targets.push({
        name: "gemini",
        baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
        apiKey: geminiKey,
        model,
        maxTokens: 8192,
      });
    }
  }

  const primaryKey = process.env.COMPATIBLE_API_KEY?.trim();
  const primaryUrl = (process.env.COMPATIBLE_BASE_URL || "https://api.sandbase.ai/v1").replace(/\/+$/, "");
  if (primaryKey) {
    const primaryModels = (process.env.COMPATIBLE_MODEL || "")
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    const models = primaryModels.length > 0 ? primaryModels : PRIMARY_MODELS;
    for (const model of models) {
      targets.push({
        name: "primary",
        baseUrl: primaryUrl,
        apiKey: primaryKey,
        model,
        // Reasoning models (e.g. deepseek-v4.1-flash) consume tokens in reasoning_content before emitting content.
        maxTokens: 8192,
      });
    }
  }

  const fallbackKey = process.env.FALLBACK_API_KEY?.trim();
  const fallbackUrl = (process.env.FALLBACK_BASE_URL || "https://tokenharbor.ai/v1").replace(/\/+$/, "");
  if (fallbackKey) {
    const envFallbackModels = (process.env.FALLBACK_MODELS || "")
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    const models = envFallbackModels.length > 0 ? envFallbackModels : DEFAULT_FALLBACK_MODELS;
    for (const model of models) {
      targets.push({
        name: "fallback",
        baseUrl: fallbackUrl,
        apiKey: fallbackKey,
        model,
        maxTokens: 4096,
      });
    }
  }

  return targets;
}

export async function callFrontierGateway(params: {
  messages: ChatCompletionMessage[];
  tools?: OpenAIToolDef[];
  jsonMode?: boolean;
  hasImage?: boolean;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  onStatus?: (label: string) => void;
}): Promise<{
  model: string;
  message: { role: "assistant"; content: string | null; tool_calls?: ChatCompletionMessage["tool_calls"] };
} | null> {
  const targets = buildGatewayChain(params.hasImage);
  if (targets.length === 0) return null;

  for (let idx = 0; idx < targets.length; idx++) {
    const target = targets[idx];
    if (params.signal?.aborted) return null;
    if (idx > 0) {
      params.onStatus?.("Primary model was busy — switching to backup model...");
    }
    try {
      const controller = new AbortController();
      const onExternalAbort = () => controller.abort();
      params.signal?.addEventListener("abort", onExternalAbort, { once: true });
      const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 45000);

      const payload: Record<string, unknown> = {
        model: target.model,
        messages: params.messages,
        temperature: params.temperature ?? 0.6,
        max_tokens: params.maxTokens ? Math.max(target.maxTokens, params.maxTokens) : target.maxTokens,
      };
      if (params.tools && params.tools.length > 0) {
        payload.tools = params.tools;
        payload.tool_choice = "auto";
      }
      // Never force response_format=json_object on mimo-v2.6-flash:free (takes ~231s vs ~6s without it)
      if (params.jsonMode && !target.model.includes("mimo")) {
        payload.response_format = { type: "json_object" };
      }

      const res = await fetch(`${target.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${target.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timer);
      params.signal?.removeEventListener("abort", onExternalAbort);
      if (!res.ok) {
        console.warn(`[llmClient] ${target.name}:${target.model} HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const choice = data?.choices?.[0]?.message;
      const hasContent = Boolean(typeof choice?.content === "string" && choice.content.trim().length > 0);
      const hasToolCalls = Boolean(Array.isArray(choice?.tool_calls) && choice.tool_calls.length > 0);

      if (choice && (hasContent || hasToolCalls)) {
        return {
          model: target.model,
          message: {
            role: "assistant" as const,
            content: (choice.content ?? null) as string | null,
            tool_calls: choice.tool_calls as ChatCompletionMessage["tool_calls"],
          },
        };
      }

      console.warn(
        `[llmClient] ${target.name}:${target.model} returned empty content (finish_reason=${data?.choices?.[0]?.finish_reason ?? "unknown"})`
      );
    } catch (err) {
      if (params.signal?.aborted) return null;
      console.warn(`[llmClient] ${target.name}:${target.model} failed:`, (err as Error)?.message || err);
    }
  }

  return null;
}
