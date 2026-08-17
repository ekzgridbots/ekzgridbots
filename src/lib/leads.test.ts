import { describe, expect, it } from "vitest";
import { leadCompleteness, mapRetellPayload, parseUrgency } from "./leads";

describe("leads", () => {
  it("maps Retell analysis plus caller ID", () => {
    const fields = mapRetellPayload({
      event: "call_analyzed",
      call: {
        call_id: "c1",
        from_number: "+17865550144",
        transcript: "Hi my name is Maria Lopez, I need mobile patrol today. maria@hoa.com",
        call_analysis: {
          custom_analysis_data: {
            name: "Maria Lopez",
            service: "Mobile patrol",
            urgency: "same day",
            reason: "HOA overnight coverage",
            summary: "HOA wants mobile patrol starting tonight.",
          },
        },
      },
    });

    expect(fields.name).toBe("Maria Lopez");
    expect(fields.phone).toBe("+17865550144");
    expect(fields.email).toBe("maria@hoa.com");
    expect(fields.service).toBe("Mobile patrol");
    expect(fields.urgency).toBe("same_day");
    expect(fields.reason).toBe("HOA overnight coverage");
    expect(leadCompleteness(fields)).toBe(1);
  });

  it("parses urgency aliases", () => {
    expect(parseUrgency("emergency")).toBe("emergency");
    expect(parseUrgency("SAME-DAY")).toBe("same_day");
    expect(parseUrgency("nope")).toBeNull();
  });
});
