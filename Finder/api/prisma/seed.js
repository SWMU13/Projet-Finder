import { readFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DATA_DIR = path.join(import.meta.dirname, "..", "finder-data");

const lire = (fichier) =>
  JSON.parse(readFileSync(path.join(DATA_DIR, fichier), "utf8"));

async function main() {
  const chambre = lire("chambres.json");
  const compte = lire("comptes.json");
  const reservation = lire("reservations.json");
  const hotel = lire("hotels.json");

  await prisma.reservation.deleteMany();
  await prisma.chambre.deleteMany();
  await prisma.compte.deleteMany();
  await prisma.hotel.deleteMany();

  await prisma.hotel.createMany({
    data: hotel.map((h) => ({
      id: h.id,
      nom: h.nom,
      adresse: h.adresse,
      etoiles: h.etoiles,
      email: h.email,
      telephone: h.telephone,
      description: h.description,
      codePostal: h.code_postal,
      ville: h.ville,
      gerant: h.gerant,
    })),
  });

  await prisma.chambre.createMany({
    data: chambre.map((c) => ({
      id: c.id,
      hotelId: c.hotel_id,
      numero: c.numero,
      categorie: c.categorie,
      prixNuit: c.prix_nuit,
      description: c.description,
      disponible: c.disponible,
      capacite: c.capacite,
    })),
  });

  const comptesHaches = await Promise.all(
    compte.map(async (c) => ({
      id: c.id,
      email: c.email,
      motDePasseClaire: await bcrypt.hash(c.mot_de_passe_clair, 10),
      nom: c.nom,
      prenom: c.prenom,
      role: c.role,
      hotelId: c.hotel_id ?? null,
    })),
  );

  await prisma.compte.createMany({
    data: comptesHaches,
  });

  await prisma.reservation.createMany({
    data: reservation.map((r) => ({
      id: r.id,
      chambreId: r.chambre_id,
      compteId: r.voyageur_id,
      dateArrivee: new Date(r.date_arrivee),
      dateDepart: new Date(r.date_depart),
      nbPersonnes: r.nb_personnes,
      statut: r.statut,
      demandeSpeciale: r.demande_speciale,
    })),
  });

  console.log(`${chambre.length} chambres, ${compte.length} comptes,
${reservation.length} réservations,${hotel.length} hotels`);
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })

  .finally(() => prisma.$disconnect());
