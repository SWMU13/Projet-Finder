import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../prisma.js";
import cookieParser from "cookie-parser";
import { schemaInscription, schemaConnexion } from "../schemas.js";
import { schemaModifProfil } from "../schemas.js";
import swaggerJsdoc from "swagger-jsdoc";
const router = Router();

router.use(cookieParser());

const JWT_SECRET = process.env.JWT_SECRET ?? "finder-dev-secret-change-me";

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? JWT_SECRET;

const comptePublic = {
  id: true,
  role: true,
  email: true,
  nom: true,
  prenom: true,
  hotelId: true,
};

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

export function authentifier(req, res, next) {
  const [type, token] = req.get("authorization")?.split(" ") ?? [];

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
}

export function exigeRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        erreur: "Accès refusé",
      });
    }

    next();
  };
}
/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Créer un compte voyageur
 *     tags: [Authentification]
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
 *                 minLength: 8
 *                 example: MotDePasse123!
 *               nom:
 *                 type: string
 *                 example: Dupont
 *               prenom:
 *                 type: string
 *                 example: Jean
 *     responses:
 *       201:
 *         description: Compte voyageur créé
 *       400:
 *         description: Corps mal formé
 *       409:
 *         description: Email déjà utilisé
 *       500:
 *         description: Erreur interne du serveur
 */
router.post("/register", async (req, res) => {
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

    const compte = await prisma.compte.create({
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

    return res.status(201).json(compte);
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
});
/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Authentifier un utilisateur
 *     tags: [Authentification]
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
 *                 example: jean.dupont@example.com
 *               motDePasse:
 *                 type: string
 *                 format: password
 *                 example: MotDePasse123!
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         headers:
 *           Set-Cookie:
 *             description: Cookie HTTP-only contenant le refresh token
 *             schema:
 *               type: string
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT d'accès valable 24 heures
 *                 compte:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     role:
 *                       type: string
 *                       enum: [voyageur, hotelier]
 *                     email:
 *                       type: string
 *                     nom:
 *                       type: string
 *                     prenom:
 *                       type: string
 *                     hotelId:
 *                       type: integer
 *                       nullable: true
 *       400:
 *         description: Corps mal formé
 *       401:
 *         description: Identifiants invalides
 */
router.post("/login", async (req, res) => {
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

console.log("Email recherché :", email.trim().toLowerCase());
console.log("Compte trouvé :", !!compte);

console.log("Hash présent :", !!compte?.motDePasseClaire);

if (compte) {
  console.log(
    "Mot de passe valide :",
    await bcrypt.compare(motDePasse, compte.motDePasseClaire)
  );
}
console.log("Longueur mot de passe reçu :", motDePasse.length);
console.log("Longueur hash enregistré :", compte.motDePasseClaire.length);

if (compte) {
  console.log("ID du compte :", compte.id);
  console.log("Hash présent :", !!compte.motDePasseClaire);
}



  if (!compte || !(await bcrypt.compare(motDePasse, compte.motDePasseClaire))) {
    return res.status(401).json({
      erreur: "Identifiants invalides",
    });
  }

  const payload = {
    userId: compte.id,
    role: compte.role,
    hotelId: compte.hotelId,
  };

  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn: "24h",
  });

  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("refresh", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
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
 *     tags: [Authentification]
 *     description: Utilise le cookie refresh envoyé par le client.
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
 *                   description: JWT d'accès valable 24 heures
 *       401:
 *         description: Refresh token absent, invalide ou expiré
 */
router.post("/refresh", (req, res) => {
  const refreshToken = req.cookies?.refresh;

  if (!refreshToken) {
    return res.status(401).json({
      erreur: "Refresh token requis",
    });
  }

  try {
    const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

    const token = jwt.sign(
      {
        userId: payload.userId,
        role: payload.role,
        hotelId: payload.hotelId,
      },
      JWT_SECRET,
      { expiresIn: "24h" },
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
 *     tags: [Authentification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Déconnexion réussie et cookie refresh supprimé
 *       401:
 *         description: Jeton d'accès absent ou invalide
 */
router.post("/logout", authentifier, (req, res) => {
  res.clearCookie("refresh", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  return res.status(204).end();
});

///////////////////////////////////////////////////////////////voyageur routes///////////
/**
 * @openapi
 * /voyageurs/me:
 *   get:
 *     summary: Récupérer le profil du voyageur connecté
 *     tags: [Comptes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil du voyageur récupéré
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
 *                   nullable: true
 *                   example: "0612345678"
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès réservé aux voyageurs
 *       404:
 *         description: Voyageur introuvable
 */
router.get(
  "/voyageurs/me",
  authentifier,
  exigeRole("voyageur"),
  async (req, res) => {
    const voyageur = await prisma.compte.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        email: true,
        nom: true,
        prenom: true,
        telephone: true,
      },
    });

    if (!voyageur) {
      return res.status(404).json({
        erreur: "Voyageur introuvable",
      });
    }

    return res.json(voyageur);
  },
);
/**
 * @openapi
 * /voyageurs/me:
 *   patch:
 *     summary: Modifier le profil du voyageur connecté
 *     tags: [Comptes]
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
 *         description: Profil modifié avec succès
 *       400:
 *         description: Corps mal formé
 *       401:
 *         description: Jeton absent ou invalide
 *       403:
 *         description: Accès réservé aux voyageurs
 *       404:
 *         description: Voyageur introuvable
 */
router.patch(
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

    try {
      const voyageur = await prisma.compte.update({
        where: { id: req.user.userId },
        data: resultat.data,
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

export default router;
