import { classifySource, normalizeUrl, placeNameFromGbpUrl } from "./source";
import type { BusinessFaq, BusinessHours, BusinessProfile, SourceKind } from "./types";

const PHONE_RE = /(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/g;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

const SERVICE_HINTS = [
  "security guard",
  "security guards",
  "mobile patrol",
  "k9",
  "alarm response",
  "fire watch",
  "executive protection",
  "access control",
  "lock and unlock",
  "concierge",
  "event security",
];

const NEVER_CLAIM_DEFAULTS = [
  "Never invent pricing, licenses, coverage cities, or response times that are not in this knowledge base.",
  "Never pretend a booking, SMS, email, or calendar hold was completed. Offer a callback instead.",
  "Never claim to be a human receptionist.",
];

export interface ExtractInput {
  url: string;
  html: string;
  title?: string;
}

export function extractBusiness(input: ExtractInput): BusinessProfile {
  const sourceUrl = normalizeUrl(input.url);
  const sourceKind = classifySource(sourceUrl);
  const text = htmlToText(input.html);
  const jsonLd = extractJsonLd(input.html);

  const name = firstGoodName([
    jsonLd.name,
    extractOg(input.html, "og:site_name"),
    placeNameFromGbpUrl(sourceUrl),
    input.title,
    extractOg(input.html, "og:title"),
    headingName(input.html),
    hostAsName(sourceUrl),
  ]);

  const phone =
    firstPhone(jsonLd.telephone) ||
    firstPhone(extractTelHref(input.html)) ||
    firstPhone(text);

  const email =
    firstEmail(jsonLd.email) ||
    firstEmail(extractMailto(input.html)) ||
    firstEmail(text);

  const address =
    jsonLd.address ||
    extractLabeledValue(text, "Address") ||
    null;

  const hours = extractHours(input.html, text, jsonLd.hours);
  const faqs = extractFaqs(input.html, text);
  const services = unique([
    ...jsonLd.services,
    ...extractListAfterHeading(input.html, /what we do|our (full-spectrum )?security|services/i),
    ...SERVICE_HINTS.filter((hint) => text.toLowerCase().includes(hint)),
  ]);

  const industries = unique(
    extractListAfterHeading(input.html, /industries we serve|sectors we protect/i),
  );

  const serviceArea = unique([
    ...extractServiceArea(text, sourceKind),
    ...jsonLd.areas,
  ]);

  const summary =
    jsonLd.description ||
    extractMeta(input.html, "description") ||
    extractOg(input.html, "og:description") ||
    firstParagraph(text);

  return {
    name,
    sourceUrl,
    sourceKind,
    phone,
    email,
    website: sourceKind === "website" ? originOf(sourceUrl) : jsonLd.url || originOf(sourceUrl),
    address,
    serviceArea,
    services: services.slice(0, 16),
    industries: industries.slice(0, 16),
    hours,
    faqs: faqs.slice(0, 8),
    neverClaim: NEVER_CLAIM_DEFAULTS,
    summary: clip(summary, 420),
    coverage: "24_7",
  };
}

function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function extractJsonLd(html: string): {
  name?: string;
  telephone?: string;
  email?: string;
  address?: string;
  description?: string;
  url?: string;
  hours: BusinessHours[];
  services: string[];
  areas: string[];
} {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const hours: BusinessHours[] = [];
  const services: string[] = [];
  const areas: string[] = [];
  let name: string | undefined;
  let telephone: string | undefined;
  let email: string | undefined;
  let address: string | undefined;
  let description: string | undefined;
  let url: string | undefined;

  for (const block of blocks) {
    try {
      const parsed = JSON.parse(block[1] ?? "") as Record<string, unknown>;
      const nodes = Array.isArray(parsed["@graph"])
        ? (parsed["@graph"] as Record<string, unknown>[])
        : [parsed];

      for (const node of nodes) {
        if (typeof node.name === "string" && !name) name = node.name;
        if (typeof node.telephone === "string" && !telephone) telephone = node.telephone;
        if (typeof node.email === "string" && !email) email = node.email;
        if (typeof node.description === "string" && !description) description = node.description;
        if (typeof node.url === "string" && !url) url = node.url;
        if (node.address && typeof node.address === "object") {
          const addr = node.address as Record<string, unknown>;
          address = [addr.streetAddress, addr.addressLocality, addr.addressRegion, addr.postalCode]
            .filter((part) => typeof part === "string")
            .join(", ");
        } else if (typeof node.address === "string") {
          address = node.address;
        }
        if (Array.isArray(node.openingHours)) {
          for (const value of node.openingHours) {
            if (typeof value === "string") {
              hours.push({ label: "Hours", value });
            }
          }
        }
        if (typeof node.areaServed === "string") {
          areas.push(node.areaServed);
        }
      }
    } catch {
      // Ignore malformed JSON-LD.
    }
  }

  return { name, telephone, email, address, description, url, hours, services, areas };
}

function extractOg(html: string, property: string): string | undefined {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    "i",
  );
  return html.match(re)?.[1];
}

function extractMeta(html: string, name: string): string | undefined {
  const re = new RegExp(
    `<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']`,
    "i",
  );
  return html.match(re)?.[1];
}

function headingName(html: string): string | undefined {
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  if (!h1) return undefined;
  return htmlToText(h1).split("\n")[0];
}

function extractTelHref(html: string): string | undefined {
  return html.match(/href=["']tel:([^"']+)["']/i)?.[1];
}

function extractMailto(html: string): string | undefined {
  return html.match(/href=["']mailto:([^"'?]+)["']/i)?.[1];
}

function extractHours(html: string, text: string, jsonLdHours: BusinessHours[]): BusinessHours[] {
  if (jsonLdHours.length > 0) {
    return jsonLdHours;
  }

  if (/24\s*\/\s*7|round-the-clock|around the clock/i.test(text)) {
    return [{ label: "Coverage", value: "24/7 dispatch and emergency response" }];
  }

  const labeled = extractLabeledValue(text, "Hours");
  if (labeled) {
    return [{ label: "Hours", value: labeled }];
  }

  void html;
  return [];
}

function extractFaqs(html: string, text: string): BusinessFaq[] {
  const faqs: BusinessFaq[] = [];
  const questionBlocks = [
    ...html.matchAll(/<(?:h2|h3|h4|strong|summary)[^>]*>([\s\S]*?)<\/(?:h2|h3|h4|strong|summary)>/gi),
  ];

  for (const block of questionBlocks) {
    const question = htmlToText(block[1] ?? "").trim();
    if (!question.endsWith("?")) continue;
    const after = html.slice((block.index ?? 0) + block[0].length, (block.index ?? 0) + block[0].length + 900);
    const answer = htmlToText(after).split("\n").filter(Boolean)[0];
    if (answer && answer.length > 40) {
      faqs.push({ question, answer: clip(answer, 360) });
    }
  }

  if (faqs.length > 0) {
    return uniqueFaqs(faqs);
  }

  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  for (let i = 0; i < lines.length - 1; i += 1) {
    if (lines[i].endsWith("?") && lines[i + 1].length > 40) {
      faqs.push({ question: lines[i], answer: clip(lines[i + 1], 360) });
    }
  }

  return uniqueFaqs(faqs);
}

function extractListAfterHeading(html: string, heading: RegExp): string[] {
  const headingMatch = html.match(new RegExp(`<(?:h2|h3)[^>]*>[^<]*${heading.source}[^<]*</(?:h2|h3)>`, "i"));
  if (!headingMatch || headingMatch.index === undefined) {
    return [];
  }

  const window = html.slice(headingMatch.index, headingMatch.index + 4000);
  const items = [...window.matchAll(/<(?:h3|h4|li)[^>]*>([\s\S]*?)<\/(?:h3|h4|li)>/gi)]
    .map((item) => htmlToText(item[1] ?? "").trim())
    .filter((item) => item.length > 2 && item.length < 80 && !item.endsWith("?"));

  return unique(items);
}

function extractServiceArea(text: string, kind: SourceKind): string[] {
  const areas: string[] = [];
  const cityMatches = text.match(
    /\b(Miami(?:-Dade)?|Doral|Fort Lauderdale|West Palm Beach|Orlando|Tampa|Naples|Houston|Atlanta|Dallas|South Florida|Florida)\b/g,
  );
  if (cityMatches) {
    areas.push(...cityMatches);
  }
  if (kind === "google_business_profile" && areas.length === 0) {
    areas.push("Service area listed on Google Business Profile");
  }
  return unique(areas);
}

function extractLabeledValue(text: string, label: string): string | null {
  const re = new RegExp(`${label}\\s*\\n+([^\\n]+)`, "i");
  return text.match(re)?.[1]?.trim() || null;
}

function firstPhone(value?: string | null): string | null {
  if (!value) return null;
  const match = value.match(PHONE_RE);
  return match?.[0]?.replace(/\s+/g, " ").trim() || null;
}

function firstEmail(value?: string | null): string | null {
  if (!value) return null;
  const match = value.match(EMAIL_RE);
  return match?.[0]?.toLowerCase() || null;
}

function firstParagraph(text: string): string {
  return (
    text
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.length > 80) || text.slice(0, 280)
  );
}

function hostAsName(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "").split(".")[0] ?? "Business";
}

function originOf(url: string): string {
  return new URL(url).origin;
}

const JUNK_NAME =
  /^(breadcrumb|breadcrumbs|home|contact|menu|nav|search|blog|faq|faqs|get in touch|get a free quote|contact us|about|about us)$/i;

function firstGoodName(candidates: Array<string | null | undefined>): string {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const cleaned = cleanName(candidate);
    if (cleaned) return cleaned;
  }
  return "Business";
}

function cleanName(name: string): string | null {
  const parts = name
    .split(/\s*[|–]\s*/)
    .map((part) => part.trim().replace(/^(contact|about)\s+/i, ""))
    .filter((part) => part.length > 1 && !JUNK_NAME.test(part));

  if (parts.length === 0) {
    return null;
  }

  const branded = parts.find((part) => /security|clinic|dental|law|group|llc|inc/i.test(part));
  return branded || parts[0] || null;
}

function clip(value: string, max: number): string {
  const compact = value.replace(/\s+/g, " ").trim();
  return compact.length > max ? `${compact.slice(0, max - 1)}…` : compact;
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(value);
    }
  }
  return result;
}

function uniqueFaqs(faqs: BusinessFaq[]): BusinessFaq[] {
  const seen = new Set<string>();
  return faqs.filter((faq) => {
    const key = faq.question.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
