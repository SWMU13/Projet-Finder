
import FicheHotel from "./composants/FicheHotel";
import Recherche from "./pages/Recherche";

const hotel = {
  nom: "Hôtel de France",
  adresse: "123 Rue de la Paix",
  ville: "Paris",
  codePostal: "75001",
  description: "Un hôtel charmant au cœur de la ville.",
  numero: "1",
};

function App() {
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Finder</h1>
      <Recherche hotel={hotel} />
    </div>
  );
}

export default App;
