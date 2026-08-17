import { describe, expect, it } from "vitest";
import { mergeProfiles } from "./merge-profile";
import type { BusinessProfile } from "./types";

function stub(overrides: Partial<BusinessProfile>): BusinessProfile {
  return {
    name: "Business",
    sourceUrl: "https://example.com",
    sourceKind: "website",
    phone: null,
    email: null,
    website: "https://example.com",
    address: null,
    serviceArea: [],
    services: [],
    industries: [],
    hours: [],
    faqs: [],
    neverClaim: [],
    summary: "short",
    coverage: "24_7",
    ...overrides,
  };
}

describe("mergeProfiles", () => {
  it("fills missing contact facts from the extra page", () => {
    const merged = mergeProfiles(
      stub({ name: "Breadcrumb", services: ["Mobile Patrol"] }),
      stub({
        name: "Nation Security",
        phone: "800-260-5615",
        address: "12750 NW 17th St",
        summary: "A longer description of the security company used for the receptionist.",
      }),
    );

    expect(merged.name).toBe("Nation Security");
    expect(merged.phone).toBe("800-260-5615");
    expect(merged.address).toMatch(/12750/);
    expect(merged.services).toContain("Mobile Patrol");
  });
});
