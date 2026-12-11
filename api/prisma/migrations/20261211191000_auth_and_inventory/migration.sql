-- Add password storage for registered users. Existing users must reset their password.
ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '';
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP DEFAULT;

ALTER TABLE "Book" ALTER COLUMN "publishedYear" DROP NOT NULL;
ALTER TABLE "Book" ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 1;
