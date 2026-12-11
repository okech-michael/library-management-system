import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BorrowStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestStatusDto } from "./dto/update-borrow-request-status.dto";
import { calculateFine } from "./fine-calculator";

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 0.5;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const foundBooks = await this.prisma.book.findMany({
      where: { id: { in: dto.bookIds } },
      select: { id: true },
    });
    if (foundBooks.length !== dto.bookIds.length) {
      throw new NotFoundException("One or more requested books could not be found");
    }

    const dueDate = new Date();
    dueDate.setUTCDate(dueDate.getUTCDate() + LOAN_PERIOD_DAYS);

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        dueDate,
        items: {
          create: dto.bookIds.map((bookId) => ({ bookId })),
        },
      },
      include: {
        items: { include: { book: { include: { genre: true } } } },
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestedAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { book: { include: { genre: true } } } },
      },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestStatusDto) {
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({
        where: { id },
      });
      if (!request) {
        throw new NotFoundException("Borrow request not found");
      }

      const returning = dto.status === BorrowStatus.RETURNED;
      const returnDate = returning ? request.returnDate ?? new Date() : null;
      const fineAmount = returnDate
        ? calculateFine(request.dueDate, returnDate, FINE_RATE_PER_DAY)
        : 0;

      if (returning && request.status !== BorrowStatus.CHECKED_OUT &&
          request.status !== BorrowStatus.RETURNED) {
        throw new BadRequestException(
          "Only checked-out requests can be marked as returned",
        );
      }

      return transaction.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          returnDate,
          fineAmount: new Prisma.Decimal(fineAmount),
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          items: { include: { book: { include: { genre: true } } } },
        },
      });
    });
  }
}
