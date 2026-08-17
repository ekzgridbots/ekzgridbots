import { describe, expect, it } from "vitest";
import { classifySource, normalizeUrl, placeNameFromGbpUrl, sourceLabel } from "./source";

describe("source", () => {
  it("normalizes bare domains", () => {
    expect(normalizeUrl("nationsecurity.com")).toBe("https://nationsecurity.com/");
  });

  it("rejects empty input", () => {
    expect(() => normalizeUrl("   ")).toThrow(/required/i);
  });

  it("classifies websites vs Google Business Profiles", () => {
    expect(classifySource("https://nationsecurity.com/contact")).toBe("website");
    expect(
      classifySource("https://www.google.com/maps/place/Nation+Security/@25.79,-80.35,17z"),
    ).toBe("google_business_profile");
    expect(classifySource("https://maps.app.goo.gl/abc123")).toBe("google_business_profile");
    expect(classifySource("https://business.google.com/dashboard")).toBe("google_business_profile");
  });

  it("reads the place name from a Maps URL", () => {
    expect(
      placeNameFromGbpUrl("https://www.google.com/maps/place/Nation+Security/@25.79,-80.35"),
    ).toBe("Nation Security");
  });

  it("labels source kinds", () => {
    expect(sourceLabel("website")).toBe("Website");
    expect(sourceLabel("google_business_profile")).toBe("Google Business Profile");
  });
});
