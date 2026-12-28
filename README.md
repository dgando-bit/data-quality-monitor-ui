# Data Quality Monitor UI

Interface web de la plateforme Data Quality Monitor.

## Présentation du projet

Data Quality Monitor UI est l'interface utilisateur de la plateforme Data Quality Monitor.

Elle permet d'importer des fichiers CSV, d'explorer les profils statistiques des datasets, de visualiser les indicateurs de qualité des données et de consulter l'historique des analyses.

L'application communique avec le backend Data Quality Monitor via une API REST.

## Fonctionnalités

### Tableau de bord
- Visualisation des statistiques globales.
- Nombre de datasets importés.
- Nombre de rapports de qualité générés.
- Score moyen de qualité.
- Consultation des derniers datasets importés.

### Gestion des datasets
- Import de fichiers CSV.
- Liste des datasets disponibles.
- Consultation du détail d'un dataset.

### Profilage des données
- Visualisation des types de données par colonne.
- Consultation des valeurs manquantes et distinctes.
- Affichage des statistiques descriptives numériques.

### Analyse de la qualité
- Visualisation des valeurs manquantes.
- Détection des doublons.
- Détection des valeurs aberrantes.
- Visualisation du score global de qualité.

### Historique des analyses
- Consultation des analyses précédentes.
- Sélection d'un rapport historique.
- Visualisation des résultats associés.

### Export
- Téléchargement des rapports de qualité au format JSON.

## Stack technique

| Domaine | Technologies |
|---|---|
| Framework | Vue 3 |
| Langage | TypeScript |
| Outil de build | Vite |
| Styles | Tailwind CSS |
| Routage | Vue Router |
| Client HTTP | Axios |
| Visualisation des données | Chart.js |
| Tests | Vitest, Vue Test Utils |

## Structure de l'application

```text
src/
├── assets/
├── components/
│   ├── layout/
│   └── ui/
├── router/
│   └── index.ts
├── services/
│   ├── api.ts
│   ├── datasets.ts
│   ├── profiling.ts
│   ├── quality.ts
│   └── exports.ts
├── types/
├── views/
│   ├── DashboardView.vue
│   ├── DatasetsView.vue
│   ├── DatasetDetailView.vue
│   └── QualityReportsView.vue
├── App.vue
├── main.ts
└── style.css
```

## Installation et démarrage

### Prérequis

- Node.js
- pnpm
- Backend Data Quality Monitor démarré

### 1. Cloner le dépôt

```bash
git clone git@github.com:dgando-bit/data-quality-monitor-ui.git
cd data-quality-monitor-ui
```

### 2. Installer les dépendances

```bash
pnpm install
```

### 3. Configurer l'URL de l'API

Créer un fichier `.env.development` :

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Vérifier que le backend est démarré avant de lancer le frontend.

### 4. Démarrer le serveur de développement

```bash
pnpm dev
```

L'application est accessible à l'adresse :

`http://localhost:5173`

## Pages de l'application

| Route | Description |
|---|---|
| `/` | Tableau de bord |
| `/datasets` | Gestion et import des datasets |
| `/datasets/:id` | Profilage et analyse d'un dataset |
| `/quality-reports` | Consultation des derniers rapports de qualité |

## Intégration avec le backend

Le frontend communique avec le backend à travers Axios.

L'URL de base de l'API est configurable via la variable d'environnement `VITE_API_BASE_URL`.

Principaux modules de services :

- `datasets.ts` : gestion et import des datasets.
- `profiling.ts` : récupération des profils statistiques.
- `quality.ts` : lancement des analyses et consultation des rapports.
- `exports.ts` : téléchargement des rapports au format JSON.

## Commandes de développement

Démarrer le serveur de développement :

```bash
pnpm dev
```

Construire l'application pour la production :

```bash
pnpm build
```

Prévisualiser le build de production :

```bash
pnpm preview
```

## Évolutions envisagées

- [x] Tableau de bord
- [x] Interface d'import des fichiers CSV
- [x] Visualisation du profilage des datasets
- [x] Visualisation des analyses de qualité
- [x] Consultation de l'historique des analyses
- [x] Export des rapports au format JSON
- [ ] Amélioration des filtres et de la pagination
- [ ] Optimisation de la navigation responsive
- [ ] Ajout de visualisations complémentaires

## Dépôt associé

API Backend : [data-quality-monitor-api](https://github.com/dgando-bit/data-quality-monitor-api)

## Auteur

**Destin Gando**

Software Engineering | Data Engineering | AI
