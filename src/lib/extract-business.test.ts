import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractBusiness } from "./extract-business";

const fixture = readFileSync(
  path.join(process.cwd(), "fixtures/nation-security.html"),
  "utf8",
);

describe("extractBusiness", () => {
  it("pulls Nation Security facts from the website fixture", () => {
    const profile = extractBusiness({
      url: "https://nationsecurity.com",
      html: fixture,
      title: "Security Guard Services in Florida | Nation Security",
    });

    expect(profile.name).toBe("Nation Security");
    expect(profile.sourceKind).toBe("website");
    expect(profile.coverage).toBe("24_7");
    expect(profile.phone).toMatch(/800/);
    expect(profile.email).toBe("info@nationsecurity.com");
    expect(profile.address).toMatch(/12750 NW 17th/);
    expect(profile.services.join(" ").toLowerCase()).toMatch(/security guard|mobile patrol/);
    expect(profile.hours[0]?.value).toMatch(/24\/7/);
    expect(profile.faqs.length).toBeGreaterThan(0);
    expect(profile.neverClaim.length).toBeGreaterThan(0);
  });

  it("ignores breadcrumb chrome and contact taglines", () => {
    const profile = extractBusiness({
      url: "https://nationsecurity.com/contact",
      html: `<html><head>
        <title>Contact Nation Security | Get a Free Quote</title>
        <meta property="og:site_name" content="Nation Security" />
      </head><body><h1>Breadcrumb</h1><a href="tel:800-260-5615">800-260-5615</a></body></html>`,
    });
    expect(profile.name).toBe("Nation Security");
  });

  it("uses the Maps place name when the page is a Google Business Profile", () => {
    const profile = extractBusiness({
      url: "https://www.google.com/maps/place/Nation+Security/@25.79,-80.35",
      html: "<html><title>Nation Security</title><body>Open 24 hours 800-260-5615</body></html>",
    });

    expect(profile.sourceKind).toBe("google_business_profile");
    expect(profile.name).toBe("Nation Security");
    expect(profile.phone).toMatch(/800-260-5615/);
  });
});
