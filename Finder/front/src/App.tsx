import { BrowserRouter, Routes, Route, Link
} from "react-router-dom";
import Connexion from "./pages/Connexion";
import Inscription from "./pages/Inscription";
import Recherche from "./pages/Recherche";
import Reservation from "./pages/Reservation";
import MesReservations from "./pages/MesReservations";
import Accueil from "./pages/Accueil";
import RouteProtegee from "./composants/RouteProtegee";
import { jeton } from "./auth";
import Deconnexion from "./pages/Deconnexion";
import { useState } from "react";
function App() {
  const [token, setToken] = useState<string | null>(jeton());
  return (
    <BrowserRouter>
      <div style={{ textAlign: "center" }}>
        <h1>Finder</h1>
        <nav>
          <Link to="/recherche">Recherche</Link>
          {" | "}
          <Link to="/mes-reservations">Mes réservations</Link>
           
          
          {!token ?  ( 
           <Link to="/inscription">|  Inscription</Link>
          ) : null}
          {" | "}
          {!token ?  (
            <Link to="/connexion">Connexion</Link>
          ) : (
            <Link to="/deconnexion">Deconnexion</Link>
          )}
         
       
        </nav>
        <hr />
        <Routes>
            <Route path="/connexion" element={<Connexion   setToken={setToken}   />} />
          <Route path="/deconnexion" element={<Deconnexion setToken={setToken} />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/recherche" element={<Recherche />} />
         <Route path="/reserver/:id" element={ <RouteProtegee>   <Reservation /> </RouteProtegee> }/>
          <Route path="/mes-reservations" element={<RouteProtegee><MesReservations /></RouteProtegee>} />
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
