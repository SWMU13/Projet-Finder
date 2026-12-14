
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API } from "../config";
import { jeton } from "../auth";
import { Link } from "react-router-dom";
// Définition de l'interface Chambre pour typer les données de la chambre
interface Chambre {
  id: number;
  numero: string;
  categorie: string;
  capacite: number;
  prixNuit: number;
  description: string;
  disponible: boolean;
  hotel?: {
    nom: string;
  };
}
// Composant Reservation pour gérer la réservation d'une chambre
export default function Reservation() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [chambre, setChambre] = useState<Chambre | null>(null);

  const [dateArrivee, setDateArrivee] = useState("");
  const [dateDepart, setDateDepart] = useState("");
  const [nbPersonnes, setNbPersonnes] = useState("1");
  const [demandeSpeciale, setDemandeSpeciale] = useState("");

  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // useEffect pour charger les informations de la chambre depuis l'API
  useEffect(() => {
    // Fonction asynchrone pour charger les informations de la chambre
    async function chargerChambre() {
      try {// on envoie une requête GET à l'API pour récupérer les informations de la chambre
        const reponse = await fetch(`${API}/chambres/${id}`);
// on vérifie si la réponse est correcte
        if (!reponse.ok) {
          throw new Error("Chambre introuvable.");
        }
// on récupère les données de la réponse
       const texte = await reponse.text();
// on affiche la réponse du serveur dans la console pour le débogage
console.log("Réponse du serveur :", texte);
// on essaie de parser la réponse en JSON, et on gère l'erreur si le parsing échoue
let donnees;
// on essaie de parser la réponse en JSON, et on gère l'erreur si le parsing échoue
try {
  donnees = JSON.parse(texte);
} catch {// si le parsing échoue, on lève une erreur avec le texte brut de la réponse
  throw new Error("Le serveur ne renvoie pas du JSON : " + texte);
}// on met à jour le state de la chambre avec les données reçues
        setChambre(donnees);

      } catch (err) {// on gère les erreurs de la requête et on met à jour le state de l'erreur
        setErreur(
          err instanceof Error ? err.message : "Erreur serveur."
        );
      } finally {// on met à jour le state de chargement pour indiquer que la requête est terminée
        setChargement(false);
      }
    }
// on appelle la fonction pour charger les informations de la chambre
    chargerChambre();
  }, [id]);

// Fonction pour gérer la soumission du formulaire de réservation
  async function reserver(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
// on empêche l'envoi du formulaire si une réservation est déjà en cours
    if (envoi) return;
// on met à jour le state pour indiquer qu'une réservation est en cours et on réinitialise l'erreur
    setEnvoi(true);
    setErreur(null);
// on envoie une requête POST à l'API pour créer une nouvelle réservation
    try {// on envoie une requête POST à l'API pour créer une nouvelle réservation
      const reponse = await fetch(`${API}/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jeton()}`,
        },
        body: JSON.stringify({
          chambreId: Number(id),
          dateArrivee,
          dateDepart,
          nbPersonnes: Number(nbPersonnes),
          demandeSpeciale,
        }),
      });
// on récupère les données de la réponse
      const donnees = await reponse.json();
// on vérifie si la réponse est correcte
      if (!reponse.ok) {
        throw new Error(
          donnees.erreur || "Réservation refusée."
        );
      }
// si la réservation est réussie, on redirige l'utilisateur vers la page de ses réservations
      navigate("/mes-reservations");
// on gère les erreurs de la requête et on met à jour le state de l'erreur
    } catch (err) {
      setErreur(
        err instanceof Error
          ? err.message
          : "Erreur lors de la réservation."
      );
    } finally {// on met à jour le state pour indiquer que la réservation est terminée
      setEnvoi(false);
    }
  }
// on affiche un message de chargement si les informations de la chambre sont en cours de récupération
  if (chargement) {
    return <p>Chargement de la chambre...</p>;
  }
// on affiche un message d'erreur si la chambre n'a pas pu être récupérée
  if (!chambre) {
    return <p>Chambre introuvable.</p>;
  }

  return (
    <div>
      <h1>Réserver une chambre</h1>

      <h2>Fiche de la chambre</h2>

      <p>Hôtel : {chambre.hotel?.nom ?? "Non renseigné"}</p>
      <p>Numéro : {chambre.numero}</p>
      <p>Catégorie : {chambre.categorie}</p>
      <p>Capacité : {chambre.capacite} personnes</p>
      <p>Prix : {chambre.prixNuit} € par nuit</p>
      <p>Description : {chambre.description}</p>

      <hr />

      <h2>Formulaire de réservation</h2>

      <form onSubmit={reserver}>
        <div>
          <label>Date d'arrivée :</label>
          <input
            type="date"
            value={dateArrivee}
            onChange={(e) => setDateArrivee(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Date de départ :</label>
          <input
            type="date"
            value={dateDepart}
            onChange={(e) => setDateDepart(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Nombre de personnes :</label>
          <input
            type="number"
            min="1"
            max={chambre.capacite}
            value={nbPersonnes}
            onChange={(e) => setNbPersonnes(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Demande spéciale :</label>
          <textarea
            value={demandeSpeciale}
            onChange={(e) => setDemandeSpeciale(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={envoi || !chambre.disponible}
        >
          {envoi ? "Réservation en cours..." : "Réserver"}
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
