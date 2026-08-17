import type { BusinessProfile } from "./types";

export function mergeProfiles(primary: BusinessProfile, extra: BusinessProfile): BusinessProfile {
  return {
    ...primary,
    name: betterName(primary.name, extra.name),
    phone: primary.phone || extra.phone,
    email: primary.email || extra.email,
    website: primary.website || extra.website,
    address: primary.address || extra.address,
    serviceArea: unique([...primary.serviceArea, ...extra.serviceArea]),
    services: unique([...primary.services, ...extra.services]),
    industries: unique([...primary.industries, ...extra.industries]),
    hours: primary.hours.length > 0 ? primary.hours : extra.hours,
    faqs: primary.faqs.length > 0 ? primary.faqs : extra.faqs,
    neverClaim: unique([...primary.neverClaim, ...extra.neverClaim]),
    summary: primary.summary.length >= extra.summary.length ? primary.summary : extra.summary,
  };
}

function betterName(left: string, right: string): string {
  if (/^(business|breadcrumb)$/i.test(left) && right) return right;
  return left;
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
