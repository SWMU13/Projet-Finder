import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("API Chambres", () => {
  let tokenVoyageur;
  let tokenHotelier;
  let chambreId;
  let reservationId;

  beforeAll(async () => {
    const resHotelier = await request(app).post("/auth/login").send({
      email: "ravel@amor.example",
      motDePasse: "Amor-2026!",
    });
    expect(resHotelier.status).toBe(200);
    expect(resHotelier.body.token).toBeDefined();
    tokenHotelier = resHotelier.body.token;
  });

  it("1 - récupère la liste des chambres", async () => {
    const res = await request(app).get("/chambres");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);

    chambreId = res.body[0].id;

    expect(res.body[0]).toHaveProperty("id");
    expect(res.body[0]).toHaveProperty("numero");
    expect(res.body[0]).toHaveProperty("categorie");
    expect(res.body[0]).toHaveProperty("capacite");
    expect(res.body[0]).toHaveProperty("prixNuit");
  });

  it("2 - recherche les chambres par prix et disponibilité", async () => {
    const prix = await request(app).get("/chambres").query({
      prix_max: 100,
    });

    expect(prix.status).toBe(200);
    expect(Array.isArray(prix.body)).toBe(true);

    for (const chambre of prix.body) {
      expect(Number(chambre.prixNuit)).toBeLessThanOrEqual(100);
    }

    const premierePeriode = await request(app).get("/chambres").query({
      date_debut: "2026-10-10",
      date_fin: "2026-10-12",
    });

    expect(premierePeriode.status).toBe(200);
    expect(premierePeriode.body).toHaveLength(31);
    expect(premierePeriode.body.some((chambre) => chambre.id === 4)).toBe(
      false,
    );

    const secondePeriode = await request(app).get("/chambres").query({
      date_debut: "2026-10-11",
      date_fin: "2026-10-13",
    });

    expect(secondePeriode.status).toBe(200);
    expect(secondePeriode.body).toHaveLength(32);
    expect(secondePeriode.body.some((chambre) => chambre.id === 4)).toBe(true);
  });

  it("3 - refuse la création d'une chambre sans authentification", async () => {
    const res = await request(app).post("/chambres").send({
      numero: "TEST-999",
      categorie: "double",
      capacite: 2,
      prixNuit: 90,
      description: "Chambre de test",
      disponible: true,
    });

    expect(res.status).toBe(401);
  });

  it("4 - crée puis modifie une chambre", async () => {
    expect(tokenHotelier).toBeDefined();

    const creation = await request(app)
      .post("/chambres")
      .set("Authorization", `Bearer ${tokenHotelier}`)
      .send({
        numero: "TEST-999",
        categorie: "double",
        capacite: 2,
        prixNuit: 90,
        description: "Chambre créée par le test",
        disponible: true,
      });

    expect(creation.status).toBe(201);
    expect(creation.body).toHaveProperty("id");
    expect(creation.body.numero).toBe("TEST-999");

    chambreId = creation.body.id;

    const modification = await request(app)
      .patch(`/chambres/${chambreId}`)
      .set("Authorization", `Bearer ${tokenHotelier}`)
      .send({
        prixNuit: 110,
        description: "Chambre modifiée par le test",
      });

    expect(modification.status).toBe(200);
    expect(modification.body.id).toBe(chambreId);
    expect(modification.body.prixNuit).toBe(110);
    expect(modification.body.description).toBe("Chambre modifiée par le test");
  });

  it("5 - supprime la chambre créée précédemment", async () => {
    expect(tokenHotelier).toBeDefined();
    expect(chambreId).toBeDefined();

    const res = await request(app)
      .delete(`/chambres/${chambreId}`)
      .set("Authorization", `Bearer ${tokenHotelier}`);

    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });
});
