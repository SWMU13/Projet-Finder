
export default function FicheReservation({
  reservation,
}: {
  reservation: any;
}) {
  return (
    <article>
      <h2>
        Chambre {reservation.chambre.numero} (
        {reservation.chambre.hotel?.nom ?? "Non renseigné"})
      </h2>

      <p>
        Date d'arrivée :{" "}
        {new Date(reservation.dateArrivee).toLocaleDateString("fr-FR")}
      </p>

      <p>
        Date de départ :{" "}
        {new Date(reservation.dateDepart).toLocaleDateString("fr-FR")}
      </p>

      <p>Personnes : {reservation.nbPersonnes}</p>

      <p>Prix : {reservation.chambre.prixNuit} € par nuit</p>

      <p>Catégorie : {reservation.chambre.categorie}</p>

      <p>Statut : {reservation.statut}</p>
    </article>
  );
}
