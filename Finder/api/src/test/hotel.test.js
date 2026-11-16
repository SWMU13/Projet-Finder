import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("API Hôtels", () => {
  it("1 - récupère la liste des hôtels", async () => {
    const res = await request(app).get("/hotels");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty("id");
      expect(res.body[0]).toHaveProperty("nom");
      expect(res.body[0]).toHaveProperty("adresse");
    }
  });
});
