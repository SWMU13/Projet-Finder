import { BrowserRouter, Routes, Route, Link
} from "react-router-dom";
import Connexion from "./pages/Connexion";
import Inscription from "./pages/Inscription";
import Recherche from "./pages/Recherche";
import Reservation from "./pages/Reservation";
import MesReservations from "./pages/MesReservations";
import Accueil from "./pages/Accueil";
function App() {
  return (
    <BrowserRouter>
      <div style={{ textAlign: "center" }}>
        <h1>Finder</h1>
        <nav>
          <Link to="/recherche">Recherche</Link>
          {" | "}
          <Link to="/mes-reservations">Mes réservations</Link>
          {" | "}
          <Link to="/inscription">Inscription</Link>
          {" | "}
          <Link to="/connexion">Connexion</Link>
        </nav>
        <hr />
        <Routes>
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/recherche" element={<Recherche />} />
          <Route path="/reserver/:id" element={<Reservation />} />
          <Route path="/mes-reservations" element={<MesReservations />} />
          <Route path="/" element={<Accueil />} />
          <Route
            path="*"
            element={
              <>
                <h2>Page introuvable</h2>
                <p>Cette adresse ne correspond à aucune page de Finder.</p>
                <Link to="/recherche">Retour à la recherche</Link>
              </>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
export default App;
