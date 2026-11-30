export default function FicheHotel({ hotel } : { hotel: any }) {
  return (
    <article>
      <h2>{hotel.nom}</h2>
      <p>{hotel.numero}</p>
      <p>{hotel.adresse}</p>
      <h3>{hotel.ville}</h3>
      <h3>{hotel.codePostal}</h3>
      <p>{hotel.description}</p>
    </article>
  );
}
