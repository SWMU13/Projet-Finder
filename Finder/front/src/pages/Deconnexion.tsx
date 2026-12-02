
import { useNavigate } from "react-router-dom";
import { supprimerJeton } from "../auth";

type Props = {
  setToken: (token: string | null) => void;
};

export default function Deconnexion({ setToken }: Props) {
  const navigate = useNavigate();

  const handleDeconnexion = () => {
    supprimerJeton();
    setToken(null);
    navigate("/connexion");
  };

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
