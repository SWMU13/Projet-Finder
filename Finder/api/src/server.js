import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import cookieParser from "cookie-parser";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { z } from "zod";
import {
  schemaInscription,
  schemaConnexion,
  schemaChambre,
  schemaModifChambre,
  schemaModifProfil,
  schemaReservation,
} from "./schemas.js";

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use(cookieParser());

const JWT_SECRET = process.env.JWT_SECRET ?? "finder-dev-secret-change-me";
const revokedTokens = new Set();

const comptePublic = {
  id: true,
  role: true,
  email: true,
  nom: true,
  prenom: true,
  hotelId: true,
};

const erreurValidation = (res, details) =>
  res.status(400).json({ erreur: "Corps mal formé", details });
////////Swagger/////////////////////////////////////////////////////////
const spec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "Mon API", version: "1.0.0" },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
  },
  apis: ["./src/server.js"],
  tags: ["Hotels", "Chambres", "Reservations", "Authentification", "Comptes"],
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

const lireCompte = (body) => {
  const {
    email,
    motDePasse,
    nom,
    prenom,
    role = "voyageur",
    hotelId,
  } = body ?? {};
  const details = [];
  if (typeof email !== "string" || !email.includes("@"))
    details.push("email invalide");
  if (typeof motDePasse !== "string" || motDePasse.length < 8) {
    details.push("motDePasse doit contenir au moins 8 caractères");
  }
  if (typeof nom !== "string" || nom.trim() === "")
    details.push("nom obligatoire");
  if (typeof prenom !== "string" || prenom.trim() === "")
    details.push("prenom obligatoire");
  if (!["voyageur", "hotelier"].includes(role)) details.push("role invalide");
  if (role === "hotelier" && !Number.isInteger(Number(hotelId))) {
    details.push("hotelId obligatoire pour un hotelier");
  }
  if (details.length > 0) return { details };
  return {
    compte: {
      email: email.trim().toLowerCase(),
      motDePasse,
      nom: nom.trim(),
      prenom: prenom.trim(),
      role,
      hotelId: hotelId == null ? null : Number(hotelId),
    },
  };
};
const authentifier = (req, res, next) => {
  const authorization = req.get("authorization");
  const [type, token] = authorization?.split(" ") ?? [];

  if (type !== "Bearer" || !token) {
    return res.status(401).json({
      erreur: "Jeton requis ou invalide",
    });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({
      erreur: "Jeton requis ou invalide",
    });
  }
};

const exigeRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        erreur: "Accès refusé",
      });
    }

    next();
  };
};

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
////////////////////////////////////////////////////////////////////////////Hotels////////////////////////////////////////////////////////////////////////////////////////

/*app.patch(
  "/livres/:id",
  authentifier,
  valider(schemaModifLivre),
  modifierLivre,
);*/

/**
 * @openapi
 * /hotels:
 *   get:
 *     summary: Récupérer la liste des hôtels
 *     tags: [Hotels]
 *     responses:
 *       200:
 *         description: Liste des hôtels
 */
app.get("/hotels", (req, res) => res.json(hotels));

/**
 * @openapi
 * /hotels/{id}:
 *   get:
 *     summary: Récupérer un hôtel par son identifiant
 *     tags: [Hotels]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Hôtel trouvé
 *       404:
 *         description: Aucun hôtel avec cet identifiant
 */
app.get("/hotels/:id", (req, res) => {
  const hotel = hotels.find((h) => h.id === parseInt(req.params.id));
  if (!hotel) return res.status(404).json({ error: "Hotel not found" });
  res.json(hotel);
});
/**
 * @openapi
 * /hotels/{id}/chambres:
 *   get:
 *     summary: Récupérer les chambres d'un hôtel
 *     tags: [Hotels]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identifiant de l'hôtel
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des chambres de l'hôtel
 *       404:
 *         description: Hôtel introuvable
 */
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
/////////////////////////////////////////////////////////////////////////////Chambres////////////////////////////////////////////////////////////////////////////////////////

/**
 * @openapi
 * /chambres:
 *   get:
 *     summary: Récupérer la liste des chambres
 *     tags:
 *       - Chambres
 *     parameters:
 *       - in: query
 *         name: capacite
 *         required: false
 *         description: Capacité de la chambre
 *         schema:
 *           type: integer
 *       - in: query
 *         name: categorie
 *         required: false
 *         description: Catégorie de la chambre
 *         schema:
 *           type: string
 *           enum:
 *             - simple
 *             - double
 *             - familiale
 *             - suite
 *       - in: query
 *         name: hotel
 *         required: false
 *         description: Identifiant de l'hôtel
 *         schema:
 *           type: integer
 *       - in: query
 *         name: prix_max
 *         required: false
 *         description: Prix maximum par nuit
 *         schema:
 *           type: number
 *       - in: query
 *         name: prix_nuit
 *         required: false
 *         description: Prix exact par nuit
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Liste des chambres
 *       400:
 *         description: Paramètre invalide
 */
app.get("/chambres", async (req, res) => {
  const { capacite, categorie, hotel, prix_max, prix_nuit } = req.query;

  const categoriesValides = ["simple", "double", "familiale", "suite"];
  if (categorie && !categoriesValides.includes(categorie)) {
    return res.status(400).json({
      erreurs: ["categorie doit être une valeur valide"],
    });
  }
  if (capacite !== undefined && isNaN(Number(capacite))) {
    return res.status(400).json({
      erreurs: ["capacite doit être un nombre"],
    });
  }
  if (prix_max !== undefined && isNaN(Number(prix_max))) {
    return res.status(400).json({
      erreurs: ["prix_max doit être un nombre"],
    });
  }
  if (hotel !== undefined && isNaN(Number(hotel))) {
    return res.status(400).json({
      erreurs: ["hotel doit être un nombre"],
    });
  }
  if (prix_nuit !== undefined && isNaN(Number(prix_nuit))) {
    return res.status(400).json({
      erreurs: ["prix_nuit doit être un nombre"],
    });
  }
  const filter = {};
  if (capacite !== undefined) {
    filter.capacite = Number(capacite);
  }
  if (categorie !== undefined) {
    filter.categorie = categorie;
  }
  if (hotel !== undefined) {
    filter.hotelId = Number(hotel);
  }
  if (prix_max !== undefined) {
    filter.prixNuit = {
      lte: Number(prix_max),
    };
  }
  if (prix_nuit !== undefined) {
    filter.prixNuit = Number(prix_nuit);
  }
  const chambres = await prisma.chambre.findMany({
    where: filter,
  });
  res.json(chambres);
});
/////////////////////////////////////////////////////////////////////////////Reservations////////////////////////////////////////////////////////////////////////////////////////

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
 *         description: Identifiant de la chambre
 *         schema:
 *           type: integer
 *       - in: query
 *         name: dateDebut
 *         required: false
 *         description: Date de début de la période
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: dateFin
 *         required: false
 *         description: Date de fin de la période
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Liste des réservations
 *       400:
 *         description: Paramètre invalide
 */
app.get("/reservations", async (req, res) => {
  const { chambreId, dateDebut, dateFin } = req.query;
  let filter = {};
  if (chambreId) {
    filter.chambreId = Number(chambreId);
  }
  if (dateDebut) {
    filter.dateDebut = new Date(dateDebut);
  }
  if (dateFin) {
    filter.dateFin = new Date(dateFin);
  }
  const reservation = await prisma.reservation.findMany({ where: filter });
  res.json(reservation);
});

//////////////////////////////////////////////////////////////////////////// authentifier reservation////////////////////////////////////////////////////////////////////////////////////
/**
 * @openapi
 * /reservations/mine:
 *   get:
 *     summary: Récupérer les réservations de l'utilisateur connecté
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Reservations
 *     responses:
 *       200:
 *         description: Liste des réservations de l'utilisateur
 *       401:
 *         description: Utilisateur non authentifié
 */
app.get(
  "/reservations/mine",
  authentifier,
  exigeRole("voyageur"),
  async (req, res) => {
    const reservations = await prisma.reservation.findMany({
      where: {
        compteId: req.user.userId,
      },
      include: {
        chambre: true,
      },
    });

    res.json(reservations);
  },
);

/**
 * @openapi
 * /reservations/received:
 *   get:
 *     summary: Récupérer les réservations de l'hotel
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Reservations
 *     responses:
 *       200:
 *         description: Liste des réservations de l'hotel
 *       401:
 *         description: hotelier non authentifié
 */
app.get(
  "/reservations/received",
  authentifier,
  exigeRole("hotelier"),
  async (req, res) => {
    const reservations = await prisma.reservation.findMany({
      where: {
        chambre: {
          hotelId: req.user.hotelId,
        },
      },
      include: {
        chambre: true,
      },
    });

    res.json(reservations);
  },
);

const TRANSITIONS_AUTORISEES = {
  en_attente: ["confirmee", "refusee"],
  confirmee: [],
  refusee: [],
  annulee: [],
};

function transitionValide(statutActuel, statutVoulu) {
  return (TRANSITIONS_AUTORISEES[statutActuel] || []).includes(statutVoulu);
}
/**
 * @openapi
 * /reservations/{id}:
 *   patch:
 *     summary: Mettre à jour une réservation par son identifiant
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
 *     responses:
 *       200:
 *         description: Réservation mise à jour
 *       401:
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès refusé
 *       404:
 *         description: Aucune réservation avec cet identifiant
 *       409:
 *         description: Transition de statut interdite
 */
app.patch(
  "/reservations/:id",
  authentifier,
  exigeRole("hotelier"),
  async (req, res) => {
    const id = Number(req.params.id);
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: {
        chambre: true,
      },
    });
    if (!reservation) {
      return res.status(404).json({
        erreur: "Réservation introuvable",
      });
    }
    if (reservation.chambre.hotelId !== req.user.hotelId) {
      return res.status(403).json({
        erreur: "Accès refusé",
      });
    }
    if (!transitionValide(reservation.statut, req.body.statut)) {
      return res.status(409).json({
        erreur: `Passage de ${reservation.statut} à ${req.body.statut} interdit`,
      });
    }
    const misAJour = await prisma.reservation.update({
      where: { id },
      data: {
        statut: req.body.statut,
      },
    });

    return res.json(misAJour);
  },
);

/**
 * @openapi
 * /reservations/{id}:
 *   post:
 *     summary:
 *       - Creation d'une réservation
 *     tags:
 *       - Reservations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Réservation créée
 *       201:
 *         description: Réservation créée avec succès
 *       400:
 *         description: Corps mal formé
 *       401:
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès refusé
 *
 */
((app.post(
  "/reservations",
  authentifier,
  exigeRole("voyageur"),
  async (req, res) => {
    const resultat = schemaReservation.safeParse(req.body);

    if (!resultat.success) {
      return res.status(400).json({
        erreur: "Corps mal formé",
        details: resultat.error.issues.map((issue) => issue.message),
      });
    }

    const { chambreId, dateArrivee, dateDepart, nbPersonnes, demandeSpeciale } =
      resultat.data;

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
  },
),
/**
 * @openapi
 * /reservations/{id}:
 *   delete:
 *     summary:
 *       - Suppression d'une réservation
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
 *     responses:
 *       200:
 *         description: Réservation supprimée
 *       401:
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès refusé
 *       404:
 *         description: Aucune réservation avec cet identifiant
 *       409:
 *         description: Transition non valide
 *
 */
app.delete(
  "/reservations/:id",
  authentifier,
  exigeRole("voyageur"),
  async (req, res) => {
    const id = Number(req.params.id);
    const reservation = await prisma.reservation.findUnique({
      where: { id },
    });
    if (!reservation) {
      return res.status(404).json({
        erreur: "Réservation introuvable",
      });
    }
    if (reservation.compteId !== req.user.userId) {
      return res.status(403).json({
        erreur: "Accès refusé",
      });
    }
    if (!transitionValide(reservation.statut, "annulee")) {
      return res.status(409).json({
        erreur: `Passage de ${reservation.statut} à annulee interdit`,
      });
    }

    const reservationAnnulee = await prisma.reservation.update({
      where: { id },
      data: {
        statut: "annulee",
      },
    });
    return res.status(200).json(reservationAnnulee);
  },
)),
  //////////////////////////////////////////////////////////////////////////////////authentification et gestion des comptes////////////////////////////////////////////////////////////////////////////////////////

  /**
   * @openapi
   * /auth/register:
   *   post:
   *     summary: Créer un compte voyageur
   *     tags:
   *       - Authentification
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - motDePasse
   *               - nom
   *               - prenom
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *                 example: jean.dupont@example.com
   *               motDePasse:
   *                 type: string
   *                 format: password
   *                 example: MotDePasse123!
   *               nom:
   *                 type: string
   *                 example: Dupont
   *               prenom:
   *                 type: string
   *                 example: Jean
   *     responses:
   *       201:
   *         description: Compte créé avec succès
   *       400:
   *         description: Corps de la requête mal formé
   *       409:
   *         description: Email déjà utilisé
   *       500:
   *         description: Erreur interne du serveur
   */
  app.post("/auth/register", async (req, res) => {
    const resultat = schemaInscription.safeParse(req.body);

    if (!resultat.success) {
      return res.status(400).json({
        erreur: "Corps mal formé",
        details: resultat.error.issues.map((issue) => issue.message),
      });
    }

    const { email, motDePasse, nom, prenom } = resultat.data;

    try {
      const motDePasseClaire = await bcrypt.hash(motDePasse, 10);

      const compteCree = await prisma.compte.create({
        data: {
          email: email.trim().toLowerCase(),
          motDePasseClaire,
          nom: nom.trim(),
          prenom: prenom.trim(),
          role: "voyageur",
          hotelId: null,
        },
        select: comptePublic,
      });

      return res.status(201).json(compteCree);
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({
          erreur: "Email déjà utilisé",
        });
      }

      return res.status(500).json({
        erreur: "Erreur interne",
      });
    }
  }));

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Authentifier un utilisateur
 *     tags:
 *       - Authentification
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - motDePasse
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ravel@amor.example
 *               motDePasse:
 *                 type: string
 *                 format: password
 *                 example: Amor-2026!
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: Token JWT d'accès
 *                 compte:
 *                   type: object
 *                   description: Informations du compte connecté
 *       400:
 *         description: Corps de la requête mal formé
 *       401:
 *         description: Identifiants invalides
 */

app.post("/auth/login", async (req, res) => {
  const resultat = schemaConnexion.safeParse(req.body);

  if (!resultat.success) {
    return res.status(400).json({
      erreur: "Corps mal formé",
      details: resultat.error.issues.map((issue) => issue.message),
    });
  }

  const { email, motDePasse } = resultat.data;

  const compte = await prisma.compte.findUnique({
    where: {
      email: email.trim().toLowerCase(),
    },
  });
  if (!compte || !(await bcrypt.compare(motDePasse, compte.motDePasseClaire))) {
    return res.status(401).json({
      erreur: "Identifiants invalides",
    });
  }
  const token = jwt.sign(
    { userId: compte.id, role: compte.role, hotelId: compte.hotelId },
    JWT_SECRET,
    {
      expiresIn: "24h",
    },
  );
  const refreshToken = jwt.sign(
    {
      userId: compte.id,
      role: compte.role,
      hotelId: compte.hotelId,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    },
  );

  res.cookie("refresh", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
  });

  return res.json({
    token,
    compte: {
      ...compte,
      motDePasseClaire: undefined,
    },
  });
});

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     summary: Générer un nouveau token d'accès
 *     tags:
 *       - Authentification
 *     responses:
 *       200:
 *         description: Nouveau token d'accès généré
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: Nouveau token JWT d'accès
 *                   example: eyJhbGciOiJIUzI1NiIs...
 *       401:
 *         description: Refresh token absent, invalide ou expiré
 */

app.post("/auth/refresh", (req, res) => {
  const refreshToken = req.cookies.refresh;

  if (!refreshToken) {
    return res.status(401).json({
      erreur: "Refresh token requis",
    });
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const token = jwt.sign(
      {
        userId: payload.userId,
        role: payload.role,
        hotelId: payload.hotelId,
      },
      JWT_SECRET,
      {
        expiresIn: "24h",
      },
    );

    return res.json({ token });
  } catch {
    return res.status(401).json({
      erreur: "Refresh token invalide ou expiré",
    });
  }
});
/**
 * @openapi
 * /auth/logout:
 *   post:
 *     summary: Déconnecter l'utilisateur
 *     tags:
 *       - Authentification
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Déconnexion réussie
 *       401:
 *         description: Utilisateur non authentifié
 */
app.post("/auth/logout", authentifier, (req, res) => {
  return res.status(204).end();
});
app.post("/chambres", authentifier, exigeRole("hotelier"), async (req, res) => {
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
  } = req.body ?? {};
  if (
    typeof numero !== "string" ||
    typeof categorie !== "string" ||
    !Number.isInteger(Number(capacite)) ||
    !Number.isInteger(Number(prixNuit))
  ) {
    return erreurValidation(res, [
      "numero, categorie, capacite et prixNuit sont obligatoires",
    ]);
  }
  const chambre = await prisma.chambre.create({
    data: {
      hotelId: req.user.hotelId,
      numero,
      categorie,
      capacite: Number(capacite),
      prixNuit: Number(prixNuit),
      description,
      disponible: Boolean(disponible),
    },
  });
  return res.status(201).json(chambre);
});
/**
 * @openapi
 * /chambres/{id}:
 *   patch:
 *     summary: Modifier une chambre par son identifiant
 *     tags:
 *       - Chambres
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
 *                 enum:
 *                   - simple
 *                   - double
 *                   - familiale
 *                   - suite
 *                 example: double
 *               capacite:
 *                 type: integer
 *                 example: 2
 *               prixNuit:
 *                 type: integer
 *                 example: 90
 *               description:
 *                 type: string
 *                 example: Chambre double rénovée
 *               disponible:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Chambre modifiée avec succès
 *       400:
 *         description: Corps de la requête mal formé ou données invalides
 *       401:
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès interdit, la chambre n'appartient pas à l'hôtel de l'utilisateur
 *       404:
 *         description: Chambre introuvable
 */
app.patch(
  "/chambres/:id",
  authentifier,
  exigeRole("hotelier"),
  async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({
        erreur: "Chambre introuvable",
      });
    }
    const resultat = schemaModifChambre.safeParse(req.body);
    if (!resultat.success) {
      return res.status(400).json({
        erreur: "Corps mal formé",
        details: resultat.error.issues.map((issue) => issue.message),
      });
    }
    const data = resultat.data;
    try {
      const chambre = await prisma.chambre.findFirst({
        where: {
          id,
        },
      });
      if (!chambre) {
        return res.status(404).json({
          erreur: "Chambre introuvable",
        });
      }
      if (chambre.hotelId !== req.user.hotelId) {
        return res.status(403).json({
          erreur: "Accès interdit",
        });
      }

      const chambreModifiee = await prisma.chambre.update({
        where: { id },
        data,
      });
      return res.json(chambreModifiee);
    } catch (error) {
      return res.status(400).json({
        erreur: "Corps mal formé",
        details: ["données de chambre invalides"],
      });
    }
  },
);

/**
 * @openapi
 * /chambres/{id}:
 *   delete:
 *     summary: Supprimer une chambre par son identifiant
 *     tags:
 *       - Chambres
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
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès interdit, la chambre n'appartient pas à l'hôtel de l'utilisateur
 *       404:
 *         description: Chambre introuvable
 *       409:
 *         description: La chambre est liée à une réservation
 */
app.delete(
  "/chambres/:id",
  authentifier,
  exigeRole("hotelier"),
  async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({
        erreur: "Chambre introuvable",
      });
    }
    try {
      const chambre = await prisma.chambre.findFirst({
        where: {
          id,
        },
      });
      if (!chambre) {
        return res.status(404).json({
          erreur: "Chambre introuvable",
        });
      }
      if (chambre.hotelId !== req.user.hotelId) {
        return res.status(403).json({
          erreur: "Accès interdit",
        });
      }
      await prisma.chambre.delete({
        where: { id },
      });
      return res.status(204).end();
    } catch (error) {
      return res.status(409).json({
        erreur: "Chambre liée à une réservation",
      });
    }
  },
);
/**
 * @openapi
 * /voyageurs/me:
 *   get:
 *     summary: Récupérer le profil du voyageur connecté
 *     tags:
 *       - Comptes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil du voyageur connecté
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 email:
 *                   type: string
 *                   format: email
 *                   example: jean.dupont@example.com
 *                 nom:
 *                   type: string
 *                   example: Dupont
 *                 prenom:
 *                   type: string
 *                   example: Jean
 *                 telephone:
 *                   type: string
 *                   example: "0612345678"
 *       401:
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès réservé aux voyageurs
 *       404:
 *         description: Voyageur introuvable
 */
app.get(
  "/voyageurs/me",
  authentifier,
  exigeRole("voyageur"),
  async (req, res) => {
    const moi = await prisma.compte.findUnique({
      where: {
        id: req.user.userId,
      },
      select: {
        id: true,
        email: true,
        nom: true,
        prenom: true,
        telephone: true,
      },
    });
    if (!moi) {
      return res.status(404).json({
        erreur: "Voyageur introuvable",
      });
    }
    return res.json(moi);
  },
);

/**
 * @openapi
 * /voyageurs/me:
 *   patch:
 *     summary: Modifier le profil du voyageur connecté
 *     tags:
 *       - Comptes
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *                 example: Dupont
 *               prenom:
 *                 type: string
 *                 example: Jean
 *               telephone:
 *                 type: string
 *                 example: "0612345678"
 *     responses:
 *       200:
 *         description: Profil du voyageur modifié avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 email:
 *                   type: string
 *                   format: email
 *                   example: jean.dupont@example.com
 *                 nom:
 *                   type: string
 *                   example: Dupont
 *                 prenom:
 *                   type: string
 *                   example: Jean
 *                 telephone:
 *                   type: string
 *                   example: "0612345678"
 *       400:
 *         description: Corps de la requête mal formé
 *       401:
 *         description: Utilisateur non authentifié
 *       403:
 *         description: Accès réservé aux voyageurs
 *       404:
 *         description: Voyageur introuvable
 */
app.patch(
  "/voyageurs/me",
  authentifier,
  exigeRole("voyageur"),
  async (req, res) => {
    const resultat = schemaModifProfil.safeParse(req.body);
    if (!resultat.success) {
      return res.status(400).json({
        erreur: "Corps mal formé",
        details: resultat.error.issues.map((issue) => issue.message),
      });
    }
    const data = resultat.data;
    try {
      const voyageur = await prisma.compte.update({
        where: {
          id: req.user.userId,
        },
        data,
        select: {
          id: true,
          email: true,
          nom: true,
          prenom: true,
          telephone: true,
        },
      });
      return res.json(voyageur);
    } catch (error) {
      if (error.code === "P2025") {
        return res.status(404).json({
          erreur: "Voyageur introuvable",
        });
      }
      return res.status(400).json({
        erreur: "Corps mal formé",
      });
    }
  },
);
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res
      .status(400)
      .json({ erreur: "Corps mal formé", details: ["JSON invalide"] });
  }
  next(error);
});
