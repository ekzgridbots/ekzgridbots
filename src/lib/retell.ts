import { ANALYSIS_FIELDS, buildBeginMessage, buildPrompt } from "./build-prompt";
import type { BusinessProfile } from "./types";

export interface RetellProvisionResult {
  llmId: string | null;
  agentId: string | null;
  error: string | null;
}

export async function provisionRetellAgent(
  profile: BusinessProfile,
): Promise<RetellProvisionResult> {
  const apiKey = process.env.RETELL_API_KEY;
  if (!apiKey) {
    return {
      llmId: null,
      agentId: null,
      error: "RETELL_API_KEY is not set — prompt is ready to paste into Retell.",
    };
  }

  try {
    const llm = await retellRequest<{ llm_id: string }>("/create-retell-llm", apiKey, {
      general_prompt: buildPrompt(profile),
      begin_message: buildBeginMessage(profile),
      general_tools: [
        {
          type: "end_call",
          name: "end_call",
          description: "End the call after the handoff is confirmed.",
        },
      ],
      post_call_analysis_data: ANALYSIS_FIELDS.map((field) => ({
        type: field.type === "enum" ? "enum" : "string",
        name: field.name,
        description: field.description,
        examples: field.examples,
      })),
    });

    const agent = await retellRequest<{ agent_id: string }>("/create-agent", apiKey, {
      agent_name: `${profile.name} 24/7 receptionist`,
      voice_id: process.env.RETELL_VOICE_ID || "11labs-Adrian",
      voice_model: "eleven_multilingual_v2",
      language: "en-US",
      webhook_url: process.env.RETELL_WEBHOOK_URL || undefined,
      response_engine: {
        type: "retell-llm",
        llm_id: llm.llm_id,
      },
    });

    return { llmId: llm.llm_id, agentId: agent.agent_id, error: null };
  } catch (error) {
    return {
      llmId: null,
      agentId: null,
      error: error instanceof Error ? error.message : "Retell provision failed",
    };
  }
}

async function retellRequest<T>(path: string, apiKey: string, body: unknown): Promise<T> {
  const response = await fetch(`https://api.retellai.com${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Retell ${path} ${response.status}: ${text.slice(0, 300)}`);
  }

  return (await response.json()) as T;
}
