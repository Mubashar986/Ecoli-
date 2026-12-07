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

const MODELS = ["deepseek-v4.1-flash:free", "mimo-v2.6-flash:free"];

export async function callFrontierGateway(params: {
  messages: ChatCompletionMessage[];
  tools?: OpenAIToolDef[];
  jsonMode?: boolean;
  temperature?: number;
  signal?: AbortSignal;
}): Promise<{
  model: string;
  message: { role: "assistant"; content: string | null; tool_calls?: ChatCompletionMessage["tool_calls"] };
} | null> {
  const baseUrl = (process.env.COMPATIBLE_BASE_URL || "https://tokenharbor.ai/v1").replace(
    /\/+$/,
    ""
  );
  const apiKey = process.env.COMPATIBLE_API_KEY;
  if (!apiKey) return null;

  for (const model of MODELS) {
    if (params.signal?.aborted) return null;
    try {
      const controller = new AbortController();
      const onExternalAbort = () => controller.abort();
      params.signal?.addEventListener("abort", onExternalAbort, { once: true });
      const timer = setTimeout(() => controller.abort(), 45000);

      const payload: Record<string, unknown> = {
        model,
        messages: params.messages,
        temperature: params.temperature ?? 0.6,
        max_tokens: 4096,
      };
      if (params.tools && params.tools.length > 0) {
        payload.tools = params.tools;
        payload.tool_choice = "auto";
      }
      // Never force response_format=json_object on mimo-v2.6-flash:free (takes ~231s vs ~6s without it)
      if (params.jsonMode && !model.includes("mimo")) {
        payload.response_format = { type: "json_object" };
      }

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timer);
      params.signal?.removeEventListener("abort", onExternalAbort);
      if (!res.ok) {
        console.warn(`[llmClient] ${model} HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const choice = data?.choices?.[0]?.message;
      if (choice) {
        return {
          model,
          message: {
            role: "assistant" as const,
            content: (choice.content ?? null) as string | null,
            tool_calls: choice.tool_calls as ChatCompletionMessage["tool_calls"],
          },
        };
      }
    } catch (err) {
      if (params.signal?.aborted) return null;
      console.warn(`[llmClient] ${model} failed:`, (err as Error)?.message || err);
      // Fall back to next model (mimo-v2.6-flash:free)
    }
  }

  return null;
}
