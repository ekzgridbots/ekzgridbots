import { afterEach, describe, expect, it } from "vitest";
import { verifyRetellSignature } from "./webhook";

describe("verifyRetellSignature", () => {
  afterEach(() => {
    delete process.env.RETELL_WEBHOOK_SECRET;
  });

  it("allows traffic when no secret is configured", () => {
    expect(verifyRetellSignature("{}", null)).toBe(true);
  });

  it("rejects a bad signature when a secret is set", () => {
    process.env.RETELL_WEBHOOK_SECRET = "test-secret";
    expect(verifyRetellSignature("{}", "nope")).toBe(false);
  });
});
