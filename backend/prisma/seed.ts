import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

type Role = "READER" | "LIBRARIAN";

const prisma = new PrismaClient();

const TARGET_BOOK_COUNT = 200;
const SALT_ROUNDS = 10;
const SEED_PASSWORD = "Passw0rd!";

// Open Library has no single endpoint returning 200 arbitrary books, so we
// pull from several subjects and dedupe by work key until we hit the target.
const SUBJECTS = [
  "fiction",
  "fantasy",
  "science_fiction",
  "mystery",
  "romance",
  "history",
  "biography",
  "poetry",
  "philosophy",
  "science",
];

interface OpenLibraryAuthor {
  key: string;
  name: string;
}

interface OpenLibraryWork {
  key: string;
  title: string;
  authors?: OpenLibraryAuthor[];
  first_publish_year?: number;
  cover_edition_key?: string;
}

interface OpenLibrarySubjectResponse {
  works: OpenLibraryWork[];
}

async function fetchSubjectWorks(subject: string, limit: number): Promise<OpenLibraryWork[]> {
  const url = `https://openlibrary.org/subjects/${subject}.json?limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Open Library request failed for subject "${subject}": ${res.status}`);
  }
  const data = (await res.json()) as OpenLibrarySubjectResponse;
  return data.works ?? [];
}

async function collectBooks(target: number) {
  const seen = new Map<string, OpenLibraryWork>();

  for (const subject of SUBJECTS) {
    if (seen.size >= target) break;
    const works = await fetchSubjectWorks(subject, 60);
    for (const work of works) {
      if (!work.title || !work.authors?.length) continue;
      if (!seen.has(work.key)) seen.set(work.key, work);
      if (seen.size >= target) break;
    }
  }

  return Array.from(seen.values()).slice(0, target);
}

function randomCopyCount() {
  return Math.floor(Math.random() * (5 - 2 + 1)) + 2; // 2-5 inclusive
}

async function seedBooks() {
  console.log("Fetching books from Open Library...");
  const works = await collectBooks(TARGET_BOOK_COUNT);
  console.log(`Fetched ${works.length} unique works.`);

  let created = 0;
  let totalCopies = 0;

  for (const work of works) {
    // Open Library's subjects endpoint doesn't reliably return real ISBNs;
    // use the work/edition key as a stable unique identifier instead.
    const isbn = work.cover_edition_key ?? work.key.replace("/works/", "OL-WORK-");

    const existing = await prisma.book.findUnique({ where: { isbn } });
    if (existing) continue;

    const copyCount = randomCopyCount();

    await prisma.book.create({
      data: {
        title: work.title,
        author: work.authors!.map((a) => a.name).join(", "),
        isbn,
        publishedYear: work.first_publish_year ?? null,
        copies: {
          create: Array.from({ length: copyCount }, () => ({})),
        },
      },
    });

    created += 1;
    totalCopies += copyCount;
  }

  console.log(`Inserted ${created} books with ${totalCopies} total copies.`);
}

interface SeedUser {
  name: string;
  email: string;
  role: Role;
}

const SEED_USERS: SeedUser[] = [
  { name: "Librarian One", email: "librarian1@library.test", role: "LIBRARIAN" },
  { name: "Librarian Two", email: "librarian2@library.test", role: "LIBRARIAN" },
  { name: "Reader One", email: "reader1@library.test", role: "READER" },
  { name: "Reader Two", email: "reader2@library.test", role: "READER" },
  { name: "Reader Three", email: "reader3@library.test", role: "READER" },
  { name: "Reader Four", email: "reader4@library.test", role: "READER" },
  { name: "Reader Five", email: "reader5@library.test", role: "READER" },
];

async function seedUsers() {
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, SALT_ROUNDS);

  for (const user of SEED_USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        name: user.name,
        email: user.email,
        role: user.role,
        passwordHash,
      },
    });
  }

  console.log(`Seeded ${SEED_USERS.length} users (2 librarians, 5 readers).`);
  console.log(`All seeded users share the password: ${SEED_PASSWORD}`);
}

async function main() {
  await seedUsers();
  await seedBooks();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
