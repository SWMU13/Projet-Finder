# 0001 - Séparer le front-end de l'API

Date : 2026-10-14
Statut : acceptée

## Contexte

Le projet Finder possède une API dans le dossier api/.
Il faut ajouter une interface utilisateur React sans mélanger les deux parties.

## Décision

Créer un projet React avec Vite dans un dossier front/ indépendant de api/.

## Alternatives écartées

- Placer React dans api/ : mélange des responsabilités.
- Utiliser un seul projet : séparation moins claire entre front et back.

## Conséquences

Le front et l'API ont leurs propres dépendances et commandes.
Le front communiquera avec l'API via l'adresse définie dans config.js.
