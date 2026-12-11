import { ConflictException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { BookingsService } from "./bookings.service";

describe("BookingsService", () => {
  it("rejects overlapping active bookings before creating a booking", async () => {
    const spaceId = "59b833a5-05a5-4e5e-9138-558ea49d5d78";
    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);
    const transaction = {
      space: {
        findFirst: jest.fn().mockResolvedValue({ id: spaceId }),
      },
      booking: {
        findFirst: jest.fn().mockResolvedValue({ id: "existing-booking" }),
        create: jest.fn(),
      },
    };
    const prisma = {
      $transaction: jest.fn((callback) => callback(transaction)),
    } as unknown as PrismaService;
    const service = new BookingsService(prisma);

    await expect(
      service.create("patron-id", {
        spaceId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(transaction.booking.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          spaceId,
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        }),
      }),
    );
    expect(transaction.booking.create).not.toHaveBeenCalled();
  });
});
