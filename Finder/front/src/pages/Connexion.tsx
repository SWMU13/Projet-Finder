
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../config";
import { setJeton } from "../auth";
import type { FormEvent } from "react";

type Props = {
  setToken: (token: string | null) => void;
};



export default function Connexion({ setToken }: Props) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const navigate = useNavigate();

  
async function connecter(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setChargement(true);
  setErreur(null);
  
  try {
    const reponse = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        motDePasse,
      }),
    });

    const data = await reponse.json();

    if (!reponse.ok) {
      throw new Error(data.erreur || "Identifiants invalides");
    }

    if (!data.token) {
      throw new Error("Jeton non reçu.");
    }

    setJeton(data.token);

    setToken(data.token);

    navigate("/recherche");

  } catch (err: unknown) {
    setErreur(
      err instanceof Error
        ? err.message
        : "Service indisponible."
    );
  } finally {
    setChargement(false);
  }
}


  return (
    <div>
      <h2>Connexion</h2>

      <form onSubmit={connecter}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Mot de passe</label>
          <input
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={chargement}>
          {chargement ? "Connexion..." : "Se connecter"}
        </button>
      </form>

      {erreur && (
        <p role="alert" style={{ color: "red" }}>
          {erreur}
        </p>
      )}
    </div>
  );
}
