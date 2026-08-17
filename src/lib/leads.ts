import { z } from "zod";
import { emptyLeadFields } from "./build-prompt";
import type { LeadFields, LeadUrgency, RetellCallPayload } from "./types";

const urgencySchema = z.enum(["emergency", "same_day", "this_week", "flexible"]);

const leadSchema = z.object({
  name: z.string().min(1).nullable(),
  phone: z.string().min(7).nullable(),
  email: z.string().email().nullable(),
  service: z.string().min(1).nullable(),
  urgency: urgencySchema.nullable(),
  reason: z.string().min(1).nullable(),
  summary: z.string().min(1).nullable(),
});

export function parseUrgency(value: unknown): LeadUrgency | null {
  const parsed = urgencySchema.safeParse(normalizeKey(value));
  return parsed.success ? parsed.data : null;
}

export function mapRetellPayload(payload: RetellCallPayload): LeadFields {
  const analysis = payload.call?.call_analysis?.custom_analysis_data ?? {};
  const transcript = payload.call?.transcript ?? "";
  const fromNumber = payload.call?.from_number ?? null;

  const fields: LeadFields = {
    name: asText(analysis.name) ?? nameFromTranscript(transcript),
    phone: asText(analysis.phone) ?? fromNumber,
    email: asEmail(analysis.email) ?? emailFromTranscript(transcript),
    service: asText(analysis.service) ?? serviceFromTranscript(transcript),
    urgency: parseUrgency(analysis.urgency) ?? urgencyFromTranscript(transcript),
    reason: asText(analysis.reason) ?? asText(analysis.motivo),
    summary: asText(analysis.summary) ?? fallbackSummary(transcript),
  };

  return normalizeLead(fields);
}

export function normalizeLead(fields: LeadFields): LeadFields {
  const parsed = leadSchema.safeParse({
    name: emptyToNull(fields.name),
    phone: emptyToNull(fields.phone),
    email: emptyToNull(fields.email),
    service: emptyToNull(fields.service),
    urgency: fields.urgency,
    reason: emptyToNull(fields.reason),
    summary: emptyToNull(fields.summary),
  });

  if (!parsed.success) {
    return {
      ...emptyLeadFields(),
      name: emptyToNull(fields.name),
      phone: emptyToNull(fields.phone),
      email: asEmail(fields.email),
      service: emptyToNull(fields.service),
      urgency: parseUrgency(fields.urgency),
      reason: emptyToNull(fields.reason),
      summary: emptyToNull(fields.summary),
    };
  }

  return parsed.data;
}

export function leadCompleteness(fields: LeadFields): number {
  const keys: (keyof LeadFields)[] = [
    "name",
    "phone",
    "email",
    "service",
    "urgency",
    "reason",
    "summary",
  ];
  const filled = keys.filter((key) => Boolean(fields[key])).length;
  return filled / keys.length;
}

function asText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asEmail(value: unknown): string | null {
  const text = asText(value);
  if (!text) return null;
  return z.string().email().safeParse(text).success ? text : null;
}

function emptyToNull(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeKey(value: unknown): unknown {
  if (typeof value !== "string") return value;
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function nameFromTranscript(transcript: string): string | null {
  const match = transcript.match(/(?:my name is|this is|me llamo)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  return match?.[1] ?? null;
}

function emailFromTranscript(transcript: string): string | null {
  const match = transcript.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match?.[0]?.toLowerCase() ?? null;
}

function serviceFromTranscript(transcript: string): string | null {
  const options = [
    "mobile patrol",
    "security guard",
    "fire watch",
    "k9",
    "alarm response",
    "executive protection",
  ];
  const lower = transcript.toLowerCase();
  return options.find((option) => lower.includes(option)) ?? null;
}

function urgencyFromTranscript(transcript: string): LeadUrgency | null {
  const lower = transcript.toLowerCase();
  if (/(emergency|urgente|right now|asap)/.test(lower)) return "emergency";
  if (/(today|same day|tonight)/.test(lower)) return "same_day";
  if (/(this week|mañana|tomorrow)/.test(lower)) return "this_week";
  if (/(whenever|flexible|no rush)/.test(lower)) return "flexible";
  return null;
}

function fallbackSummary(transcript: string): string | null {
  const compact = transcript.replace(/\s+/g, " ").trim();
  if (!compact) return null;
  return compact.length > 280 ? `${compact.slice(0, 279)}…` : compact;
}
