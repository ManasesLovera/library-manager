import { execSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";

const TEST_DB_PATH = path.resolve(__dirname, "../prisma/test.db");
const TEST_DATABASE_URL = "file:./test.db";

function cleanupDbFiles() {
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    const file = `${TEST_DB_PATH}${suffix}`;
    if (existsSync(file)) rmSync(file);
  }
}

export async function setup() {
  cleanupDbFiles();

  execSync("npx prisma migrate deploy", {
    cwd: path.resolve(__dirname, ".."),
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "inherit",
  });

  // Seed a single librarian fixture directly (readers self-register via the API in tests).
  process.env.DATABASE_URL = TEST_DATABASE_URL;
  const { PrismaClient } = require("@prisma/client");
  const bcrypt = require("bcrypt");
  const prisma = new PrismaClient();

  await prisma.user.create({
    data: {
      name: "Test Librarian",
      email: "librarian@test.local",
      passwordHash: await bcrypt.hash("Passw0rd!", 10),
      role: "LIBRARIAN",
    },
  });

  await prisma.$disconnect();
}

export async function teardown() {
  cleanupDbFiles();
}
