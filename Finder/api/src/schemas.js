import { z } from "zod";

export const schemaInscription = z.object({
  email: z.string().email("email invalide"),
  motDePasse: z
    .string()
    .min(8, "motDePasse doit contenir au moins 8 caractères"),
  nom: z.string().min(1, "nom obligatoire"),
  prenom: z.string().min(1, "prenom obligatoire"),
});

export const schemaConnexion = z.object({
  email: z.string().email("email invalide"),
  motDePasse: z.string().min(1, "motDePasse obligatoire"),
});

export const schemaChambre = z.object({
  numero: z.string().min(1, "numero obligatoire"),
  categorie: z.string().min(1, "categorie obligatoire"),
  capacite: z.number().int().positive("capacite doit être positive"),
  prixNuit: z.number().int().nonnegative("prixNuit doit être positif ou nul"),
  description: z.string().optional(),
  disponible: z.boolean().optional(),
});

export const schemaModifChambre = schemaChambre.partial();

export const schemaModifProfil = z.object({
  nom: z.string().min(1, "nom obligatoire").optional(),
  prenom: z.string().min(1, "prenom obligatoire").optional(),
  telephone: z.string().optional(),
});
export const schemaFiltresChambres = z.object({
  categorie: z.enum(["simple", "double", "suite", "familiale"]).optional(),

  capacite: z.coerce.number().int().positive().optional(),

  prix_max: z.coerce.number().nonnegative().optional(),
});

export const schemaReservation = z.object({
  chambreId: z.number(),
  dateArrivee: z
    .string()
    .refine(
      (date) => new Date(date) < new Date(req.body.dateDepart),
      "La date d'arrivée doit être antérieure à la date de départ",
    ),
  dateDepart: z.string(),
  nbPersonnes: z.number(),
  demandeSpeciale: z.string(),
});
