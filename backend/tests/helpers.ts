import "./testEnv";
import request from "supertest";
import { createApp } from "../src/app";

export const app = createApp();

export const LIBRARIAN_CREDENTIALS = { email: "librarian@test.local", password: "Passw0rd!" };

export async function loginAsLibrarian() {
  const res = await request(app).post("/api/v1/auth/login").send(LIBRARIAN_CREDENTIALS);
  return res.body.token as string;
}

let readerCounter = 0;

export async function registerReader() {
  readerCounter += 1;
  const email = `reader-${Date.now()}-${readerCounter}@test.local`;
  const res = await request(app)
    .post("/api/v1/auth/register")
    .send({ name: `Reader ${readerCounter}`, email, password: "Passw0rd!" });
  return { token: res.body.token as string, user: res.body.user };
}

let isbnCounter = 0;

export async function createBookWithCopies(librarianToken: string, copyCount = 1) {
  isbnCounter += 1;
  const bookRes = await request(app)
    .post("/api/v1/books")
    .set("Authorization", `Bearer ${librarianToken}`)
    .send({
      title: `Test Book ${isbnCounter}`,
      author: "Test Author",
      isbn: `TEST-ISBN-${Date.now()}-${isbnCounter}`,
    });

  const book = bookRes.body;
  const copies = [];
  for (let i = 0; i < copyCount; i += 1) {
    const copyRes = await request(app)
      .post(`/api/v1/books/${book.id}/copies`)
      .set("Authorization", `Bearer ${librarianToken}`)
      .send();
    copies.push(copyRes.body);
  }

  return { book, copies };
}
