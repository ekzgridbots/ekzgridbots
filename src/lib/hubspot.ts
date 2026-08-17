import type { CapturedLead } from "./types";

export interface HubSpotResult {
  contactId: string | null;
  error: string | null;
}

export async function upsertHubSpotContact(lead: CapturedLead): Promise<HubSpotResult> {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) {
    return { contactId: null, error: "HUBSPOT_ACCESS_TOKEN is not set" };
  }

  const properties: Record<string, string> = {};
  if (lead.name) {
    const [firstname, ...rest] = lead.name.split(" ");
    properties.firstname = firstname ?? lead.name;
    if (rest.length > 0) properties.lastname = rest.join(" ");
  }
  if (lead.phone) properties.phone = lead.phone;
  if (lead.email) properties.email = lead.email;
  if (lead.service) properties.hs_lead_status = "NEW";
  properties.message = [
    `Service: ${lead.service ?? "n/a"}`,
    `Urgency: ${lead.urgency ?? "n/a"}`,
    `Reason: ${lead.reason ?? "n/a"}`,
    `Summary: ${lead.summary ?? "n/a"}`,
    `Business: ${lead.businessName}`,
    `Source: ${lead.sourceUrl}`,
  ].join("\n");

  const idProperty = lead.email ? "email" : lead.phone ? "phone" : null;
  const endpoint = idProperty
    ? `https://api.hubapi.com/crm/v3/objects/contacts/${encodeURIComponent(
        lead.email ?? lead.phone ?? "",
      )}?idProperty=${idProperty}`
    : "https://api.hubapi.com/crm/v3/objects/contacts";

  const method = idProperty ? "PATCH" : "POST";

  try {
    const response = await fetch(endpoint, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ properties }),
    });

    if (response.status === 404 && method === "PATCH") {
      const created = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ properties }),
      });
      if (!created.ok) {
        const body = await created.text();
        return { contactId: null, error: `HubSpot ${created.status}: ${body.slice(0, 240)}` };
      }
      const json = (await created.json()) as { id?: string };
      return { contactId: json.id ?? null, error: null };
    }

    if (!response.ok) {
      const body = await response.text();
      return { contactId: null, error: `HubSpot ${response.status}: ${body.slice(0, 240)}` };
    }

    const json = (await response.json()) as { id?: string };
    return { contactId: json.id ?? null, error: null };
  } catch (error) {
    return {
      contactId: null,
      error: error instanceof Error ? error.message : "HubSpot request failed",
    };
  }
}
