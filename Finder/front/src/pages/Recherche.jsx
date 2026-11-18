
import { useEffect, useState } from "react";
import { API } from "../config";

import ListeChambres from "../composants/ListeChambres";
import FicheChambre from "../composants/FicheChambre";
import FicheHotel from "../composants/FicheHotel";

export default function Recherche() {

  const [criteres, setCriteres] = useState({ hotel: "", date_debut: "", date_fin: "", capacite: "", prix_max: "",  categorie: "" });
  const [valides, setValides] = useState({});
  const [version, setVersion] = useState(0);
  const [chambres, setChambres] = useState([]);
  const [chambreSelectionnee, setChambreSelectionnee] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [hotelSelectionne, setHotelSelectionne] = useState(null);
  const [chargementHotel, setChargementHotel] = useState(false);
  const [erreurHotel, setErreurHotel] = useState(null);

  useEffect(() => {
    let annule = false;
    const params = new URLSearchParams();
    for (const [cle, valeur] of Object.entries(valides)) {
      if (valeur !== "") {  params.set(cle, valeur); } }
    const q = params.toString();
    fetch(`${API}/chambres${q ? "?" + q : ""}`)
      .then(r => {
        if (!r.ok) {throw new Error(`HTTP ${r.status}`); }
        return r.json(); })
      .then(data => {
        if (!annule) { setChambres(data);  setChambreSelectionnee(null); }})
      .catch(() => {
        if (!annule) { setErreur("Service indisponible, réessayez plus tard."); }})
      .finally(() => { if (!annule) { setChargement(false); } });
    return () => {annule = true;};
  }, [valides, version]);

useEffect(() => {
  if (!valides.hotel) {setHotelSelectionne(null);
     return;}
  let annule = false;
  fetch(`${API}/hotels/${valides.hotel}`)
    .then(r => {if (!r.ok) {throw new Error(`HTTP ${r.status}`);  }
        return r.json();})
    .then(data => {  if (!annule) { setHotelSelectionne(data);  setErreurHotel(null);} })
    .catch(() => { if (!annule) { setHotelSelectionne(null);   
         setErreurHotel("Hôtel introuvable ou service indisponible.");  }  })
    .finally(() => {  if (!annule) {    setChargementHotel(false);   } });
  return () => {annule = true;};
}, [valides, version]);

  function changer(e) { setCriteres({  ...criteres,  [e.target.name]: e.target.value }); }
 function rechercher(e) { e.preventDefault(); setChargement(true); setErreur(null);
  if (criteres.hotel !== "") { setChargementHotel(true); setErreurHotel(null);}
 else{ setChargementHotel(false); setErreurHotel(null); setHotelSelectionne(null);}
  setValides({ ...criteres });
  setVersion(v => v + 1);}
  return (
    <div>
      <h2>Rechercher une chambre</h2>
      <form onSubmit={rechercher}>
        <input  type="number"  name="hotel"   placeholder="Hôtel"  value={criteres.hotel}  onChange={changer}  />
        <input    type="date"  name="date_debut"   value={criteres.date_debut}  onChange={changer}  />
        <input    type="date"   name="date_fin"   value={criteres.date_fin}   onChange={changer} />
        <input   type="number"  name="capacite"   placeholder="Personnes"   value={criteres.capacite}   onChange={changer}  />
        <input   type="number"  name="prix_max" placeholder="Prix maximum"  value={criteres.prix_max}  onChange={changer} />
        <select  name="categorie"  value={criteres.categorie}  onChange={changer} >
          <option value="">Toutes les catégories</option>
          <option value="simple">Simple</option>
          <option value="double">Double</option>
          <option value="familiale">Familiale</option>
          <option value="suite">Suite</option>
        </select>
        <button type="submit">  Rechercher</button>
     </form>

{chargementHotel && (<p>Chargement de l'hôtel...</p>)}
{erreurHotel && (<p role="alert" style={{ color: "red" }}> {erreurHotel} </p>)}
{hotelSelectionne && ( <FicheHotel hotel={hotelSelectionne} />)}
      <hr />
      {chargement && ( <p>Chargement...</p> )}
      {erreur && (  <p role="alert" style={{ color: "red" }}>  {erreur} </p>  )}
      {!chargement && !erreur && ( 
        <> <h3>Résultats : {chambres.length} chambre(s)</h3>
          <button
            type="button"
            onClick={() => setChambreSelectionnee(null)}>
            Fermer
          </button><ListeChambres  chambres={chambres}   onChoix={setChambreSelectionnee}   />
          {chambreSelectionnee && (  <FicheChambre  chambre={chambreSelectionnee}  hotel={hotelSelectionne} /> )} </>  )}
    </div>
  );
}
