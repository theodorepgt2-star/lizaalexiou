import { describe, expect, it } from "vitest";
import { athensToUtc, availableStarts, startTimesForDate } from "./availability";

// Tue 2027-03-16, Sat 2027-03-20
const TUE = "2027-03-16";
const NOW = Date.UTC(2027, 2, 1);
const busy16 = [{ start: athensToUtc(TUE, "16:00"), end: athensToUtc(TUE, "18:00") }];

describe("availability", () => {
  it("weekday starts 15:00–19:00 inclusive", () => {
    const s = startTimesForDate(TUE);
    expect(s[0]).toBe("15:00");
    expect(s.at(-1)).toBe("19:00");
  });
  it("weekend starts at 10:00", () => {
    expect(startTimesForDate("2027-03-20")[0]).toBe("10:00");
  });
  it("Athens time converts to UTC (+2 in winter)", () => {
    expect(athensToUtc(TUE, "15:00")).toBe(Date.UTC(2027, 2, 16, 13, 0));
  });
  it("2h booking at 16:00 blocks 16:00–17:30, next start 18:00", () => {
    const s = availableStarts(TUE, 60, busy16, NOW);
    expect(s).toEqual(["15:00", "18:00", "18:30", "19:00"]);
  });
  it("2h service cannot start 15:00/15:30 into a 16:00 booking", () => {
    expect(availableStarts(TUE, 120, busy16, NOW)).toEqual(["18:00", "18:30", "19:00"]);
  });
  it("Χτιστά may start at 19:00 and run past closing", () => {
    expect(availableStarts(TUE, 180, [], NOW)).toContain("19:00");
  });
  it("no bookings within 2 hours from now", () => {
    const now = athensToUtc(TUE, "15:10");
    expect(availableStarts(TUE, 60, [], now)[0]).toBe("17:30");
  });
});
