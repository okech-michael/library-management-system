import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  listSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, description: true, capacity: true },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: { startTime: "asc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: true,
      },
    });
  }

  async create(userId: string, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    if (startTime <= new Date()) {
      throw new BadRequestException("Booking start time must be in the future");
    }
    if (endTime <= startTime) {
      throw new BadRequestException("Booking end time must be after its start time");
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const space = await transaction.space.findFirst({
            where: { id: dto.spaceId, isActive: true },
            select: { id: true },
          });
          if (!space) {
            throw new NotFoundException("Space not found or inactive");
          }

          const conflict = await transaction.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              status: {
                in: [BookingStatus.REQUESTED, BookingStatus.CONFIRMED],
              },
              startTime: { lt: endTime },
              endTime: { gt: startTime },
            },
            select: { id: true },
          });
          if (conflict) {
            throw new ConflictException(
              "That space is already booked for the selected time",
            );
          }

          return transaction.booking.create({
            data: {
              userId,
              spaceId: dto.spaceId,
              startTime,
              endTime,
            },
            include: { space: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        throw new ConflictException(
          "The space availability changed; please retry your booking",
        );
      }
      throw error;
    }
  }
}
