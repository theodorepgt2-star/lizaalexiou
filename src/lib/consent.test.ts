import { beforeEach, describe, expect, it, vi } from "vitest";

describe("privacy choices", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    Object.defineProperty(navigator, "globalPrivacyControl", { value: false, configurable: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, text: async () => `h=${location.hostname}\nloc=GR` }));
  });

  it("holds optional analytics back in Greece until explicitly accepted", async () => {
    const consent = await import("./consent");
    expect(await consent.needsAnswer(["analytics"])).toBe(true);
    expect(await consent.canTrack("analytics")).toBe(false);
    consent.saveChoices({ analytics: "granted" });
    expect(await consent.canTrack("analytics")).toBe(true);
    expect(consent.readChoice("advertising")).toBeNull();
  });

  it("withdrawal disables optional analytics and survives module reload", async () => {
    const consent = await import("./consent");
    consent.saveChoices({ analytics: "granted" });
    consent.saveChoices({ analytics: "denied" });
    vi.resetModules();
    const reloaded = await import("./consent");
    expect(reloaded.readChoice("analytics")).toBe("denied");
    expect(await reloaded.canTrack("analytics")).toBe(false);
  });

  it("browser privacy control overrides saved acceptance", async () => {
    const consent = await import("./consent");
    consent.saveChoices({ analytics: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true, configurable: true });
    expect(await consent.canTrack("analytics")).toBe(false);
    expect(await consent.needsAnswer(["analytics"])).toBe(false);
  });

  it("unknown locations do not grant optional analytics", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unavailable")));
    const consent = await import("./consent");
    expect(await consent.canTrack("analytics")).toBe(false);
  });
});