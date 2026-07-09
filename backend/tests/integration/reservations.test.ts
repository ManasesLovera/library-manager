import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, createBookWithCopies, loginAsLibrarian, registerReader } from "../helpers";

describe("Reservations", () => {
  it("lets a reader create a reservation on a book", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 1);
    const { token: readerToken } = await registerReader();

    const res = await request(app)
      .post("/api/v1/reservations")
      .set("Authorization", `Bearer ${readerToken}`)
      .send({ bookId: book.id });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("PENDING");
  });

  it("forbids a librarian from creating a reservation", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 1);

    const res = await request(app)
      .post("/api/v1/reservations")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ bookId: book.id });

    expect(res.status).toBe(403);
  });

  it("rejects a duplicate pending reservation for the same book", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 1);
    const { token: readerToken } = await registerReader();

    await request(app)
      .post("/api/v1/reservations")
      .set("Authorization", `Bearer ${readerToken}`)
      .send({ bookId: book.id });

    const res = await request(app)
      .post("/api/v1/reservations")
      .set("Authorization", `Bearer ${readerToken}`)
      .send({ bookId: book.id });

    expect(res.status).toBe(409);
  });

  it("lets a reader cancel their own reservation", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 1);
    const { token: readerToken } = await registerReader();

    const createRes = await request(app)
      .post("/api/v1/reservations")
      .set("Authorization", `Bearer ${readerToken}`)
      .send({ bookId: book.id });

    const cancelRes = await request(app)
      .delete(`/api/v1/reservations/${createRes.body.id}`)
      .set("Authorization", `Bearer ${readerToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");
  });

  it("forbids cancelling another reader's reservation", async () => {
    const librarianToken = await loginAsLibrarian();
    const { book } = await createBookWithCopies(librarianToken, 1);
    const { token: readerAToken } = await registerReader();
    const { token: readerBToken } = await registerReader();

    const createRes = await request(app)
      .post("/api/v1/reservations")
      .set("Authorization", `Bearer ${readerAToken}`)
      .send({ bookId: book.id });

    const cancelRes = await request(app)
      .delete(`/api/v1/reservations/${createRes.body.id}`)
      .set("Authorization", `Bearer ${readerBToken}`);

    expect(cancelRes.status).toBe(403);
  });
});
