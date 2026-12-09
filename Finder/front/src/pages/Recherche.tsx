
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { API } from "../config";
import { Link } from "react-router-dom";
import ListeChambres from "../composants/ListeChambres";
import FicheChambre from "../composants/FicheChambre";
import FicheHotel from "../composants/FicheHotel";

interface Criteres { hotel: string; date_debut: string; date_fin: string; capacite: string; prix_max: string; categorie: string;}
interface Chambre { id: number; [key: string]: unknown;}
interface Hotel {id: number;[key: string]: unknown;}
export default function Recherche() {
  const [criteres, setCriteres] = useState<Criteres>({hotel: "", date_debut: "", date_fin: "",capacite: "", prix_max: "", categorie: ""});
  const [valides, setValides] = useState<Criteres>({hotel: "",date_debut: "", date_fin: "", capacite: "", prix_max: "", categorie: "" });
  const [version, setVersion] = useState(0);
  const [chambres, setChambres] = useState<Chambre[]>([]);
  const [chambreSelectionnee, setChambreSelectionnee] =useState<Chambre | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [hotelSelectionne, setHotelSelectionne] = useState<Hotel | null>(null);
  const [chargementHotel, setChargementHotel] = useState(false);
  const [erreurHotel, setErreurHotel] = useState<string | null>(null);
 
  
useEffect(() => {
  let annule = false;
  const params = new URLSearchParams();
  for (const [cle, valeur] of Object.entries(valides)) {
    if (valeur !== "") {
      params.set(cle, valeur);
    }
  }
  const q = params.toString();
  fetch(`${API}/chambres${q ? "?" + q : ""}`)
    .then(r => {
      if (!r.ok) {
        throw new Error(`HTTP ${r.status}`);
      }
      return r.json();
    })
    .then((data: Chambre[]) => {
      if (!annule) {
        setChambres(data);
        setErreur(null);
      }
    })
    .catch(() => {
      if (!annule) {
        setErreur("Service indisponible, réessayez plus tard.");
      }
    })
    .finally(() => {
      if (!annule) {
        setChargement(false);
      }
    });
  return () => {
    annule = true;
  };
}, [valides, version]);


  useEffect(() => {if (!valides.hotel) {setHotelSelectionne(null); return; }
    let annule = false;
    fetch(`${API}/hotels/${encodeURIComponent(valides.hotel)}`)
      .then(r => { if (!r.ok) {throw new Error(`HTTP ${r.status}`); } return r.json();})
      .then((data: Hotel) => {if (!annule) {setHotelSelectionne(data); setErreurHotel(null); }})
      .catch(() => { if (!annule) {  setHotelSelectionne(null);  setErreurHotel("Hôtel introuvable ou service indisponible."); } })
      .finally(() => { if (!annule) { setChargementHotel(false); }});
    return () => {annule = true; };}, [valides, version]);

  function changer(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>)
   {const { name, value } = e.target;setCriteres(prev => ({...prev,  [name]: value }));}
  function rechercher(e: FormEvent<HTMLFormElement>) { e.preventDefault();setChargement(true); setErreur(null);
    if (criteres.hotel !== "") { setChargementHotel(true);setErreurHotel(null);} 
    else { setChargementHotel(false); setErreurHotel(null); setHotelSelectionne(null);}
    setValides({ ...criteres }); setVersion(v => v + 1); }
 
return (
  <div>
    <h2>Rechercher une chambre</h2>
    <form onSubmit={rechercher} className="form-recherche">
      <input type="number"  name="hotel"   placeholder="Hôtel"   value={criteres.hotel}   onChange={changer}  />
      <input   type="date"    name="date_debut"    value={criteres.date_debut}   onChange={changer}   />
      <input   type="date"    name="date_fin"   value={criteres.date_fin}   onChange={changer}   />
      <input   type="number"  name="capacite"  placeholder="Personnes"   value={criteres.capacite}   onChange={changer}  />
      <input   type="number"   name="prix_max"   placeholder="Prix maximum"   value={criteres.prix_max}   onChange={changer}  />
      <select   name="categorie"   value={criteres.categorie}  onChange={changer}   >
        <option value="">Toutes les catégories</option>
        <option value="simple">Simple</option>
        <option value="double">Double</option>
        <option value="familiale">Familiale</option>
        <option value="suite">Suite</option>
      </select>
      <button type="submit">Rechercher</button>
    </form>
   
{chargementHotel && (
  <p className="message-chargement">
    Chargement de l'hôtel...
  </p>
)}

{erreurHotel && (
  <p className="message-erreur" role="alert">
    {erreurHotel}
  </p>
)}

{hotelSelectionne && (
  <div className="section-hotel">
    <FicheHotel hotel={hotelSelectionne} />
  </div>
)}

<hr />

{chargement && (
  <p className="message-chargement">Chargement...</p>
)}

{erreur && (
  <p className="message-erreur" role="alert">
    {erreur}
  </p>
)}

{!chargement && !erreur && (
  <section className="section-resultats">

    <h3>Résultats : {chambres.length} chambre(s)</h3>

    <ListeChambres
      chambres={chambres}
      onChoix={setChambreSelectionnee}
    />

  
{chambreSelectionnee && (
  <div className="modal-overlay">
    <div className="modal-details">

      <button
        className="modal-fermer"
        type="button"
        onClick={() => setChambreSelectionnee(null)}
      >
        ×
      </button>

      <FicheChambre
        chambre={chambreSelectionnee}
        hotel={hotelSelectionne}
      />

      <Link
        className="btn-reserver"
        to={`/reserver/${chambreSelectionnee.id}`}
      >
        Réserver cette chambre
      </Link>

    </div>
  </div>
)}


  </section>

  )}
  </div>
);
}



