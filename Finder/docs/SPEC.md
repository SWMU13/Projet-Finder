# docs/spec.md -- gabarit de départ, à compléter au fil des étapes

# [ ] étape non franchie (normal en cours de route) [~] garde : ne doit

jamais être faux NON MESURABLE : on ne peut pas trancher, à compter à part

# Spec Finder - Sprint 1 [MINIMAL]

Équipe : ... Version : v1 du AAAA-MM-JJ (étape 1)
Règle : relue au début de chaque séance ; chaque amendement est daté dans le
journal.

## Étape 1 - en mémoire

[x] npm run dev démarre sans erreur -> le terminal affiche
l'adresse du serveur
[x] GET /health -> 200, {"ok":true}
[x] Kit chargé une seule fois au démarrage -> readFileSync hors des
routes
[x] GET /hotels -> 200, tableau de 3 hôtels
[x] GET /hotels/:id -> 200 la fiche, ou 404 avec
corps JSON
[x] GET /chambres -> 200, tableau de 32
chambres
[x] GET /chambres/:id -> 200 la fiche, ou 404 avec
corps JSON
[x] req.params.id converti avec Number() -> /hotels/1 répond 200,
/hotels/abc répond 404
[x] .env avec PORT et DATABASE_URL -> le fichier existe, il
n'est pas commité
[x] README.md et api/.env.example -> un camarade démarre sans
poser de question
[x] GET /chambres?prix_max=89 -> 200, 12 chambres ; sans
critère, 32

## Étapes 2 à 8 - déclarées, non franchies

[x] E2 Base MySQL via Prisma : schéma, migration, seed du kit -> tables
visibles dans Adminer
[x] E3 Recherche de chambres disponibles -> GET
/chambres?... filtre
[x] E4 Inscription, connexion JWT 24 h, écritures protégées -> sans
jeton 401, mauvais rôle 403
[x] E5 Validation Zod [ACCEPTABLE] -> corps
invalide 400, jamais 500
[x] E6 Réservations et statuts ->
en_attente, confirmee, refusee, annulee
[x] E7 Documentation Swagger de toutes les routes -> /docs
les affiche toutes
[x] E8 Tests et recette -> npm test
passe, TA-001 à TA-010

## Gardes

[~] Aucun secret dans le dépôt : .env est dans .gitignore
[~] Aucune route ne répond 500 sur un id inconnu ou mal formé
[~] Toute erreur a un corps JSON de la même forme : { "erreur": "..." }

## Non mesurable

NON MESURABLE Temps de réponse de la recherche : pas de jeu de données
assez grand pour trancher

## Journal

AAAA-MM-JJ ... création v1, étape 1

# Spec Finder - Sprint 2 [MINIMAL]

Équipe : ... Version : v1 du AAAA-MM-JJ (étape 1)
Règle : relue au début de chaque séance ; chaque amendement est daté dans le
journal.

## Étapes 1 à 6

[] E1 Le projet Vite et le premier composant

[] E2 La liste, l'état local et la liste vide

[] E3 La page de recherche : formulaire et appel de l'API

[] E4 Pages, navigation, jeton et routes protégées

[] E5 Réserver, annuler, et garder l'écran à jour

[] E6 Migration TypeScript, blocs 1 à 3
