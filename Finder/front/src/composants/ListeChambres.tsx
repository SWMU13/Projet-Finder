
interface Props {chambres: any[]; onChoix: (chambre: any) => void;}
export default function ListeChambres({ chambres, onChoix }: Props) {
  return (
    <ul>
      {chambres.map((chambre) => ( <li key={chambre.id}>
        <button  type="button" onClick={() => onChoix(chambre)} >
            Chambre {chambre.id} - {chambre.categorie}
        </button>
        </li>
      ))}
    </ul>
  );
}
