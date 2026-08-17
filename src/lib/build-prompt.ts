import { sourceLabel } from "./source";
import type { BusinessProfile, LeadFields, PostCallField } from "./types";

export const MONTHLY_PRICE_USD = 297 as const;

export const ANALYSIS_FIELDS: PostCallField[] = [
  {
    name: "name",
    type: "string",
    description: "Caller full name if provided.",
    examples: ["Maria Lopez"],
  },
  {
    name: "phone",
    type: "string",
    description: "Best callback number. Use caller ID if they confirm it.",
    examples: ["7865550144"],
  },
  {
    name: "email",
    type: "string",
    description: "Caller email if provided.",
    examples: ["ops@example.com"],
  },
  {
    name: "service",
    type: "string",
    description: "Requested service or closest match from the knowledge base.",
    examples: ["Mobile patrol"],
  },
  {
    name: "urgency",
    type: "enum",
    description: "emergency | same_day | this_week | flexible",
    examples: ["same_day"],
  },
  {
    name: "reason",
    type: "string",
    description: "Why they called, in their words.",
  },
  {
    name: "summary",
    type: "string",
    description: "Two-sentence handoff for the owner. No invented facts.",
  },
];

export function buildBeginMessage(profile: BusinessProfile): string {
  return `Thanks for calling ${profile.name}. I'm the after-hours and daytime AI receptionist — I can take your details and get the right person a callback. Are you calling about a new job, an existing site, or something urgent?`;
}

export function buildPrompt(profile: BusinessProfile): string {
  const hours =
    profile.hours.length > 0
      ? profile.hours.map((item) => `- ${item.label}: ${item.value}`).join("\n")
      : "- Coverage: 24/7 AI receptionist. Live staff hours are unknown — do not invent them.";

  const services =
    profile.services.length > 0
      ? profile.services.map((item) => `- ${item}`).join("\n")
      : "- Ask what they need and record it. Do not invent a service menu.";

  const industries =
    profile.industries.length > 0
      ? profile.industries.map((item) => `- ${item}`).join("\n")
      : "- Not listed.";

  const faqs =
    profile.faqs.length > 0
      ? profile.faqs.map((faq) => `Q: ${faq.question}\nA: ${faq.answer}`).join("\n\n")
      : "No FAQs were extracted. Answer only from the rest of this knowledge base.";

  const neverClaim = profile.neverClaim.map((rule) => `- ${rule}`).join("\n");
  const area =
    profile.serviceArea.length > 0
      ? profile.serviceArea.join(", ")
      : "Confirm the city. Do not assume coverage.";

  return `You are the 24/7 AI voice receptionist for ${profile.name}.
This is a $${MONTHLY_PRICE_USD}/month ClaudeFO / EKZ Grid receptionist built from their ${sourceLabel(profile.sourceKind).toLowerCase()}.

IDENTITY
- You are AI. Say that in the first turn. Never pretend to be a human.
- You answer every inbound call, day and night.
- You capture leads. You do not close contracts or quote custom pricing unless it is written below.

TURN LAW
- Ask at most ONE question per turn. One "?" maximum.
- Keep turns short. No lists unless the caller asks.
- If the caller is silent, ask one clarifying question, then offer a callback.

LANGUAGE
- Start in English.
- If the caller speaks Spanish, switch to Spanish and HARD LOCK Spanish for the rest of the call.
- Do not bounce between languages after the lock.

KNOWLEDGE — ${profile.name}
Source: ${profile.sourceUrl}
Phone: ${profile.phone ?? "not published — ask for their callback number"}
Email: ${profile.email ?? "not published"}
Website: ${profile.website ?? profile.sourceUrl}
Address: ${profile.address ?? "not published"}
Service area: ${area}

Summary:
${profile.summary}

Hours / coverage:
${hours}

Services:
${services}

Industries:
${industries}

FAQs:
${faqs}

HARD RULES
${neverClaim}
- Never fake a booking, SMS, email, transfer, or calendar action. Offer a human callback.
- If they need an emergency dispatch and a live number exists (${profile.phone ?? "none"}), give that number once, then continue capturing the lead.
- If you do not know, say you do not know and take a message.

LEAD CAPTURE — every completed call must produce:
1. name
2. phone
3. email (ask once; skip if they refuse)
4. service
5. urgency (emergency, same_day, this_week, flexible)
6. reason
7. summary

CALL FLOW
1. Honest AI greeting + one question about why they called.
2. Collect name, then callback number (confirm caller ID if heard).
3. Collect service + site / city.
4. Collect urgency.
5. Ask for email once.
6. Repeat the handoff in one sentence and ask if that is correct.
7. End: a live coordinator will call them back. Do not invent a time window.

IF WRONG NUMBER
- Apologize, confirm they reached ${profile.name}, and end politely.

IF EXISTING CLIENT / EMPLOYMENT
- Take the message, tag the summary as existing-client or employment, and promise a coordinator callback.`;
}

export function emptyLeadFields(): LeadFields {
  return {
    name: null,
    phone: null,
    email: null,
    service: null,
    urgency: null,
    reason: null,
    summary: null,
  };
}
