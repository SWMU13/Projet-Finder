import { useParams } from "react-router-dom";

export default function Reservation() {

  const { id } = useParams();

  return (
    <div>
      <h2>Réserver une chambre</h2>
      <p>Identifiant de la chambre : {id}</p>
    </div>
  );
}