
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

export default function MesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [annulation, setAnnulation] = useState<number | null>(null);

  
  useEffect(() => {
    let annule = false;

    fetch(`${API}/reservations/mine`, {
      headers: {
        Authorization: `Bearer ${jeton()}`,
      },
    })
      .then((reponse) => {
        if (!reponse.ok) {
          throw new Error(`HTTP ${reponse.status}`);
        }

        return reponse.json();
      })
      .then((donnees) => {
        if (!annule) {
          setReservations(donnees);
        }
      })
      .catch((err) => {
        if (!annule) {
          setErreur(
            err instanceof Error
              ? err.message
              : "Service indisponible."
          );
        }
      })
      .finally(() => {
        if (!annule) {
          setChargement(false);
        }
      });

    return () => {
      annule = true;
    };
  }, [version]);

 
  function recharger() {
    setChargement(true);
    setErreur(null);
    setVersion((v) => v + 1);
  }

  
  async function annulerReservation(id: number) {
    if (annulation !== null) return;

    setAnnulation(id);
    setErreur(null);

    try {
      const reponse = await fetch(`${API}/reservations/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${jeton()}`,
        },
      });

      if (!reponse.ok) {
        setErreur("Annulation refusée.");
        recharger();
        return;
      }

     
      recharger();

    } catch {
      setErreur("Service indisponible, réessayez plus tard.");
    } finally {
      setAnnulation(null);
    }
  }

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
          {reservations.filter((reservation) => reservation.statut !== "annulee" && reservation.dateDepart >= new Date().toISOString()).sort((a, b) => new Date(b.dateArrivee).getTime() - new Date(a.dateArrivee).getTime())
          .map((reservation) => (
            <li key={reservation.id}>
              <FicheReservation reservation={reservation} />

              {reservation.statut !== "annulee" &&
                reservation.statut !== "confirmee" && (
                  <button
                    type="button"
                    disabled={annulation !== null}
                    onClick={() =>
                      annulerReservation(reservation.id)
                    }
                  >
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
