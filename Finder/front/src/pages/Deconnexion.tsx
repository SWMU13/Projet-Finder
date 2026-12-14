
import { useNavigate } from "react-router-dom";
import { supprimerJeton } from "../auth";
// Définition du type Props pour le composant Deconnexion
type Props = {
  setToken: (token: string | null) => void;
};
// Composant Deconnexion pour gérer la déconnexion de l'utilisateur
export default function Deconnexion({ setToken }: Props) {
  const navigate = useNavigate();
// Fonction pour gérer la déconnexion de l'utilisateur
  const handleDeconnexion = () => {
    supprimerJeton();
    setToken(null);
    navigate("/connexion");
  };
// Rendu du composant Deconnexion
  return (
    <div>
      <h2>Déconnexion</h2>
      <p>Page de déconnexion Finder</p>
      <button onClick={handleDeconnexion}>
        Se déconnecter
      </button>
    </div>
  );
}
