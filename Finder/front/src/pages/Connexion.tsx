
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../config";
import { setJeton } from "../auth";
import type { FormEvent } from "react";
// Définition du type Props pour le composant Connexion
type Props = {
  setToken: (token: string | null) => void;
};


// Composant Connexion pour gérer la connexion de l'utilisateur
export default function Connexion({ setToken }: Props) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);
// on utilise useNavigate pour rediriger l'utilisateur après la connexion
  const navigate = useNavigate();

  // Fonction pour gérer la soumission du formulaire de connexion
async function connecter(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setChargement(true);
  setErreur(null);
  // on envoie une requête POST à l'API pour se connecter avec les identifiants fournis
  try {
    const reponse = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        motDePasse,
      }),
    });
// on récupère les données de la réponse
    const data = await reponse.json();
// si le serveur ne renvoie pas un statut 200, on lève une erreur
    if (!reponse.ok) {
      throw new Error(data.erreur || "Identifiants invalides");
    }
// si le serveur ne renvoie pas de jeton, on lève une erreur
    if (!data.token) {
      throw new Error("Jeton non reçu.");
    }
// on stocke le jeton dans le localStorage
    setJeton(data.token);
// on met à jour le state du token dans le composant parent
    setToken(data.token);
// renvoi page recherche
    navigate("/recherche");
// on gère les erreurs
  } catch (err: unknown) {
    setErreur(
      err instanceof Error
        ? err.message
        : "Service indisponible."
    );
  } finally {
    setChargement(false);
  }
}


  return (
    <div>
      <h2>Connexion</h2>

      <form onSubmit={connecter}>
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
            required
          />
        </div>

        <button type="submit" disabled={chargement}>
          {chargement ? "Connexion..." : "Se connecter"}
        </button>
      </form>

      {erreur && (
        <p role="alert" style={{ color: "red" }}>
          {erreur}
        </p>
      )}
    </div>
  );
}
