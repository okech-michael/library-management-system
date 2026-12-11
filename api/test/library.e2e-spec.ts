import { ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { BorrowStatus, Role } from "@prisma/client";
import { JwtService } from "@nestjs/jwt";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const patronId = "20934344-c01c-49a6-9743-58ac4538fdda";
const librarianId = "e8c1be26-537f-46a1-88d8-c5e19758c07d";
const bookId = "6fa6c3e6-fdfb-4e18-a3a6-8a3c6b3b1111";
const spaceId = "59b833a5-05a5-4e5e-9138-558ea49d5d78";

describe("Library transactional routes (e2e)", () => {
  let app: INestApplication;
  let jwtService: JwtService;
  const users = new Map([
    [patronId, { id: patronId, email: "patron@example.test", role: Role.PATRON }],
    [
      librarianId,
      { id: librarianId, email: "librarian@example.test", role: Role.LIBRARIAN },
    ],
  ]);
  const prismaMock = {
    user: {
      findUnique: jest.fn(
        (args: { where: { id: string } }) =>
          Promise.resolve(users.get(args.where.id) ?? null),
      ),
    },
    book: {
      findMany: jest.fn().mockResolvedValue([{ id: bookId }]),
    },
    borrowRequest: {
      create: jest.fn().mockResolvedValue({
        id: "borrow-request-id",
        status: BorrowStatus.REQUESTED,
        dueDate: new Date("2027-01-15T12:00:00.000Z"),
        items: [],
      }),
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    space: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn().mockResolvedValue({ id: spaceId }),
    },
    booking: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn().mockResolvedValue({ id: "conflicting-booking" }),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    prismaMock.$transaction.mockImplementation(
      (callback: (transaction: unknown) => Promise<unknown>) =>
      callback(prismaMock),
    );
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.enableCors();
    await app.init();
    jwtService = moduleRef.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    prismaMock.borrowRequest.create.mockClear();
    prismaMock.borrowRequest.findMany.mockClear();
    prismaMock.booking.findFirst.mockResolvedValue({ id: "conflicting-booking" });
    prismaMock.booking.create.mockClear();
  });

  async function tokenFor(userId: string): Promise<string> {
    return jwtService.signAsync({ sub: userId });
  }

  it("creates a borrow request for the authenticated patron's book IDs", async () => {
    const token = await tokenFor(patronId);

    await request(app.getHttpServer())
      .post("/borrow-requests")
      .set("Authorization", `Bearer ${token}`)
      .send({ bookIds: [bookId] })
      .expect(201)
      .expect(({ body }) => {
        expect(body.id).toBe("borrow-request-id");
        expect(body.status).toBe(BorrowStatus.REQUESTED);
      });

    expect(prismaMock.borrowRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: patronId,
          items: { create: [{ bookId }] },
        }),
      }),
    );
  });

  it("restricts the borrow-request admin listing to librarians", async () => {
    const patronToken = await tokenFor(patronId);
    const librarianToken = await tokenFor(librarianId);

    await request(app.getHttpServer())
      .get("/borrow-requests")
      .set("Authorization", `Bearer ${patronToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get("/borrow-requests")
      .set("Authorization", `Bearer ${librarianToken}`)
      .expect(200);
  });

  it("rejects an overlapping booking through the HTTP endpoint", async () => {
    const token = await tokenFor(patronId);
    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    await request(app.getHttpServer())
      .post("/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        spaceId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      })
      .expect(409);

    expect(prismaMock.booking.findFirst).toHaveBeenCalled();
    expect(prismaMock.booking.create).not.toHaveBeenCalled();
  });
});
