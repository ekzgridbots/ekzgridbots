import { randomUUID } from "node:crypto";
import { ANALYSIS_FIELDS, MONTHLY_PRICE_USD, buildBeginMessage, buildPrompt } from "./build-prompt";
import { extractBusiness } from "./extract-business";
import { fetchSourcePage } from "./fetch-source";
import { mergeProfiles } from "./merge-profile";
import { provisionRetellAgent } from "./retell";
import { classifySource } from "./source";
import { saveBuild } from "./store";
import type { BusinessProfile, ReceptionistBuild } from "./types";

export async function ingestBusinessUrl(rawUrl: string): Promise<ReceptionistBuild> {
  const page = await fetchSourcePage(rawUrl);
  let profile = extractBusiness({
    url: page.url,
    html: page.html,
    title: page.title ?? undefined,
  });

  if (classifySource(page.url) === "website") {
    profile = await enrichFromSameOrigin(profile, page.url);
  }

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

async function enrichFromSameOrigin(profile: BusinessProfile, pageUrl: string): Promise<BusinessProfile> {
  const origin = new URL(pageUrl).origin;
  const extras = new Set([origin, `${origin}/contact`, `${origin}/contact-us`]);
  extras.delete(new URL(pageUrl).origin + new URL(pageUrl).pathname.replace(/\/$/, ""));

  let merged = profile;
  for (const extraUrl of extras) {
    if (samePage(extraUrl, pageUrl)) continue;
    try {
      const extra = await fetchSourcePage(extraUrl);
      merged = mergeProfiles(
        merged,
        extractBusiness({
          url: extra.url,
          html: extra.html,
          title: extra.title ?? undefined,
        }),
      );
    } catch {
      // Optional enrichment — ignore missing contact pages.
    }
  }
  return merged;
}

function samePage(left: string, right: string): boolean {
  const a = new URL(left);
  const b = new URL(right);
  return a.origin === b.origin && a.pathname.replace(/\/$/, "") === b.pathname.replace(/\/$/, "");
}
