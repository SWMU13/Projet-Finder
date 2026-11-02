export default function FicheChambre({ chambre, hotel }) {
  return (
    <article>
      <h2>{chambre.nom}</h2>
      <p>ID: {chambre.numero}</p>
      <p>{chambre.prixParNuit} € par nuit</p>
      <p>Hôtel:{hotel.nom}</p>
      <p>Catégorie: {chambre.categorie}</p>
    </article>
  );
}
