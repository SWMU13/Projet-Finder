ADR 0002 — Rafraîchissement des réservations par le client
1. Contexte

Lorsqu'un hôtelier modifie le statut d'une réservation, la page « Mes réservations » du voyageur ne se met pas automatiquement à jour si elle est déjà ouverte.

En effet, React n'écoute pas automatiquement les changements effectués dans la base de données.

Le client tire les données du serveur : c'est le client qui effectue les requêtes HTTP, le serveur ne pousse pas spontanément les modifications vers la page.

Le test d'acceptation TA-006 passe lorsque le voyageur revient sur la page, car un nouveau chargement des réservations est alors effectué.

Le problème concerne donc une page restée ouverte pendant qu'un autre utilisateur modifie les données.

2. Décision retenue

Nous retenons la stratégie 1 du chapitre React, §1.5 : recharger les données après une action réussie.

Dans le composant MesReservations.tsx, un compteur version est créé avec useState.

Le useEffect dépend de ce compteur et effectue la requête GET /reservations/mine.

Après une annulation, le compteur est incrémenté avec setVersion(v => v + 1). React relance alors automatiquement l'effet et récupère les nouvelles données du serveur.

L'appel GET reste écrit à un seul endroit, dans le useEffect.

En cas de refus de l'API, la liste est également redemandée afin que l'affichage corresponde à l'état réel du serveur. Un message d'erreur est affiché au-dessus de la liste.

3. Conséquences
La liste des réservations est actualisée sans rechargement manuel de la page.
Une réservation annulée reste présente en base de données avec le statut annulee.
Le bouton « Annuler » disparaît après une annulation réussie.
En cas de refus, le message d'erreur est affiché et la liste est actualisée.
En cas d'indisponibilité de l'API, un message d'erreur apparaît et les données affichées ne sont pas modifiées.
Le système reste simple et ne nécessite pas de communication permanente avec le serveur.
4. Autres stratégies écartées

Trois autres stratégies ont été écartées :

Stratégie 2 — Actualisation périodique (polling)

Le navigateur interrogerait régulièrement le serveur pour rechercher les changements. Cette solution entraîne des requêtes répétées même lorsqu'aucune donnée ne change.

Stratégie 3 — Communication WebSocket ou Server-Sent Events

Le serveur pourrait notifier directement le navigateur lorsqu'une réservation change de statut. Cette solution nécessite une infrastructure de communication supplémentaire.

Stratégie 4 — Actualisation manuelle

L'utilisateur devrait actualiser lui-même la page pour voir les changements. Cette solution n'offre pas une mise à jour automatique après une action et dégrade l'expérience utilisateur.

La stratégie 1 est donc retenue car elle répond au besoin avec peu de complexité et réutilise les mécanismes React déjà étudiés.