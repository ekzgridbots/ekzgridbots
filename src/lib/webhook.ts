import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { mapRetellPayload } from "./leads";
import { upsertHubSpotContact } from "./hubspot";
import { notifyOwner } from "./notify";
import { getLatestBuild, saveLead } from "./store";
import type { CapturedLead, RetellCallPayload } from "./types";

export function verifyRetellSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.RETELL_WEBHOOK_SECRET;
  if (!secret) {
    return true;
  }
  if (!signature) {
    return false;
  }

  const digest = createHmac("sha256", secret).update(rawBody).digest("hex");
  const left = Buffer.from(digest);
  const right = Buffer.from(signature);
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

export async function handleRetellWebhook(
  payload: RetellCallPayload,
  ownerEmail?: string,
): Promise<CapturedLead> {
  const build = await getLatestBuild();
  const fields = mapRetellPayload(payload);

  const lead: CapturedLead = {
    id: payload.call?.call_id || randomUUID(),
    agentId: payload.call?.agent_id ?? build?.retellAgentId ?? null,
    callId: payload.call?.call_id ?? null,
    businessName: build?.profile.name ?? "Unknown business",
    sourceUrl: build?.profile.sourceUrl ?? "",
    createdAt: new Date().toISOString(),
    rawTranscript: payload.call?.transcript ?? null,
    hubspotContactId: null,
    notificationSent: false,
    ...fields,
  };

  const hubspot = await upsertHubSpotContact(lead);
  lead.hubspotContactId = hubspot.contactId;
  lead.notificationSent = await notifyOwner(lead, ownerEmail);
  await saveLead(lead);
  return lead;
}
