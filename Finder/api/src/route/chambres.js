import { Router } from "express";
import prisma from "../prisma.js";
import { schemaChambre, schemaModifChambre } from "../schemas.js";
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



/**
 * Récupérer une chambre par son identifiant
 */
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        erreur: "Identifiant de chambre invalide",
      });
    }

    const chambre = await prisma.chambre.findUnique({
      where: {
        id: id,
      },
      include: {
        hotel: true,
      },
    });

    if (!chambre) {
      return res.status(404).json({
        erreur: "Chambre introuvable",
      });
    }

    return res.json(chambre);

  } catch (error) {
    console.error("Erreur GET /chambres/:id :", error);

    return res.status(500).json({
      erreur: "Erreur serveur",
    });
  }
});





/**
 * @openapi
 * /chambres:
 *   get:
 *     summary: Récupérer les chambres avec des filtres facultatifs
 *     tags: [Chambres]
 *     parameters:
 *       - in: query
 *         name: capacite
 *         schema:
 *           type: integer
 *         description: Capacité de la chambre
 *       - in: query
 *         name: categorie
 *         schema:
 *           type: string
 *           enum: [simple, double, familiale, suite]
 *         description: Catégorie de chambre
 *       - in: query
 *         name: hotel
 *         schema:
 *           type: integer
 *         description: Identifiant de l'hôtel
 *       - in: query
 *         name: prix_max
 *         schema:
 *           type: number
 *         description: Prix maximum par nuit
 *       - in: query
 *         name: prix_nuit
 *         schema:
 *           type: number
 *         description: Prix exact par nuit
 *       - in: query
 *         name: date_debut
 *         schema:
 *           type: string
 *           format: date
 *         description: Date de début de la période de réservation
 *       - in: query
 *         name: date_fin
 *         schema:
 *           type: string
 *           format: date
 *         description: Date de fin de la période de réservation
 *     responses:
 *       200:
 *         description: Liste des chambres
 *       400:
 *         description: Paramètres de recherche invalides
 *       500:
 *        description: Erreur interne du serveur
 */
router.get("/", async (req, res) => {
  const {
    capacite,
    categorie,
    hotel,
    prix_max,
    prix_nuit,
    date_debut,
    date_fin,
  } = req.query;

  const categoriesValides = ["simple", "double", "familiale", "suite"];

  if (categorie && !categoriesValides.includes(categorie)) {
    return res.status(400).json({
      erreurs: ["categorie doit être une valeur valide"],
    });
  }

  if ((date_debut && !date_fin) || (!date_debut && date_fin)) {
    return res.status(400).json({
      erreurs: ["date_debut et date_fin doivent être renseignées ensemble"],
    });
  }

  if (date_debut && date_fin) {
    const debut = new Date(date_debut);
    const fin = new Date(date_fin);

    if (
      Number.isNaN(debut.getTime()) ||
      Number.isNaN(fin.getTime()) ||
      debut >= fin
    ) {
      return res.status(400).json({
        erreurs: ["Période de réservation invalide"],
      });
    }
  }
  for (const [nom, valeur] of Object.entries({
    capacite,
    hotel,
    prix_max,
    prix_nuit,
  })) {
    if (
      valeur !== undefined &&
      (valeur.trim() === "" || !Number.isFinite(Number(valeur)))
    ) {
      return res.status(400).json({
        erreurs: [`${nom} doit être un nombre`],
      });
    }
  }

  const filter = {};

  if (capacite !== undefined) filter.capacite = Number(capacite);
  if (categorie !== undefined) filter.categorie = categorie;
  if (hotel !== undefined) filter.hotelId = Number(hotel);

  if (prix_max !== undefined) {
    filter.prixNuit = { lte: Number(prix_max) };
  }

  if (prix_nuit !== undefined) {
    const prixExact = Number(prix_nuit);
    filter.prixNuit =
      prix_max === undefined
        ? prixExact
        : { lte: Number(prix_max), equals: prixExact };
  }

  if (date_debut && date_fin) {
    const debut = new Date(date_debut);
    const fin = new Date(date_fin);

    filter.reservation = {
      none: {
        statut: "confirmee",
        dateArrivee: { lt: fin },
        dateDepart: { gt: debut },
      },
    };
  }

  try {
const toutesLesChambres = await prisma.chambre.findMany();

console.log("Nombre total de chambres :", toutesLesChambres.length);
console.log("Liste des chambres :", toutesLesChambres);

    const chambres = await prisma.chambre.findMany({
      where: filter,
    });

    return res.json(chambres);
  } catch (error) {
    console.error("Erreur GET /chambres :", error);

    return res.status(500).json({
      erreur: error.message,
    });
  }
});

/**
 * @openapi
 * /chambres:
 *   post:
 *     summary: Créer une chambre dans l'hôtel de l'hôtelier connecté
 *     tags: [Chambres]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - numero
 *               - categorie
 *               - capacite
 *               - prixNuit
 *             properties:
 *               numero:
 *                 type: string
 *                 example: "101"
 *               categorie:
 *                 type: string
 *                 enum: [simple, double, familiale, suite]
 *                 example: double
 *               capacite:
 *                 type: integer
 *                 example: 2
 *               prixNuit:
 *                 type: number
 *                 example: 90
 *               description:
 *                 type: string
 *                 example: Chambre double rénovée
 *               disponible:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Chambre créée
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès réservé aux hôteliers
 */
router.post("/", authentifier, exigeRole("hotelier"), async (req, res) => {
  const resultat = schemaChambre.safeParse(req.body);

  if (!resultat.success) {
    return res.status(400).json({
      erreur: "Corps mal formé",
      details: resultat.error.issues.map((issue) => issue.message),
    });
  }

  const {
    numero,
    categorie,
    capacite,
    prixNuit,
    description = "",
    disponible = true,
  } = resultat.data;

  const chambre = await prisma.chambre.create({
    data: {
      hotelId: req.user.hotelId,
      numero,
      categorie,
      capacite: Number(capacite),
      prixNuit: Number(prixNuit),
      description,
      disponible,
    },
  });

  return res.status(201).json(chambre);
});
/**
 * @openapi
 * /chambres/{id}:
 *   patch:
 *     summary: Modifier une chambre appartenant à l'hôtelier connecté
 *     tags: [Chambres]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de la chambre
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               numero:
 *                 type: string
 *                 example: "101"
 *               categorie:
 *                 type: string
 *                 enum: [simple, double, familiale, suite]
 *               capacite:
 *                 type: integer
 *                 example: 2
 *               prixNuit:
 *                 type: number
 *                 example: 90
 *               description:
 *                 type: string
 *               disponible:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Chambre modifiée
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Chambre appartenant à un autre hôtel
 *       404:
 *         description: Chambre introuvable
 */
router.patch("/:id", authentifier, exigeRole("hotelier"), async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  const resultat = schemaModifChambre.safeParse(req.body);

  if (!resultat.success) {
    return res.status(400).json({
      erreur: "Corps mal formé",
      details: resultat.error.issues.map((issue) => issue.message),
    });
  }

  const chambre = await prisma.chambre.findUnique({ where: { id } });

  if (!chambre) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  if (chambre.hotelId !== req.user.hotelId) {
    return res.status(403).json({ erreur: "Accès interdit" });
  }

  try {
    const modifiee = await prisma.chambre.update({
      where: { id },
      data: resultat.data,
    });

    return res.json(modifiee);
  } catch {
    return res.status(400).json({
      erreur: "Corps mal formé",
      details: ["données de chambre invalides"],
    });
  }
});
/**
 * @openapi
 * /chambres/{id}:
 *   delete:
 *     summary: Supprimer une chambre
 *     tags: [Chambres]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de la chambre
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Chambre supprimée avec succès
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Chambre appartenant à un autre hôtel
 *       404:
 *         description: Chambre introuvable
 *       409:
 *         description: Chambre liée à une réservation
 */
router.delete("/:id", authentifier, exigeRole("hotelier"), async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  const chambre = await prisma.chambre.findUnique({ where: { id } });

  if (!chambre) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  if (chambre.hotelId !== req.user.hotelId) {
    return res.status(403).json({ erreur: "Accès interdit" });
  }

  try {
    await prisma.chambre.delete({ where: { id } });
    return res.status(204).end();
  } catch (error) {
    if (error.code === "P2003" || error.code === "P2014") {
      return res.status(409).json({
        erreur: "Chambre liée à une réservation",
      });
    }
    throw error;
  }
});

export default router;
