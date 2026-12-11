import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  const dueDate = new Date("2026-01-15T12:00:00.000Z");

  it("charges nothing when a book is returned on time", () => {
    expect(calculateFine(dueDate, dueDate, 0.5)).toBe(0);
    expect(
      calculateFine(dueDate, new Date("2026-01-15T11:59:00.000Z"), 0.5),
    ).toBe(0);
  });

  it("charges a rounded daily fine for a late return", () => {
    expect(
      calculateFine(dueDate, new Date("2026-01-17T12:00:00.000Z"), 0.5),
    ).toBe(1);
  });
});
