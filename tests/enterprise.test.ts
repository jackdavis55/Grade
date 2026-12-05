import { describe, expect, it } from "vitest";
import { enterpriseContactHref } from "../lib/content/enterprise";

describe("enterprise contact", () => {
  it("builds a mailto link with a generic subject for a configured address", () => {
    expect(enterpriseContactHref(" enterprise+grade@example.test ")).toBe(
      "mailto:enterprise%2Bgrade@example.test?subject=GRADE%20enterprise%20enquiry",
    );
  });

  it.each([undefined, "", "pending", "team@example.test?body=event", "team@example.test\nother@example.test"])(
    "treats %s as unconfigured",
    value => expect(enterpriseContactHref(value)).toBeUndefined(),
  );
});
