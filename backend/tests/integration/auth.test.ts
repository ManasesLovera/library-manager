import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, LIBRARIAN_CREDENTIALS, registerReader } from "../helpers";

describe("Auth", () => {
  it("registers a new reader account", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "New Reader", email: `new-${Date.now()}@test.local`, password: "Passw0rd!" });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf("string");
    expect(res.body.user.role).toBe("READER");
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("rejects registration with a duplicate email", async () => {
    const email = `dupe-${Date.now()}@test.local`;
    await request(app).post("/api/v1/auth/register").send({ name: "A", email, password: "Passw0rd!" });
    const res = await request(app).post("/api/v1/auth/register").send({ name: "B", email, password: "Passw0rd!" });

    expect(res.status).toBe(409);
  });

  it("rejects registration with an invalid payload", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "", email: "not-an-email", password: "short" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("logs in a seeded librarian", async () => {
    const res = await request(app).post("/api/v1/auth/login").send(LIBRARIAN_CREDENTIALS);
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("LIBRARIAN");
  });

  it("rejects login with wrong password", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: LIBRARIAN_CREDENTIALS.email, password: "wrong-password" });
    expect(res.status).toBe(401);
  });

  it("returns the current user for a valid token", async () => {
    const { token, user } = await registerReader();
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(user.email);
  });

  it("rejects requests with no token", async () => {
    const res = await request(app).get("/api/v1/auth/me");
    expect(res.status).toBe(401);
  });
});
