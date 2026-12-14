
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { API } from "../config";
import { Link } from "react-router-dom";
import ListeChambres from "../composants/ListeChambres";
import FicheChambre from "../composants/FicheChambre";
import FicheHotel from "../composants/FicheHotel";
///////////////////////////////////////////////////Interface Objects//////////////////////////////////////////////////////////
interface Criteres { hotel: string; date_debut: string; date_fin: string; capacite: string; prix_max: string; categorie: string;}
interface Chambre { id: number; [key: string]: unknown;}
interface Hotel {id: number;[key: string]: unknown;}
export default function Recherche() {
  ///////////////////////////////////Variables d'état////////////////////////////////////////////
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
 
  // useEffect permet d'exécuter du code après le rendu du composant, // ici pour effectuer la recherche de chambres en fonction des critères valides
useEffect(() => {
  let annule = false;
  const params = new URLSearchParams();
  for (const [cle, valeur] of Object.entries(valides)) {
    if (valeur !== "") {
      params.set(cle, valeur);
    }
  }
  // on effectue la requête fetch pour récupérer les chambres correspondant aux critères valides
  const q = params.toString();
  // on gère la réponse de l'API
  fetch(`${API}/chambres${q ? "?" + q : ""}`)
    .then(r => {
      // on vérifie si la réponse est correcte
      if (!r.ok) {
        throw new Error(`HTTP ${r.status}`);
      }
      // on récupère les données de la réponse
      return r.json();
    })
    // on met à jour le state des chambres si la requête est réussie
    .then((data: Chambre[]) => {
      if (!annule) {
        // on met à jour le state des chambres avec les données reçues
        setChambres(data);
        setErreur(null);
      }
    })
    // on gère les erreurs si la requête échoue
    .catch(() => {
      if (!annule) {
        setErreur("Service indisponible, réessayez plus tard.");
      }
    })
    // cette partie s'exécute toujours à la fin, que la requête ait réussi ou échoué
    .finally(() => {
      if (!annule) {
        setChargement(false);
      }
    });
    // on retourne une fonction de nettoyage qui sera appelée si le composant est démonté avant la fin de la requête
  return () => {
    annule = true;
  };
},// on exécute ce useEffect à chaque fois que les critères valides ou la version changent
 [valides, version]);

// useEffect pour charger les informations de l'hôtel sélectionné si un hôtel est choisi et validé
  useEffect(() => {if (!valides.hotel) /* Vérifie si un hôtel a été sélectionné et validé*/{setHotelSelectionne(null); return; }   // Aucun hôtel sélectionné : on remet le state à null
    let annule = false; // Variable permettant d'ignorer une ancienne requête
    fetch(`${API}/hotels/${encodeURIComponent(valides.hotel)}`)
      .then(r => { if (!r.ok) {throw new Error(`HTTP ${r.status}`); } return r.json();}) // Si le serveur retourne une erreur HTTP (404, 500...)
       // Deuxième étape : on récupère les données de l'hôtel
      .then((data: Hotel) => {if (!annule) {setHotelSelectionne(data); setErreurHotel(null); }})
       // Gestion des erreurs si la requête échoue
        .catch(() => { if (!annule) {  setHotelSelectionne(null);  setErreurHotel("Hôtel introuvable ou service indisponible."); } })
         // Cette partie s'exécute toujours à la fin :
        // que la requête ait réussi ou échoué
      .finally(() => { if (!annule) { setChargementHotel(false); }});
    return () => {annule = true; };}, [valides, version]);


    // Fonction pour gérer les changements dans les champs du formulaire de recherche
  function changer(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>)
   {const { name, value } = e.target;setCriteres(prev => ({...prev,  [name]: value }));}
   // Fonction pour gérer la soumission du formulaire de recherche
  function rechercher(e: FormEvent<HTMLFormElement>) { e.preventDefault();setChargement(true); setErreur(null);
    // on met à jour les critères valides avec les critères saisis dans le formulaire
    if (criteres.hotel !== "") { setChargementHotel(true);setErreurHotel(null);} 
    // si aucun hôtel n'est sélectionné, on remet le state de l'hôtel sélectionné à null et on réinitialise les messages d'erreur
    else { setChargementHotel(false); setErreurHotel(null); setHotelSelectionne(null);}
    // on met à jour les critères valides et on incrémente la version pour déclencher le useEffect de recherche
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



