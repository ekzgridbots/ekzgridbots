import { describe, expect, it } from "vitest";
import { MONTHLY_PRICE_USD, buildBeginMessage, buildPrompt } from "./build-prompt";
import type { BusinessProfile } from "./types";

const profile: BusinessProfile = {
  name: "Nation Security",
  sourceUrl: "https://nationsecurity.com/",
  sourceKind: "website",
  phone: "800-260-5615",
  email: "info@nationsecurity.com",
  website: "https://nationsecurity.com",
  address: "12750 NW 17th St Suite 207 Miami, FL 33182",
  serviceArea: ["Miami", "Florida"],
  services: ["Security Guards", "Mobile Patrol"],
  industries: ["HOA’s (Homeowners Associations)"],
  hours: [{ label: "Coverage", value: "24/7 dispatch and emergency response" }],
  faqs: [
    {
      question: "Can you respond to building alarms?",
      answer: "Yes. 24/7 dispatch routes the nearest unit.",
    },
  ],
  neverClaim: ["Never pretend a booking was completed."],
  summary: "Florida security guard services with 24/7 dispatch.",
  coverage: "24_7",
};

describe("buildPrompt", () => {
  it("encodes the $297 24/7 offer rules", () => {
    const prompt = buildPrompt(profile);
    expect(MONTHLY_PRICE_USD).toBe(297);
    expect(prompt).toContain("$297/month");
    expect(prompt).toContain("24/7");
    expect(prompt).toContain("Ask at most ONE question per turn");
    expect(prompt).toContain("HARD LOCK Spanish");
    expect(prompt).toContain("Never fake a booking");
    expect(prompt).toContain("You are AI");
    expect(prompt).toContain("Nation Security");
    expect(prompt).toContain("800-260-5615");
  });

  it("opens honestly as AI", () => {
    expect(buildBeginMessage(profile)).toMatch(/AI receptionist/i);
    expect(buildBeginMessage(profile)).toContain("Nation Security");
    expect((buildBeginMessage(profile).match(/\?/g) ?? []).length).toBe(1);
  });
});
