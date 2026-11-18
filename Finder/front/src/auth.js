
let jetonCourant = null;

export const jeton = () => jetonCourant;

export const setJeton = (token) => {
  jetonCourant = token;
};

export const supprimerJeton = () => {
  jetonCourant = null;
};
