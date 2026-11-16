import { Router } from "express";
import prisma from "../prisma.js";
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
 * @openapi
 * /hotels:
 *   get:
 *     summary: Récupérer la liste des hôtels
 *     tags:
 *       - Hotels
 *     responses:
 *       200:
 *         description: Liste des hôtels récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *       500:
 *         description: Erreur interne du serveur
 */
router.get("/", async (req, res) => {
  const hotels = await prisma.hotel.findMany();
  return res.json(
    hotels.map((hotel) => ({
      id: hotel.id,
      nom: hotel.nom,
      ville: hotel.ville,
    })),
  );
});
/**
 * @openapi
 * /hotels/{id}/chambres:
 *   get:
 *     summary: Récupérer les chambres d'un hôtel
 *     tags:
 *       - Hotels
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de l'hôtel
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Liste des chambres de l'hôtel
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   hotelId:
 *                     type: integer
 *                     example: 1
 *                   numero:
 *                     type: string
 *                     example: "101"
 *                   categorie:
 *                     type: string
 *                     example: double
 *                   capacite:
 *                     type: integer
 *                     example: 2
 *                   prixNuit:
 *                     type: number
 *                     example: 90
 *       404:
 *         description: Hôtel introuvable ou identifiant invalide
 *       500:
 *         description: Erreur interne du serveur
 */
router.get("/:id/chambres", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }

  const hotel = await prisma.hotel.findUnique({ where: { id } });

  if (!hotel) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }

  const chambres = await prisma.chambre.findMany({
    where: { hotelId: id },
  });

  return res.json(chambres);
});
/**
 * @openapi
 * /hotels/{id}:
 *   get:
 *     summary: Récupérer un hôtel par son identifiant
 *     tags:
 *       - Hotels
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de l'hôtel
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Hôtel trouvé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 nom:
 *                   type: string
 *                   example: Hôtel des Voyageurs
 *       404:
 *         description: Hôtel introuvable ou identifiant invalide
 *       500:
 *         description: Erreur interne du serveur
 */
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Hotel not found" });
  }

  const hotel = await prisma.hotel.findUnique({ where: { id } });

  if (!hotel) {
    return res.status(404).json({ error: "Hotel not found" });
  }

  return res.json(hotel);
});

export default router;
