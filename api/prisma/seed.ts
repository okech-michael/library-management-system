import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const genres = [
  { name: "Fiction", slug: "fiction" },
  { name: "Fantasy", slug: "fantasy" },
  { name: "Science Fiction", slug: "science-fiction" },
  { name: "History", slug: "history" },
];

const spaces = [
  {
    name: "Quiet reading room",
    description: "A peaceful spot for focused reading.",
    capacity: 1,
  },
  {
    name: "Study room",
    description: "A private room for individual study.",
    capacity: 2,
  },
  {
    name: "Group study room",
    description: "A shared table for collaborative work.",
    capacity: 6,
  },
];

const books = [
  { title: "Pride and Prejudice", author: "Jane Austen", isbn: "9780141439518", publishedYear: 1813, genre: "fiction" },
  { title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "9780061120084", publishedYear: 1960, genre: "fiction" },
  { title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "9780743273565", publishedYear: 1925, genre: "fiction" },
  { title: "1984", author: "George Orwell", isbn: "9780451524935", publishedYear: 1949, genre: "fiction" },
  { title: "The Hobbit", author: "J. R. R. Tolkien", isbn: "9780547928227", publishedYear: 1937, genre: "fantasy" },
  { title: "A Wizard of Earthsea", author: "Ursula K. Le Guin", isbn: "9780547773742", publishedYear: 1968, genre: "fantasy" },
  { title: "The Name of the Wind", author: "Patrick Rothfuss", isbn: "9780756404741", publishedYear: 2007, genre: "fantasy" },
  { title: "The Fellowship of the Ring", author: "J. R. R. Tolkien", isbn: "9780544003415", publishedYear: 1954, genre: "fantasy" },
  { title: "Dune", author: "Frank Herbert", isbn: "9780441172719", publishedYear: 1965, genre: "science-fiction" },
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", isbn: "9780441478125", publishedYear: 1969, genre: "science-fiction" },
  { title: "Fahrenheit 451", author: "Ray Bradbury", isbn: "9781451673319", publishedYear: 1953, genre: "science-fiction" },
  { title: "The Martian", author: "Andy Weir", isbn: "9780553418026", publishedYear: 2011, genre: "science-fiction" },
  { title: "A People's History of the United States", author: "Howard Zinn", isbn: "9780062397348", publishedYear: 1980, genre: "history" },
  { title: "The Diary of a Young Girl", author: "Anne Frank", isbn: "9780553296983", publishedYear: 1947, genre: "history" },
  { title: "The Silk Roads", author: "Peter Frankopan", isbn: "9781101912379", publishedYear: 2015, genre: "history" },
  { title: "The Guns of August", author: "Barbara W. Tuchman", isbn: "9780345476098", publishedYear: 1962, genre: "history" },
];

async function main(): Promise<void> {
  const genreIds = new Map<string, string>();

  for (const genre of genres) {
    const savedGenre = await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: genre,
    });
    genreIds.set(genre.slug, savedGenre.id);
  }

  for (const book of books) {
    const genreId = genreIds.get(book.genre);
    if (!genreId) {
      throw new Error(`Missing seeded genre: ${book.genre}`);
    }

    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        publishedYear: book.publishedYear,
        genreId,
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publishedYear: book.publishedYear,
        genreId,
      },
    });
  }

  for (const space of spaces) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: {
        description: space.description,
        capacity: space.capacity,
        isActive: true,
      },
      create: space,
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the catalog:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
