
export default function FicheReservation({ reservation }: { reservation: any }) {
  return (
    <article>
      <h2>Fiche de la chambre {reservation.chambre.id}</h2>
      <p>ID : {reservation.chambre.id}</p>
      <p>Numéro : {reservation.chambre.numero}</p>
      <p>{reservation.chambre.prix_nuit} € par nuit</p>
      <p>Hôtel : {reservation.hotel?.nom ?? "Non renseigné"}</p>
      <p>Catégorie : {reservation.chambre.categorie}</p>
    </article>
  );
}
