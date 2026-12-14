
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../config";
import type { FormEvent } from "react";
    // Composant Inscription pour gérer l'inscription de l'utilisateur
export default function Inscription() {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const navigate = useNavigate();
// Fonction pour gérer la soumission du formulaire d'inscription
  async function inscrire(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
// on réinitialise les messages d'erreur et de succès
    setErreur(null);
    setMessage(null);
// on vérifie que les mots de passe correspondent
    if (motDePasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
// on envoie une requête POST à l'API pour créer un nouvel utilisateur
    setChargement(true);
// on utilise try/catch pour gérer les erreurs de la requête
    try {
      const reponse = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nom,
          prenom,
          email,
          motDePasse,
        }),
      });

      const data = await reponse.json();
// si le serveur ne renvoie pas un statut 200, on lève une erreur
      if (!reponse.ok) {
        throw new Error(
          data.erreur || "Erreur lors de l'inscription."
        );
      }
// si l'inscription est réussie, on affiche un message de succès et on redirige vers la page de connexion
      setMessage("Inscription réussie ! Vous pouvez vous connecter.");
// on redirige vers la page de connexion après 1,5 secondes
      setTimeout(() => {
        navigate("/connexion");
      }, 1500);
// on gère les erreurs de la requête
    } catch (err: unknown) {
      setErreur(
        err instanceof Error
          ? err.message
          : "Service indisponible."
      );
    } finally {// on arrête le chargement
      setChargement(false);
    }
  }

  return (
    <div>
      <h2>Inscription</h2>

      <form onSubmit={inscrire}className="form-inscription">
        <div>
          <label>Nom</label>
          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Prénom</label>
          <input
            type="text"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Mot de passe</label>
          <input
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            minLength={8}
            required
          />
        </div>

        <div>
          <label>Confirmer le mot de passe</label>
          <input
            type="password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={chargement}>
          {chargement ? "Inscription..." : "Créer mon compte"}
        </button>
      </form>

      {erreur && (
        <p role="alert" style={{ color: "red" }}>
          {erreur}
        </p>
      )}

      {message && (
        <p style={{ color: "green" }}>
          {message}
        </p>
      )}
    </div>
  );
}
