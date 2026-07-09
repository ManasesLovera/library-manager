import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, createBookWithCopies, loginAsLibrarian, registerReader } from "../helpers";

describe("Loans", () => {
  it("checks out an available copy and marks it LOANED", async () => {
    const librarianToken = await loginAsLibrarian();
    const { copies } = await createBookWithCopies(librarianToken, 1);
    const { user: reader } = await registerReader();

    const loanRes = await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[0].id, userId: reader.id });

    expect(loanRes.status).toBe(201);
    expect(loanRes.body.returnedAt).toBeNull();
  });

  it("rejects checking out a copy that is already loaned", async () => {
    const librarianToken = await loginAsLibrarian();
    const { copies } = await createBookWithCopies(librarianToken, 1);
    const { user: readerA } = await registerReader();
    const { user: readerB } = await registerReader();

    await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[0].id, userId: readerA.id });

    const secondLoan = await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[0].id, userId: readerB.id });

    expect(secondLoan.status).toBe(409);
  });

  it("returning a loan frees the copy for a new checkout", async () => {
    const librarianToken = await loginAsLibrarian();
    const { copies } = await createBookWithCopies(librarianToken, 1);
    const { user: readerA } = await registerReader();
    const { user: readerB } = await registerReader();

    const loanRes = await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[0].id, userId: readerA.id });

    const returnRes = await request(app)
      .patch(`/api/v1/loans/${loanRes.body.id}/return`)
      .set("Authorization", `Bearer ${librarianToken}`);
    expect(returnRes.status).toBe(200);
    expect(returnRes.body.returnedAt).not.toBeNull();

    const secondLoan = await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[0].id, userId: readerB.id });

    expect(secondLoan.status).toBe(201);
  });

  it("forbids a reader from creating a loan directly", async () => {
    const librarianToken = await loginAsLibrarian();
    const { copies } = await createBookWithCopies(librarianToken, 1);
    const { token: readerToken, user: reader } = await registerReader();

    const res = await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${readerToken}`)
      .send({ copyId: copies[0].id, userId: reader.id });

    expect(res.status).toBe(403);
  });

  it("scopes a reader's loan list to their own loans", async () => {
    const librarianToken = await loginAsLibrarian();
    const { copies } = await createBookWithCopies(librarianToken, 2);
    const { token: readerToken, user: reader } = await registerReader();
    const { user: otherReader } = await registerReader();

    await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[0].id, userId: reader.id });
    await request(app)
      .post("/api/v1/loans")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ copyId: copies[1].id, userId: otherReader.id });

    const res = await request(app).get("/api/v1/loans").set("Authorization", `Bearer ${readerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.items.every((loan: { userId: string }) => loan.userId === reader.id)).toBe(true);
  });
});
