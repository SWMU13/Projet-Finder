import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("API Réservations", () => {
  let tokenVoyageur;
  let tokenHotelier;
  let chambreId;
  let reservationId;

  beforeAll(async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "a.morel@mail.example", motDePasse: "Voyage-2026!" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();

    tokenVoyageur = res.body.token;
  });

  it("1 - récupère les réservations du voyageur connecté", async () => {
    expect(tokenVoyageur).toBeDefined();

    const res = await request(app)
      .get("/reservations/mine")
      .set("Authorization", `Bearer ${tokenVoyageur}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("2 - crée une réservation", async () => {
    expect(tokenVoyageur).toBeDefined();

    const chambres = await request(app).get("/chambres");

    expect(chambres.status).toBe(200);
    expect(chambres.body.length).toBeGreaterThan(0);

    const chambre = chambres.body.find((c) => c.id !== chambreId);

    expect(chambre).toBeDefined();

    const res = await request(app)
      .post("/reservations")
      .set("Authorization", `Bearer ${tokenVoyageur}`)
      .send({
        chambreId: chambre.id,
        dateArrivee: "2030-06-10",
        dateDepart: "2030-06-12",
        nbPersonnes: 2,
        demandeSpeciale: "Chambre calme",
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.chambreId).toBe(chambre.id);
    expect(res.body.statut).toBe("en_attente");

    reservationId = res.body.id;
  });
});
