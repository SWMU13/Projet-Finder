import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import express from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => console.log(`API sur http://localhost:${PORT}`));

const hotels = JSON.parse(
  readFileSync(
    path.join(import.meta.dirname, "..", "finder-data", "hotels.json"),
    "utf8",
  ),
);

const chambres = JSON.parse(
  readFileSync(
    path.join(import.meta.dirname, "..", "finder-data", "chambres.json"),
    "utf8",
  ),
);

const reservations = JSON.parse(
  readFileSync(
    path.join(import.meta.dirname, "..", "finder-data", "reservations.json"),
    "utf8",
  ),
);

app.get("/hotels", (req, res) => res.json(hotels));

app.get("/hotels/:id", (req, res) => {
  const hotel = hotels.find((h) => h.id === parseInt(req.params.id));
  if (!hotel) return res.status(404).json({ error: "Hotel not found" });
  res.json(hotel);
});

//app.get("/chambres", (req, res) => res.json(chambres));

app.get("/chambres/:id", (req, res) => {
  const chambre = chambres.find((c) => c.id === parseInt(req.params.id));
  if (!chambre) return res.status(404).json({ error: "Chambre not found" });
  res.json(chambre);
});

app.get("/hotels/:id/chambres", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }
  const hotel = await prisma.hotel.findUnique({
    where: { id },
  });
  if (!hotel) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }
  const chambres = await prisma.chambre.findMany({
    where: {
      hotelId: id,
    },
  });
  res.json(chambres);
});

/*app.get("/chambres", (req, res) => {
  const prixMax = Number(req.query.prix_max);
  const chambre = chambres.filter((c) => c.prix_nuit <= prixMax);
  if (chambre.length === 0) {
    return res.status(404).json({
      error: "Aucune chambre trouvée",
    });
  }
  res.json(chambre);
});
*/
app.get("/chambres", async (req, res) => {
  const { capacite, categorie, hotel, prix_nuit } = req.query;
  let filter = {};
  if (capacite) {
    filter.capacite = Number(capacite);
  }
  if (categorie) {
    filter.categorie = categorie;
  }
  if (hotel) {
    filter.hotelId = Number(hotel);
  }
  if (prix_nuit) {
    filter.prixNuit = Number(prix_nuit);
  }
  const chambres = await prisma.chambre.findMany({ where: filter });
  res.json(chambres);
});
