import type { CapturedLead } from "./types";

export async function notifyOwner(lead: CapturedLead, ownerEmail?: string): Promise<boolean> {
  const to = ownerEmail || process.env.OWNER_NOTIFY_EMAIL;
  const key = process.env.RESEND_API_KEY;
  if (!to || !key) {
    return false;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM_EMAIL || "Grid Receptionist <noreply@ekzgridbots.com>",
      to: [to],
      subject: `New 24/7 receptionist lead — ${lead.businessName}`,
      text: [
        `Name: ${lead.name ?? "n/a"}`,
        `Phone: ${lead.phone ?? "n/a"}`,
        `Email: ${lead.email ?? "n/a"}`,
        `Service: ${lead.service ?? "n/a"}`,
        `Urgency: ${lead.urgency ?? "n/a"}`,
        `Reason: ${lead.reason ?? "n/a"}`,
        `Summary: ${lead.summary ?? "n/a"}`,
      ].join("\n"),
    }),
  });

  return response.ok;
}
