import { describe, expect, it } from "vitest";
import { checkContact } from "./contact";

describe("checkContact", () => {
  it("treats an address with @ as email only", () => {
    const r = checkContact("  test@example.com ");
    expect(r.ok).toBe(true);
    expect(r.email).toBe("test@example.com");
    expect(r.phone).toBe("");
  });

  it("treats digits as phone only", () => {
    const r = checkContact("6941234567");
    expect(r.ok).toBe(true);
    expect(r.phone).toBe("6941234567");
    expect(r.email).toBe("");
  });

  it("accepts a spaced phone number", () => {
    const r = checkContact("210 1234567");
    expect(r.ok).toBe(true);
    expect(r.phone).toBe("210 1234567");
  });

  it("rejects an empty field", () => {
    const r = checkContact("   ");
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("empty");
  });

  it("rejects a broken email", () => {
    const r = checkContact("test@gmail");
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("email");
  });

  it("rejects a too-short number", () => {
    const r = checkContact("12345");
    expect(r.ok).toBe(false);
    expect(r.reason).toBe("phone");
  });
});
