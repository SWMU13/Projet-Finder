
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../config";
import { setJeton } from "../auth";
import type { FormEvent } from "react";


export default function Deconnexion() {
  return (
    <div>
      <h2>Deconnexion</h2>
      <p>Page de deconnexion Finder</p>
    </div>
  );
}