
import { useEffect, useState } from "react";
import { API } from "../config";
import { jeton } from "../auth";
import FicheReservation from "../composants/FicheReservation";

interface Reservation {
  id: number;
  dateArrivee: string;
  dateDepart: string;
  nbPersonnes: number;
  statut: string;
  chambre: {
    id: number;
    numero: string;
    categorie: string;
    prixNuit: number;
    hotel?: {
      nom: string;
    };
  };
}
// Composant MesReservations pour gérer la visualisation des réservations de l'utilisateur
export default function MesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [annulation, setAnnulation] = useState<number | null>(null);

  // useEffect pour charger les réservations de l'utilisateur depuis l'API
  useEffect(() => {
    let annule = false;
// on envoie une requête GET à l'API pour récupérer les réservations de l'utilisateur
    fetch(`${API}/reservations/mine`, {
      headers: {
        Authorization: `Bearer ${jeton()}`,
      },
    })
    // on gère la réponse de l'API
      .then((reponse) => {
        if (!reponse.ok) {
          throw new Error(`HTTP ${reponse.status}`);
        }

        return reponse.json();
      })
      // on met à jour le state des réservations si la requête est réussie
      .then((donnees) => {
        if (!annule) {
          setReservations(donnees);
        }
      })
      // on gère les erreurs de la requête
      .catch((err) => {
        if (!annule) {
          setErreur(
            err instanceof Error
              ? err.message
              : "Service indisponible."
          );
        }
      })
      // on arrête le chargement une fois la requête terminée
      .finally(() => {
        if (!annule) {
          setChargement(false);
        }
      });

    return () => {
      annule = true;
    };
  },// on relance la requête à chaque fois que la version change, par exemple après une annulation de réservation
   [version]);

 // Fonction pour recharger les réservations après une annulation
  function recharger() {
    setChargement(true);
    setErreur(null);
    setVersion((v) => v + 1);
  }

  // Fonction pour annuler une réservation en envoyant une requête DELETE à l'API
  async function annulerReservation(id: number) {
    if (annulation !== null) return;
// on met à jour le state pour indiquer qu'une annulation est en cours
    setAnnulation(id);
    setErreur(null);
// on envoie une requête DELETE à l'API pour annuler la réservation
    try {
      // on utilise await pour attendre la réponse de l'API
      const reponse = await fetch(`${API}/reservations/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${jeton()}`,
        },
      });
// on gère la réponse de l'API
      if (!reponse.ok) {
        setErreur("Annulation refusée.");
        recharger();
        return;
      }

     // si l'annulation est réussie, on recharge les réservations
      recharger();

    } catch { // on gère les erreurs de la requête
      setErreur("Service indisponible, réessayez plus tard.");
    } finally { // on remet à null le state de l'annulation pour permettre d'annuler une autre réservation
      setAnnulation(null);
    }
  }
// on affiche un message de chargement si les réservations sont en cours de récupération
  if (chargement) {
    return <p>Chargement de vos réservations...</p>;
  }

  return (
    <div>
      <h1>Mes réservations</h1>

      {erreur && (
        <p role="alert" style={{ color: "red" }}>
          {erreur}
        </p>
      )}

      {reservations.length === 0 ? (
        <p>Vous n'avez aucune réservation.</p>
      ) : (
        <ul>
          // on filtre les réservations pour ne garder que celles qui ne sont pas annulées et dont la date de départ est dans le futur, puis on les trie par date d'arrivée décroissante
          {reservations.filter((reservation) => reservation.statut !== "annulee" && reservation.dateDepart >= new Date().toISOString()).sort((a, b) => new Date(b.dateArrivee).getTime() - new Date(a.dateArrivee).getTime())
          .map((reservation) => (
            <li key={reservation.id}>
              <FicheReservation reservation={reservation} />
// on affiche un bouton d'annulation si la réservation n'est pas annulée ou confirmée, et on désactive le bouton si une annulation est en cours
              {reservation.statut !== "annulee" &&
                reservation.statut !== "confirmee" && (
                  <button
                    type="button"
                    disabled={annulation !== null}
                    onClick={() =>// on appelle la fonction d'annulation avec l'id de la réservation
                      annulerReservation(reservation.id)
                    }
                  >// on affiche un message différent si l'annulation est en cours pour cette réservation
                    {annulation === reservation.id
                      ? "Annulation en cours..."
                      : "Annuler"}
                  </button>
                )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
