
interface Props {chambres: any[]; onChoix: (chambre: any) => void;}
export default function ListeChambres({ chambres, onChoix }: Props) {
  return (
 <div className="liste-chambres">
      {chambres.map((chambre) => (
        <div className="chambre-card" key={chambre.id}>
          <h3>Chambre {chambre.id}</h3>

          <p>Catégorie : {chambre.categorie}</p>
          <p>Capacité : {chambre.capacite} personne(s)</p>
          <p>Prix : {chambre.prixNuit} €</p>

          <button onClick={() => onChoix(chambre)}>
            Voir détails
          </button>
        </div>
      ))}
    </div>);
}