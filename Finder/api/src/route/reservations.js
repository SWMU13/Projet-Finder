import { Router } from "express";
import prisma from "../prisma.js";
import { schemaReservation } from "../schemas.js";
import { authentifier, exigeRole } from "./auth.js";
import swaggerJsdoc from "swagger-jsdoc";
const spec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Finder API",
      version: "1.0.0",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/route/*.js"],
});

const router = Router();

const TRANSITIONS_AUTORISEES = {
  en_attente: ["confirmee", "refusee"],
  confirmee: [],
  refusee: [],
  annulee: [],
};

function transitionValide(actuel, voulu) {
  return (TRANSITIONS_AUTORISEES[actuel] || []).includes(voulu);
}
/**
 * @openapi
 * /reservations:
 *   get:
 *     summary: Récupérer la liste des réservations
 *     tags:
 *       - Reservations
 *     parameters:
 *       - in: query
 *         name: chambreId
 *         required: false
 *         description: Filtrer par identifiant de chambre
 *         schema:
 *           type: integer
 *         example: 1
 *       - in: query
 *         name: dateDebut
 *         required: false
 *         description: Filtrer par date de début
 *         schema:
 *           type: string
 *           format: date
 *         example: "2030-06-10"
 *       - in: query
 *         name: dateFin
 *         required: false
 *         description: Filtrer par date de fin
 *         schema:
 *           type: string
 *           format: date
 *         example: "2030-06-12"
 *     responses:
 *       200:
 *         description: Liste des réservations récupérée
 *       400:
 *         description: Identifiant de chambre invalide
 *       500:
 *         description: Erreur interne du serveur
 */
router.get("/", async (req, res) => {
  const { chambreId, dateDebut, dateFin } = req.query;
  const filter = {};

  if (chambreId !== undefined) {
    if (!Number.isInteger(Number(chambreId))) {
      return res.status(400).json({ erreur: "chambreId invalide" });
    }
    filter.chambreId = Number(chambreId);
  }

  if (dateDebut !== undefined) filter.dateDebut = new Date(dateDebut);
  if (dateFin !== undefined) filter.dateFin = new Date(dateFin);

  const reservations = await prisma.reservation.findMany({
    where: filter,
  });

  return res.json(reservations);
});
/**
 * @openapi
 * /reservations/mine:
 *   get:
 *     summary: Récupérer les réservations du voyageur connecté
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des réservations du voyageur
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès réservé aux voyageurs
 *       500:
 *         description: Erreur interne du serveur
 */
router.get("/mine", authentifier, exigeRole("voyageur"), async (req, res) => {
  const reservations = await prisma.reservation.findMany({
    where: { compteId: req.user.userId },
    include: { chambre: true },
  });

  return res.json(reservations);
});
/**
 * @openapi
 * /reservations/received:
 *   get:
 *     summary: Récupérer les réservations de l'hôtelier connecté
 *     description: Retourne les réservations des chambres appartenant à son hôtel.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des réservations reçues
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès réservé aux hôteliers
 *       500:
 *         description: Erreur interne du serveur
 */
router.get(
  "/received",
  authentifier,
  exigeRole("hotelier"),
  async (req, res) => {
    const reservations = await prisma.reservation.findMany({
      where: {
        chambre: { hotelId: req.user.hotelId },
      },
      include: { chambre: true },
    });

    return res.json(reservations);
  },
);
/**
 * @openapi
 * /reservations:
 *   post:
 *     summary: Créer une réservation
 *     description: Crée une réservation avec le statut initial en_attente.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - chambreId
 *               - dateArrivee
 *               - dateDepart
 *               - nbPersonnes
 *             properties:
 *               chambreId:
 *                 type: integer
 *                 example: 1
 *               dateArrivee:
 *                 type: string
 *                 format: date
 *                 example: "2030-06-10"
 *               dateDepart:
 *                 type: string
 *                 format: date
 *                 example: "2030-06-12"
 *               nbPersonnes:
 *                 type: integer
 *                 example: 2
 *               demandeSpeciale:
 *                 type: string
 *                 example: Chambre calme
 *     responses:
 *       201:
 *         description: Réservation créée avec succès
 *       400:
 *         description: Données invalides ou chambre ou compte introuvable
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès réservé aux voyageurs
 *       500:
 *         description: Erreur interne du serveur
 */
router.post("/", authentifier, exigeRole("voyageur"), async (req, res) => {
  const resultat = schemaReservation.safeParse(req.body);

  if (!resultat.success) {
    return res.status(400).json({
      erreur: "Corps mal formé",
      details: resultat.error.issues.map((issue) => issue.message),
    });
  }

  const { chambreId, dateArrivee, dateDepart, nbPersonnes, demandeSpeciale } =
    resultat.data;

  if (new Date(dateArrivee) >= new Date(dateDepart)) {
    return res.status(400).json({
      erreur: "La date d'arrivée doit être antérieure à la date de départ",
    });
  }
  try {
    const reservation = await prisma.reservation.create({
      data: {
        compteId: req.user.userId,
        chambreId,
        dateArrivee: new Date(dateArrivee),
        dateDepart: new Date(dateDepart),
        nbPersonnes,
        demandeSpeciale,
        statut: "en_attente",
      },
    });

    return res.status(201).json(reservation);
  } catch (error) {
    if (error.code === "P2003" || error.code === "P2025") {
      return res.status(400).json({
        erreur: "Chambre ou compte introuvable",
      });
    }
    throw error;
  }
});
/**
 * @openapi
 * /reservations/{id}:
 *   patch:
 *     summary: Modifier le statut d'une réservation
 *     description: >
 *       Réservé à l'hôtelier propriétaire de la chambre.
 *       Les transitions autorisées sont en_attente vers confirmee
 *       ou refusee.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de la réservation
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - statut
 *             properties:
 *               statut:
 *                 type: string
 *                 enum:
 *                   - confirmee
 *                   - refusee
 *                 example: confirmee
 *     responses:
 *       200:
 *         description: Statut de la réservation modifié
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès refusé ou hôtelier non propriétaire de la chambre
 *       404:
 *         description: Réservation introuvable
 *       409:
 *         description: Transition de statut interdite
 *       500:
 *         description: Erreur interne du serveur
 */
router.patch("/:id", authentifier, exigeRole("hotelier"), async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(404).json({ erreur: "Réservation introuvable" });
  }

  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: { chambre: true },
  });

  if (!reservation) {
    return res.status(404).json({ erreur: "Réservation introuvable" });
  }

  if (reservation.chambre.hotelId !== req.user.hotelId) {
    return res.status(403).json({ erreur: "Accès refusé" });
  }

  if (!transitionValide(reservation.statut, req.body.statut)) {
    return res.status(409).json({
      erreur: `Passage de ${reservation.statut} à ${req.body.statut} interdit`,
    });
  }

  const modifiee = await prisma.reservation.update({
    where: { id },
    data: { statut: req.body.statut },
  });

  return res.json(modifiee);
});
/**
 * @openapi
 * /reservations/{id}:
 *   delete:
 *     summary: Annuler une réservation
 *     description: >
 *       Annule la réservation appartenant au voyageur connecté
 *       en modifiant son statut à annulee.
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de la réservation
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Réservation annulée
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès refusé, la réservation appartient à un autre voyageur
 *       404:
 *         description: Réservation introuvable
 *       409:
 *         description: Annulation interdite pour le statut actuel
 *       500:
 *         description: Erreur interne du serveur
 */
router.delete("/:id", authentifier, exigeRole("voyageur"), async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(404).json({ erreur: "Réservation introuvable" });
  }

  const reservation = await prisma.reservation.findUnique({
    where: { id },
  });

  if (!reservation) {
    return res.status(404).json({ erreur: "Réservation introuvable" });
  }

  if (reservation.compteId !== req.user.userId) {
    return res.status(403).json({ erreur: "Accès refusé" });
  }

  if (!transitionValide(reservation.statut, "annulee")) {
    return res.status(409).json({
      erreur: `Passage de ${reservation.statut} à annulee interdit`,
    });
  }

  const annulee = await prisma.reservation.update({
    where: { id },
    data: { statut: "annulee" },
  });

  return res.json(annulee);
});

export default router;
