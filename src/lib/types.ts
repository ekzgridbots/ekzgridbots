export type SourceKind = "website" | "google_business_profile";

export type Coverage = "24_7";

export type LeadUrgency = "emergency" | "same_day" | "this_week" | "flexible";

export type LanguageLock = "en" | "es" | "unset";

export interface BusinessHours {
  label: string;
  value: string;
}

export interface BusinessFaq {
  question: string;
  answer: string;
}

export interface BusinessLocation {
  label: string;
  address: string;
}

export interface BusinessProfile {
  name: string;
  sourceUrl: string;
  sourceKind: SourceKind;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  serviceArea: string[];
  services: string[];
  industries: string[];
  hours: BusinessHours[];
  faqs: BusinessFaq[];
  neverClaim: string[];
  summary: string;
  coverage: Coverage;
}

export interface LeadFields {
  name: string | null;
  phone: string | null;
  email: string | null;
  service: string | null;
  urgency: LeadUrgency | null;
  reason: string | null;
  summary: string | null;
}

export interface CapturedLead extends LeadFields {
  id: string;
  agentId: string | null;
  callId: string | null;
  businessName: string;
  sourceUrl: string;
  createdAt: string;
  rawTranscript: string | null;
  hubspotContactId: string | null;
  notificationSent: boolean;
}

export interface ReceptionistBuild {
  id: string;
  createdAt: string;
  priceUsdPerMonth: 297;
  coverage: Coverage;
  profile: BusinessProfile;
  prompt: string;
  beginMessage: string;
  analysisFields: PostCallField[];
  retellLlmId: string | null;
  retellAgentId: string | null;
  retellError: string | null;
}

export interface PostCallField {
  name: keyof LeadFields;
  type: "string" | "enum";
  description: string;
  examples?: string[];
}

export interface IngestRequest {
  url: string;
  ownerEmail?: string;
}

export interface RetellCallPayload {
  event?: string;
  call?: {
    call_id?: string;
    agent_id?: string;
    transcript?: string;
    from_number?: string;
    to_number?: string;
    call_analysis?: {
      custom_analysis_data?: Record<string, unknown>;
    };
  };
}

export function assertNever(value: never, label: string): never {
  throw new Error(`Unhandled ${label}: ${String(value)}`);
}
