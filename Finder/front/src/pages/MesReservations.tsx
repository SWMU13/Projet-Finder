
import { useEffect, useState } from "react";
import { API } from "../config";
import { jeton } from "../auth";

interface Reservation {id: number;chambre: { id: number; numero: string | number; categorie: string; prix_nuit: number; hotel?: {   nom: string; };
  };
}

export default function MesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    async function chargerReservations() {
      try { const reponse = await fetch(`${API}/reservations/mine`, {
          method: "GET",
          headers: {  Authorization: `Bearer ${jeton()}`,   },  });
        if (!reponse.ok) {  throw new Error("Impossible de charger vos réservations."); }
        const donnees = await reponse.json();
        setReservations(donnees); } catch (err) {
        setErreur( err instanceof Error   ? err.message  : "Erreur serveur." );
      } finally { setChargement(false);  } }
    chargerReservations();
  }, []);

  if (chargement) { return <p>Chargement de vos réservations...</p>; }
  if (erreur) { return <p role="alert">{erreur}</p>;}
  return (
    <div>
      <h1>Mes réservations</h1>
      {reservations.length === 0 ? (
        <p>Vous n'avez aucune réservation pour le moment.</p>
      ) : (
        <ul>
          {reservations.map((reservation) => (
            <li key={reservation.id}>
              <article>
                <h2>Réservation n° {reservation.id}</h2>

                <p>
                  Hôtel : {reservation.chambre.hotel?.nom ?? "Non renseigné"}
                </p>

                <p>
                  Chambre : {reservation.chambre.numero}
                </p>

                <p>
                  Catégorie : {reservation.chambre.categorie}
                </p>

                <p>
                  Prix par nuit : {reservation.chambre.prix_nuit} €
                </p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
