import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../helpers";

describe("GET /api/v1/health", () => {
  it("returns ok status", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
