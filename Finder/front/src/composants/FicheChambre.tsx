
export default function FicheChambre({ chambre, hotel}: {chambre: any;hotel: any;}) {
  return (
    <article>
      <h2>Fiche de la chambre {chambre.id}</h2>
      <p>ID : {chambre.id}</p>
      <p>Numéro : {chambre.numero}</p>
      <p>{chambre.prixNuit} € par nuit</p>
      <p>Hôtel : {hotel ? `${hotel.numero} ${hotel.nom}` : "Non renseigné"}</p>
      <p>Catégorie : {chambre.categorie}</p>
    </article>
  );
}
