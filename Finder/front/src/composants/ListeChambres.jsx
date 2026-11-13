export default function ListeChambres({ chambres, onChoix }) {
  return (
    <ul>
      {chambres.map((chambre) => (
        <li key={chambre.id} onClick={() => onChoix(chambre)}>
          Chambre {chambre.id} - {chambre.categorie}
        </li>
      ))}
    </ul>
  );
}
