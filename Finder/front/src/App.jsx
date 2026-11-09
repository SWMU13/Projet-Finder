import { useState } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import FicheHotel from "./composants/FicheHotel";
import FicheChambre from "./composants/FicheChambre";
("./composants/FicheChambre");

const hotel = {
  nom: "Hôtel de France",
  adresse: "123 Rue de la Paix",
  ville: "Paris",
  codePostal: "75001",
  description: "Un hôtel charmant au cœur de la ville.",
};

const chambre = {
  numero: 101,
  nom: "Chambre Double",
  prixParNuit: 150,
  categorie: "Standard",
};

function App() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Finder</h1>
      <FicheHotel hotel={hotel} />
      <FicheChambre chambre={chambre} hotel={hotel} />
    </div>
  );
}
export default App;
