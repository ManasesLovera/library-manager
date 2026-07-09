import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, createBookWithCopies, loginAsLibrarian, registerReader } from "../helpers";

describe("Books", () => {
  it("lets any authenticated user list and view books", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 2);
    const { token: readerToken } = await registerReader();

    const listRes = await request(app).get("/api/v1/books").set("Authorization", `Bearer ${readerToken}`);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.items)).toBe(true);

    const getRes = await request(app)
      .get(`/api/v1/books/${book.id}`)
      .set("Authorization", `Bearer ${readerToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.totalCopies).toBe(2);
    expect(getRes.body.availableCopies).toBe(2);
  });

  it("forbids a reader from creating a book", async () => {
    const { token } = await registerReader();
    const res = await request(app)
      .post("/api/v1/books")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "x", author: "y", isbn: `forbidden-${Date.now()}` });

    expect(res.status).toBe(403);
  });

  it("prevents deleting a book that still has copies", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 1);

    const res = await request(app)
      .delete(`/api/v1/books/${book.id}`)
      .set("Authorization", `Bearer ${librarianToken}`);

    expect(res.status).toBe(409);
  });

  it("rejects creating a book with a duplicate isbn", async () => {
    const librarianToken = await loginAsLibrarian();
    const isbn = `dupe-isbn-${Date.now()}`;

    const first = await request(app)
      .post("/api/v1/books")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ title: "A", author: "B", isbn });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/v1/books")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ title: "C", author: "D", isbn });
    expect(second.status).toBe(409);
  });
});
