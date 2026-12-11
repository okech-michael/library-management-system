const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const dueTimestamp = dueDate.getTime();
  const returnTimestamp = returnDate.getTime();
  if (!Number.isFinite(dueTimestamp) || !Number.isFinite(returnTimestamp)) {
    throw new RangeError("Due date and return date must be valid dates.");
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError("Rate per day must be a non-negative number.");
  }

  const lateMilliseconds = returnTimestamp - dueTimestamp;
  if (lateMilliseconds <= 0) {
    return 0;
  }

  const lateDays = Math.ceil(lateMilliseconds / MILLISECONDS_PER_DAY);
  return Math.round((lateDays * ratePerDay + Number.EPSILON) * 100) / 100;
}
