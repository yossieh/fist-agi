import "server-only";
import { env, requireEnv } from "@/server/env";

export type AgentTurn = { role: "system" | "user" | "assistant"; content: string };
export type AgentRequest = { agentId: string; businessId: string; messages: AgentTurn[]; metadata?: Record<string, unknown> };
export type AgentResponse = { content: string; provider: string; model: string; usage?: { inputTokens?: number; outputTokens?: number }; raw?: unknown };

export interface AgentRuntime { run(request: AgentRequest, signal?: AbortSignal): Promise<AgentResponse> }

class DisabledRuntime implements AgentRuntime {
  async run(): Promise<AgentResponse> { throw new Error("Agent runtime is disabled. Configure AGENT_PROVIDER and provider credentials."); }
}

class OpenAICompatibleRuntime implements AgentRuntime {
  async run(request: AgentRequest, signal?: AbortSignal): Promise<AgentResponse> {
    const config = requireEnv("AGENT_API_URL", "AGENT_API_KEY", "AGENT_MODEL");
    const response = await fetch(`${config.AGENT_API_URL.replace(/\/$/, "")}/chat/completions`, {
      method: "POST", signal,
      headers: { authorization: `Bearer ${config.AGENT_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ model: config.AGENT_MODEL, messages: request.messages }),
    });
    if (!response.ok) throw new Error(`Agent provider failed (${response.status})`);
    const data = await response.json() as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Agent provider returned no content");
    return { content, provider: env.AGENT_PROVIDER, model: config.AGENT_MODEL, usage: { inputTokens: data.usage?.prompt_tokens, outputTokens: data.usage?.completion_tokens } };
  }
}

export function getAgentRuntime(): AgentRuntime {
  return env.AGENT_PROVIDER === "openai-compatible" ? new OpenAICompatibleRuntime() : new DisabledRuntime();
}
