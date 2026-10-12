import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("API Authentification", () => {
  it("1 - authentifie correctement un voyageur", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "ravel@amor.example", motDePasse: "Amor-2026!" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(typeof res.body.token).toBe("string");
  });

  it("2 - refuse un mauvais mot de passe", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({
        email: "ravel@amor.example",
        motDePasse: "mauvais-mot-de-passe",
      });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ erreur: "Identifiants invalides" });
  });
});
