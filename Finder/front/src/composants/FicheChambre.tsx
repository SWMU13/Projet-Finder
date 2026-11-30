
export default function FicheChambre({ chambre, hotel}: {chambre: any;hotel: any;}) {
  return (
    <article>
      <h2>Fiche de la chambre {chambre.id}</h2>
      <p>ID : {chambre.id}</p>
      <p>Numéro : {chambre.numero}</p>
      <p>{chambre.prix_nuit} € par nuit</p>
      <p>Hôtel : {hotel?.nom ?? "Non renseigné"}</p>
      <p>Catégorie : {chambre.categorie}</p>
    </article>
  );
}
