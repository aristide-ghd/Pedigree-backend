# 01 — Analyse de l'état actuel (`main`)

## 1. Vue d'ensemble

Le dépôt est un monorepo simple :

```
Pedigree-backend/
├── client/            # Front React (Vite, react-router, axios, MUI, GoJS)
├── server/            # API Express + MongoDB (Mongoose)
├── package.json       # scripts racine (concurrently)
└── docs/              # <- cette documentation
```

Le serveur est une API REST Express classique. Les responsabilités sont **réparties
par « qui consomme l'endpoint »** (`utilisateur`, `administrator`, `utils`, `authorization`,
`treefamily`) et non par **domaine métier** (membre, famille, lien, utilisateur...).

## 2. Structure actuelle du serveur

```
server/
├── app.js                            # point d'entrée (express + DB + routes + listen)
├── config/db.js                      # connexion MongoDB
├── models/
│   ├── family.js
│   ├── lien.js                       # + TYPES_LIENS
│   ├── membre.js
│   └── user/
│       ├── roles.js                  # constantes de rôles/permissions
│       └── user.js
├── dto/                              # schémas de validation Yup
│   ├── addAdminAsMemberDto.js
│   ├── add_familyDto.js
│   ├── addmembreDto.js
│   ├── adduserDto.js
│   └── connexionDto.js
├── middleware/
│   ├── authMiddleware.js
│   ├── family_middleware.js          # entièrement commenté (mort)
│   ├── RoleMiddleware.js
│   └── yup.js
├── controllers/
│   ├── membreController.js           # 444 lignes
│   ├── userController.js             # 180 lignes
│   ├── family_controller.js
│   ├── lienController.js
│   ├── RoleController.js
│   ├── treefamilyControllers.js      # 164 lignes (grosse agrégation)
│   └── protectedRoutesControllers.js # exemple / mort
└── routes/
    ├── administrator.js
    ├── authorization.js
    ├── treefamilyRoutes.js
    ├── utilisateur.js
    └── utils.js
```

## 3. Le problème central : la couche « controller » fait tout

La plupart des contrôleurs mélangent **quatre responsabilités** dans une seule fonction :

1. **Lecture de la requête HTTP** (`req.user`, `req.body`, `req.params`, `req.query`).
2. **Règles métier** (mise en majuscules, vérification de doublons, création de lien...).
3. **Accès direct à la base** (`Membre.find`, `User.findOneAndUpdate`, `Lien.save`...).
4. **Formatage de la réponse HTTP** (`res.status(...).json(...)`), avec les codes et
   messages définis au cas par cas.

### Exemple représentatif — `server/controllers/membreController.js`

```js
const ajouterMembre = async (req, res) => {
  // (1) HTTP
  const idUtilisateur = req.user.identity._id;
  // (3) accès DB direct
  const utilisateur = await User.findOne({ _id: new mongoose.Types.ObjectId(idUtilisateur) });
  // (2) métier : normalisation + détection de doublon
  let { nom, prenom } = req.body;
  nom = nom.toUpperCase();
  const check = await Membre.findOne({ nom, prenom, ... });
  // (3) accès DB
  const nouveauMembre = new Membre(_body);
  await nouveauMembre.save();
  const nouveauLien = new Lien(datalien);
  await nouveauLien.save();
  // (4) HTTP
  res.status(201).json({ Message: "Membre enregistré avec succès" });
};
```

Résultat : impossible de réutiliser la logique depuis un autre point d'entrée
(batch, tâche planifiée, test unitaire...) sans repasser par Express.

### Duplication de logique

`add_admin_as_member`, `add_user_as_member` et `ajouterMembre` sont **quasi identiques**
(mêmes normalisations, même test de doublon, même construction de `_body`, même création
de `Lien`). La duplication rend toute correction risquée : il faut la reporter 3 fois.

### Accès DB éparpillé

Les modèles sont importés et interrogés directement dans :

- `controllers/membreController.js` → `Membre`, `Lien`, `Family`, `User`
- `controllers/userController.js` → `User`, `Family`
- `controllers/family_controller.js` → `Family`
- `controllers/lienController.js` → `Lien`
- `controllers/treefamilyControllers.js` → `Membre`, `User`
- `middleware/RoleMiddleware.js` → `User`
- `dto/addmembreDto.js` et `dto/addAdminAsMemberDto.js` → `models/lien`, `models/user/user`
  (la **validation dépend des modèles** alors qu'elle ne devrait valider qu'un format).

Il n'existe **aucune couche d'accès aux données** centralisée.

## 4. Problèmes détaillés

### 4.1 `app.js` mélange bootstrap et configuration

`server/app.js` connecte la base, monte les middlewares, déclare les routes **et** écoute
le port. On ne peut donc ni démarrer l'app sans ouvrir un port (tests d'intégration),
ni tester la configuration Express isolément.

### 4.2 Routes organisées par consommateur, pas par domaine

| Fichier actuel | Contenu réel |
| --- | --- |
| `routes/utilisateur.js` | membres de l'utilisateur |
| `routes/administrator.js` | membres côté admin |
| `routes/utils.js` | utilisateurs + familles + membres + liens mélangés |
| `routes/authorization.js` | auth **et** création de famille |
| `routes/treefamilyRoutes.js` | arbre généalogique |

Un même domaine (ex. « membre ») est éclaté entre `utilisateur.js`, `administrator.js`
et `utils.js`. À l'inverse, `utils.js` traite 4 domaines différents.

### 4.3 Validation (DTO) mal placée et couplée aux modèles

- Les DTO sont dans `dto/` mais importent les modèles Mongoose :
  `require('../models/lien')`, `require('../models/user/user')`.
- La validation ne devrait dépendre que de constantes (liste des types de lien)
  et jamais du schéma de base.
- `middleware/yup.js` est générique mais nommé « yup », ce qui fuit le détail technique.

### 4.4 Middlewares incohérents

- `middleware/family_middleware.js` : **entièrement commenté** (code mort).
- `middleware/RoleMiddleware.js` importe `User` et `jwt` mais n'utilise que
  `req.user.identity.role` : import inutile.
- `middleware/authMiddleware.js` contient **deux versions** (l'ancienne commentée).
- Noms de fichiers incohérents : `authMiddleware.js` (camelCase + suffixe) vs
  `RoleMiddleware.js` (PascalCase).

### 4.5 Nommage et conventions hétérogènes

- Français / anglais mélangés : `membreController`, `family_controller`, `treefamilyControllers`.
- `snake_case` / `camelCase` mélangés : `add_user_as_member`, `ajouterMembre`, `getTousMembres`.
- Fichiers en `Controllers.js` (pluriel) et `Controller.js` (singulier) côte à côte.
- Modèle `lien.js` exporte à la fois le modèle **et** `TYPES_LIENS` (responsabilités mélangées).

### 4.6 Code mort / commenté

- `protectedRoutesControllers.js` (exemple non branché).
- Grosse partie de `authMiddleware.js`, `user/user.js` (hooks bcrypt commentés),
  `family_middleware.js`, `lienController.js` (fonction commentée).
- Beaucoup de `console.log` commentés.

### 4.7 Failles / incohérences de sécurité et d'API

- Routes sans authentification dans `utils.js` :
  `All-accounts`, `familyList`, `modifier/:email`, `typesDeLien`, `All-Permision`.
- `POST /api/auth/create` (création de famille) est **sans auth**.
- `getTousUtilisateurs` renvoie les utilisateurs **avec `mot_de_passe` hashé**.
- `getAdminInfo` renvoie un `User` complet.
- Codes HTTP hétérogènes (`201` renvoyé pour des lectures, `400` pour des erreurs serveur).
- Messages d'erreur dispersés et non centralisés ; pas de middleware d'erreur global.
- `getMembreParSexe` n'applique **pas** le filtre de famille (fuite de données inter-familles).

### 4.8 Absence de tests et d'outillage

- `npm test` du serveur : `echo "Error: no test specified" && exit 1`.
- Aucun lint / formatter configuré.
- Pas de validation des variables d'environnement au démarrage.

## 5. Côté client (`client/`) — constats rapides

Le client est mieux découpé mais reste à consolider :

- `components/` contient à la fois des **pages** (Login, Register, Home, Profile...)
  et de vrais **composants réutilisables** (ProtectedRoute, RoleBasedRoute...).
  Il y a 20+ fichiers dans un seul dossier plat (jusqu'à 472 lignes).
- `lib/` n'existe pas : les appels axios sont écrits directement dans les pages
  (`axiosInstance.get('/utils/...')`) au lieu de services par domaine.
- `roles/Roles.js` **duplique** exactement `server/models/user/roles.js`
  → source de vérité double.
- Logique métier dans les composants (normalisation, transformations d'arbres...).

Cette documentation se concentre sur le **serveur** (cœur du problème), avec une
section dédiée au client dans `02-architecture-cible.md`.

## 6. Synthèse : ce qui doit changer

| Problème | Conséquence | Couche concernée / cible |
| --- | --- | --- |
| DB dans les controllers | non testable, non réutilisable | `repositories/` (seule couche Mongoose) |
| Métier dans les controllers | duplication, fragile | `services/` + `rules/` + `helpers/` |
| Assemblages ad hoc dans les controllers | logique éparpillée | `builders/` |
| Routes par consommateur | domaine éclaté | `routes/<domaine>.routes.js` |
| DTO couplés aux modèles, Yup | couplage validation/DB | `validators/` (Joi) |
| Bootstrap + app mélangés | pas de tests d'intégration | `server.js` vs `app.js` |
| Pas d'erreur centralisée | réponses incohérentes | `middlewares/error-handler` + `errors/` |
| Code mort / commenté | bruit, confusion | Nettoyage |

La suite → [`02-architecture-cible.md`](./02-architecture-cible.md)
