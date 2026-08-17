import { randomUUID } from "node:crypto";
import { ANALYSIS_FIELDS, MONTHLY_PRICE_USD, buildBeginMessage, buildPrompt } from "./build-prompt";
import { extractBusiness } from "./extract-business";
import { fetchSourcePage } from "./fetch-source";
import { provisionRetellAgent } from "./retell";
import { saveBuild } from "./store";
import type { ReceptionistBuild } from "./types";

export async function ingestBusinessUrl(rawUrl: string): Promise<ReceptionistBuild> {
  const page = await fetchSourcePage(rawUrl);
  const profile = extractBusiness({
    url: page.url,
    html: page.html,
    title: page.title ?? undefined,
  });

  const retell = await provisionRetellAgent(profile);
  const build: ReceptionistBuild = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    priceUsdPerMonth: MONTHLY_PRICE_USD,
    coverage: "24_7",
    profile,
    prompt: buildPrompt(profile),
    beginMessage: buildBeginMessage(profile),
    analysisFields: ANALYSIS_FIELDS,
    retellLlmId: retell.llmId,
    retellAgentId: retell.agentId,
    retellError: retell.error,
  };

  await saveBuild(build);
  return build;
}
