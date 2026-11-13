import { useState } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import FicheHotel from "./composants/FicheHotel";
import FicheChambre from "./composants/FicheChambre";
("./composants/FicheChambre");

import ListeChambres from "./composants/ListeChambres";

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
  const [chambreSelectionnee, setChambreSelectionnee] = useState(null);
  const chambres = [
    {
      id: 1,
      hotel_id: 1,
      numero: "101",
      categorie: "simple",
      capacite: 1,
      prix_nuit: 69,
      description: "Lit simple, douche, bureau.",
      disponible: true,
    },
    {
      id: 2,
      hotel_id: 1,
      numero: "102",
      categorie: "simple",
      capacite: 1,
      prix_nuit: 69,
      description: "Lit simple, douche, bureau.",
      disponible: true,
    },
    {
      id: 3,
      hotel_id: 1,
      numero: "103",
      categorie: "simple",
      capacite: 1,
      prix_nuit: 69,
      description: "Lit simple, douche, bureau.",
      disponible: true,
    },
    {
      id: 4,
      hotel_id: 1,
      numero: "104",
      categorie: "double",
      capacite: 2,
      prix_nuit: 95,
      description: "Lit double, salle de bain, télévision.",
      disponible: true,
    },
    {
      id: 5,
      hotel_id: 1,
      numero: "105",
      categorie: "double",
      capacite: 2,
      prix_nuit: 95,
      description: "Lit double, salle de bain, télévision.",
      disponible: true,
    },
    {
      id: 6,
      hotel_id: 1,
      numero: "206",
      categorie: "double",
      capacite: 2,
      prix_nuit: 95,
      description: "Lit double, salle de bain, télévision.",
      disponible: true,
    },
    {
      id: 7,
      hotel_id: 1,
      numero: "207",
      categorie: "double",
      capacite: 2,
      prix_nuit: 95,
      description: "Lit double, salle de bain, télévision.",
      disponible: true,
    },
    {
      id: 8,
      hotel_id: 1,
      numero: "208",
      categorie: "double",
      capacite: 2,
      prix_nuit: 95,
      description: "Lit double, salle de bain, télévision.",
      disponible: true,
    },
    {
      id: 9,
      hotel_id: 1,
      numero: "209",
      categorie: "double",
      capacite: 2,
      prix_nuit: 95,
      description: "Lit double, salle de bain, télévision.",
      disponible: true,
    },
    {
      id: 10,
      hotel_id: 1,
      numero: "210",
      categorie: "familiale",
      capacite: 4,
      prix_nuit: 149,
      description: "Deux chambres communicantes, salle de bain, coin salon.",
      disponible: true,
    },
    {
      id: 11,
      hotel_id: 1,
      numero: "211",
      categorie: "familiale",
      capacite: 4,
      prix_nuit: 149,
      description: "Deux chambres communicantes, salle de bain, coin salon.",
      disponible: true,
    },
    {
      id: 12,
      hotel_id: 1,
      numero: "212",
      categorie: "suite",
      capacite: 2,
      prix_nuit: 189,
      description: "Grand lit, baignoire, salon séparé, vue dégagée.",
      disponible: true,
    },
  ];

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Finder</h1>
      <FicheHotel hotel={hotel} />
      <ListeChambres chambres={chambres} onChoix={setChambreSelectionnee} />
      {chambreSelectionnee && (
        <FicheChambre chambre={chambreSelectionnee} hotel={hotel} />
      )}
    </div>
  );
}
export default App;
