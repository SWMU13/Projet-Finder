## test

TA-001 authentifie correctement un voyageur OK 2026-10-11 Swan
TA-002 refuse un mauvais mot de passe OK 2026-10-11 Swan
TA-003 récupère la liste des chambres OK 2026-10-11 Swan
TA-004 recherche les chambres avec un prix maximum OK 2026-10-11 Swan
TA-005 refuse la création d'une chambre sans authentification OK 2026-10-11 Swan
TA-006 authentifie un hôtelier OK 2026-10-11 Swan
TA-007 crée puis modifie une chambre OK 2026-10-11 Swan
TA-008 récupère les réservations du voyageur connecté OK 2026-10-11 Swan
TA-009 crée une réservation OK 2026-10-11 Swan
TA-010 supprime la chambre créée précédemment OK 2026-10-11 Swan


TA-006 — Actualisation du statut d'une réservation

Objectif : Vérifier que le statut d'une réservation est actualisé sans rechargement manuel de la page.

Préconditions :

Un voyageur possède une réservation.
Un hôtelier possède la chambre concernée.
Le voyageur est connecté et affiche « Mes réservations ».

Étapes :

Connecter le voyageur et ouvrir « Mes réservations ».
Laisser la page ouverte.
Connecter l'hôtelier dans une autre session.
Modifier le statut de la réservation depuis l'espace hôtelier.
Revenir sur la page du voyageur.
Vérifier le comportement de la page lors du retour ou du prochain chargement.

Résultat attendu :

Lorsque le voyageur revient sur la page, une nouvelle requête GET /reservations/mine est exécutée.
Le statut affiché correspond à celui enregistré dans la base de données.
Aucune actualisation manuelle avec F5 n'est nécessaire après le retour sur la page.

Résultat : À compléter après exécution du test.

Statut : À tester.