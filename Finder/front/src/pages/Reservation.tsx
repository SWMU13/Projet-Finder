
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API } from "../config";
import { jeton } from "../auth";
import { Link } from "react-router-dom";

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

  
  useEffect(() => {
    async function chargerChambre() {
      try {
        const reponse = await fetch(`${API}/chambres/${id}`);

        if (!reponse.ok) {
          throw new Error("Chambre introuvable.");
        }

       const texte = await reponse.text();

console.log("Réponse du serveur :", texte);

let donnees;

try {
  donnees = JSON.parse(texte);
} catch {
  throw new Error("Le serveur ne renvoie pas du JSON : " + texte);
}
        setChambre(donnees);

      } catch (err) {
        setErreur(
          err instanceof Error ? err.message : "Erreur serveur."
        );
      } finally {
        setChargement(false);
      }
    }

    chargerChambre();
  }, [id]);


  async function reserver(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (envoi) return;

    setEnvoi(true);
    setErreur(null);

    try {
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

      const donnees = await reponse.json();

      if (!reponse.ok) {
        throw new Error(
          donnees.erreur || "Réservation refusée."
        );
      }

      navigate("/mes-reservations");

    } catch (err) {
      setErreur(
        err instanceof Error
          ? err.message
          : "Erreur lors de la réservation."
      );
    } finally {
      setEnvoi(false);
    }
  }

  if (chargement) {
    return <p>Chargement de la chambre...</p>;
  }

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
