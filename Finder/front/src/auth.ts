
let jetonCourant: string | null = null;

export const jeton = (): string | null => jetonCourant;

export const setJeton = (t: string | null): void => {
  jetonCourant = t;
};

export const supprimerJeton = (): void => {
  jetonCourant = null;
};
