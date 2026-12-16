# MyAgenda — Toumadher Hamada, groupe 4

Agenda personnel pour gérer ses événements, ses tâches et ses réflexions sur téléphone. Les données sont stockées localement dans SQLite.

## Interfaces sur téléphone

Captures fournies par Toumadher Hamada.

### Écran de bienvenue

Get Started ouvre l’inscription et Log In ouvre la connexion.

<img src="captures/mobile-bienvenue.jpeg" alt="Écran de bienvenue dans MyAgenda" width="300">

### Inscription

Le formulaire demande un nom, un courriel, un mot de passe et sa confirmation.

<img src="captures/mobile-inscription.jpeg" alt="Inscription dans MyAgenda" width="300">

### Calendrier

Les vues Month, Week et Day permettent de naviguer. Add Event ouvre le formulaire d’événement.

<img src="captures/mobile-calendrier.jpeg" alt="Calendrier dans MyAgenda" width="300">

### Liste des tâches

Les filtres Today, Upcoming et Completed aident à retrouver les tâches. Deux tâches sur quatre sont cochées dans cette capture.

<img src="captures/mobile-taches.jpeg" alt="Liste des tâches dans MyAgenda" width="300">

### Création d’une tâche

New Task permet de saisir le titre, la priorité, la catégorie et une heure facultative. La liste en arrière-plan affiche trois tâches terminées sur quatre.

<img src="captures/mobile-nouvelle-tache.jpeg" alt="Création d’une tâche dans MyAgenda" width="300">

### Journal

La liste affiche les humeurs et durées de lecture. Les filtres permettent de retrouver les entrées par humeur.

<img src="captures/mobile-journal.jpeg" alt="Journal dans MyAgenda" width="300">

### Création d’une entrée

New Entry ouvre le formulaire avec un choix d’humeur, un titre facultatif et un contenu obligatoire.

<img src="captures/mobile-nouvelle-entree.jpeg" alt="Création d’une entrée dans MyAgenda" width="300">

### Modification du profil

Edit Profile permet de modifier le nom et le courriel du profil local.

## Organisation du projet

Dans l’archive de remise, le code se trouve dans `projet/`. Dans le dépôt, les mêmes dossiers sont à la racine.

| Dossier | Rôle |
| --- | --- |
| `app/` | Routes Expo Router, écrans et navigation par onglets |
| `components/` | Composants réutilisés pour les événements, les tâches et les formulaires |
| `contexts/` | Profil actif, listes en mémoire et date sélectionnée commune |
| `services/` | Initialisation et accès à la base SQLite locale |
| `types/` et `utils/` | Modèles TypeScript et fonctions de manipulation des dates |
| `tests/` | Tests automatisés de date |

## Environnement

Le projet cible Android et iOS avec Expo SDK 58 et React Native 0.88.1. La configuration intègre aussi une cible web. Les commandes de vérification ont été lancées avec Node.js 22.23.3 et npm 10.9.9 sur Ubuntu 24.04.5. Tout éditeur de texte convient. Pour compiler localement, utiliser Android Studio et sa chaîne SDK/JDK pour Android ou macOS et Xcode pour iOS.

## Installation et lancement

Extraire l’archive puis ouvrir un terminal dans le dossier extrait. Si vous travaillez depuis le dépôt, lancez les mêmes commandes directement à sa racine en omettant `cd projet`.

```sh
cd projet
npm install --legacy-peer-deps
npm start
```

L’option npm permet d’installer les dépendances malgré la contrainte React déclarée par la version de Lucide. Avec un Expo Go compatible SDK 58 sur le même réseau, scanner le QR du terminal. Pour un émulateur avec l’outillage natif configuré, lancer `npx expo run:android` ou `npx expo run:ios` pour compiler et installer. Pour tenter la cible navigateur, lancer `npm run web`.

## Jeu de test

1. Calendrier. Ajouter « Révision mobile » aujourd’hui, de 09:00 à 10:00, et vérifier son apparition.
2. Tâches. Ajouter « Relire le rapport », toucher la coche et ouvrir Completed.
3. Journal. Ajouter « Bilan », saisir « La révision est terminée. », choisir Calm, enregistrer et vérifier la durée.
4. Navigation. Choisir demain dans Calendrier, passer dans Tâches et revenir. Vérifier la date et les listes.
5. Cas négatif. Dans le journal, saisir uniquement des espaces, enregistrer et vérifier l’alerte et l’absence d’ajout.
6. Cas négatif. Se déconnecter via le profil, choisir l’inscription et saisir le courriel de démonstration `sarah.jenkins@example.com` avec un nom, un mot de passe fictif d’au moins huit caractères et sa confirmation. Vérifier le refus pour doublon.
7. Persistance. Après sauvegarde sur le profil de démonstration, quitter complètement l’application puis la rouvrir et vérifier l’élément.

Exécuter les tests de date avec `node --test tests/date.test.mjs`. Lancer les vérifications statiques avec `npx expo lint` et `npx tsc --noEmit`.

## Limites

Les données métier n’utilisent aucun serveur. Si Metro est indisponible en développement, le relancer et vérifier le réseau local ou l’émulateur. Les parcours du jeu de test ne nécessitent pas d’autorisation système de notifications ou de calendrier. Les interrupteurs correspondants enregistrent des préférences. En l’absence de téléphone compatible, utiliser un émulateur Android si disponible. Au redémarrage, l’application restaure le profil de démonstration quand il existe. Employer uniquement des données et mots de passe fictifs avec cette version.

La capture web a utilisé temporairement le mode `single` et la configuration WASM et COEP/COOP décrite par Expo SQLite pour le SDK 58. La configuration source est celle du dépôt.
