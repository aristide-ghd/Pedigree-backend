# 02 — Architecture cible (par couche technique)

Architecture en couches **package-by-layer**, inspirée du *Service Layer pattern* de
Martin Fowler. Chaque dossier est une **couche technique** avec une responsabilité unique.

> **Ce que ce projet n'est pas** : ce n'est pas de la Clean, Onion ou Hexagonal
> Architecture au sens strict. Les dépendances ne sont pas inversées par des ports/interfaces ;
> `service → repository` pointe directement vers une couche concrète. C'est du *layered*
> classique, volontairement simple.

## Adaptations à la stack réelle

La description générale parle de Prisma/PostgreSQL et Joi. Pour ce dépôt :

- **Mongoose / MongoDB** à la place de Prisma. Les `repositories/` sont la seule couche
  qui importe un modèle Mongoose ; les `views/` sont des objets de projection `select`.
- **Joi** pour `validators/` (Yup sera retiré progressivement).
- L'entrée applicative est séparée : `src/app.js` (configuration Express, testable) et
  `server.js` à la racine (bootstrap : connexion DB + `listen`), `src/app.js` (config Express).

## Couches et responsabilités

| Dossier | Responsabilité unique | Ce qu'on y met |
| --- | --- | --- |
| `config/` | Charger et valider la configuration technique. | Lecture de l'environnement, validation Joi. Pas de logique métier. |
| `routes/` | Déclarer le contrat HTTP. | Méthode + chemin → middlewares + contrôleur. Aucune décision métier. |
| `middlewares/` | Traiter une préoccupation transversale du cycle HTTP. | Auth, validation, rate-limit, 404, gestion des erreurs. Un middleware = une tâche. |
| `validators/` | Vérifier la **forme** des entrées HTTP. | Schémas Joi pour body/params/query. Pas de règle métier, pas de BDD. |
| `controllers/` | Adapter HTTP ↔ cas d'usage. | Lire `req`, appeler un service, écrire `res`. Pas de logique métier, pas de BDD. |
| `services/` | Orchestrer un cas d'usage. | Enchaîner `rules`, `helpers`, `builders`, `repositories` et `views`. Aucun `req`/`res` ni modèle. |
| `repositories/` | Accéder à la base de données. | Requêtes et mutations via **Mongoose**. Aucune règle métier, aucune connaissance de HTTP. |
| `rules/` | Vérifier une règle métier pure. | Fonctions qui examinent les données et lèvent une erreur typée si la règle échoue. Pas d'I/O. |
| `helpers/` | Porter une opération métier réutilisable. | Calculs, normalisation, sélection de données, logique conditionnelle métier. Peut appeler `rules`, `builders`, `repositories`, `utils`, `views`. |
| `builders/` | Assembler des données déjà déterminées. | Construire l'objet final (ex. payload Mongoose). Ne choisit rien, ne lit rien, ne lève aucune erreur métier. |
| `views/` | Définir les projections de lecture. | Objets `select` Mongoose (`{ champ: true }` / `{ champ: 0 }`) décrivant les champs à renvoyer. Passés en argument aux repositories par la couche appelante. |
| `utils/` | Fournir des fonctions techniques génériques. | Dates, formatage, hash, JWT, manipulation pure. Indépendant du métier et de l'I/O. |
| `errors/` | Définir les erreurs applicatives. | `AppError`, codes stables, fabriques par domaine. |
| `integrations/` | Encapsuler un système externe. | Email, paiement, stockage… Appelés derrière un repository. |
| `constants/` | Centraliser les valeurs partagées. | Statuts HTTP, enums, messages stables. |

## Sens des dépendances

Le flux descend toujours, sans cycle :

```text
HTTP
 ↓
routes → middlewares / validators
 ↓
controllers
 ↓
services ──────────────┬──────────────┐
 ↓                     ↓              ↓
repositories          rules         builders
 ↓
models (Mongoose) → MongoDB
```

Règles :

- `routes` et `controllers` appellent les `services`.
- Un `service` peut appeler `rules`, `helpers`, `builders`, `repositories`, `utils` et `views`.
- Un `helper` peut appeler `rules`, `builders`, `repositories`, `utils` et `views`.
- `utils` est une couche technique sans métier, utilisable par toute couche située au-dessus
  (jamais l'inverse).
- Un `builder` n'appelle **personne**.
- Une `rule` n'appelle **personne** (et n'a aucune I/O).
- Un `repository` n'appelle **aucune couche métier** ; il peut déléguer à `integrations`.
- Une `view` est un descripteur de projection (`select`) passé en argument aux `repositories` ;
  la couche appelante (`service`/`helper`) choisit la projection à appliquer.
- Seul un `repository` importe un **modèle Mongoose**. Aucune autre couche ne le fait.

## Frontières entre couches métier

- **`rules/`** répond à « *cette opération respecte-t-elle la règle ?* ». Une règle échouée
  lève une erreur métier typée ; elle ne répond jamais elle-même.
- **`helpers/`** répond à « *quelles données retenir, et quel traitement métier réutilisable
  appliquer ?* ». Il porte la logique conditionnelle, délègue les vérifications aux `rules`,
  l'accès aux données aux `repositories` et l'assemblage aux `builders`.
- **`builders/`** répond uniquement à « *comment mettre ces données dans la forme attendue ?* ».
  Aucun choix, aucune condition, aucune I/O.
- **`services/`** répond à « *dans quel ordre appeler les opérations de ce cas d'usage ?* ».
  Orchestration linéaire uniquement.

> **Convention de ce projet** : par choix pédagogique, un `service` ne contient ni `if`,
> ni `switch`, ni calcul, ni assemblage. Toute décision conditionnelle vit dans une `rule`
> ou un `helper`. Ce n'est pas un standard universel : c'est une contrainte assumée pour
> rendre chaque couche immédiatement identifiable.

## Flux d'une erreur

```text
rule / helper / repository
   ↓ lève une AppError (ou une erreur technique Mongoose/JWT)
service → controller → middleware errorHandler
   ↓ normalizeError() traduit le technique en applicatif
réponse JSON { success: false, statusCode, message, data: null }
```

- Les couches métier **lèvent** des erreurs ; elles ne construisent jamais de réponse HTTP.
- Seul `middlewares/errorHandler` **traduit** une erreur en réponse HTTP.
- `middlewares/errorNormalizer` convertit les erreurs techniques (Mongoose `E11000`, JWT…)
  en erreurs applicatives.

## Convention de nommage

| Élément | Convention | Exemple |
| --- | --- | --- |
| Fichier de couche | `<domaine>.<couche>.js` | `auth.service.js`, `user.repository.js` |
| Contrôleur | `<domaine>.controller.js` | `auth.controller.js` |
| Service | `<domaine>.service.js` | `auth.service.js` |
| Repository | `<domaine>.repository.js` | `user.repository.js` |
| Rule | `<domaine>.<règle>.rule.js` | `auth.emailAvailable.rule.js` |
| Helper | `<domaine>.helper.js` | `auth.helper.js` |
| Builder | `<domaine>.builder.js` | `user.builder.js` |
| Vue | `<domaine>.view.js` | `user.view.js` |
| Validator | `<domaine>.validator.js` | `auth.validator.js` |
| Route | `<domaine>.routes.js` | `auth.routes.js` |

> Un seul fichier par domaine et par couche : il regroupe toutes les fonctions du domaine
> pour cette couche (`auth.service.js` contient `registerUser`, puis `loginUser`, etc.).
> Seule exception : `rules/`, où une règle = un fichier. Comme les barrels agrègent
> plusieurs domaines par spread, les fonctions génériques sont qualifiées par domaine
> (`createUser`, `findUserByEmail`, `buildUserCreatePayload`) pour éviter les collisions.

### Barrels de couche

Chaque couche (`config`, `controllers`, `services`, `repositories`, `rules`, `helpers`,
`builders`, `utils`, `validators`, `views`) expose un `index.js` qui réexporte ses modules
et sert de point d'entrée unique :

```js
// src/services/auth.service.js
const repositories = require('../repositories');
const helpers = require('../helpers');
const views = require('../views');

/**
 * Inscrit un utilisateur et renvoie le propriétaire de famille éventuel.
 */
exports.registerUser = async (data) => {
    const plan = await helpers.prepareRegistration(data);
    const user = await repositories.createUser(plan.userPayload, views.USER_PRIVATE_VIEW);
    await helpers.finalizeRegistration(plan, user);
    return { message: 'Utilisateur enregistré avec succès', fam_owner: plan.fam_owner, user };
};
```

- Le barrel agrège ses modules par spread : `module.exports = { ...authService };`.
- Une couche importe une autre couche via son barrel, jamais un fichier interne
  (`../repositories`, pas `../repositories/user.repository`).
- En principe, seul le barrel importe les fichiers de sa propre couche. Exception : un module
  interne peut importer un autre module de sa couche directement si passer par le barrel
  créerait un cycle (ex. `errorHandler` → `errorNormalizer`).

## Convention de documentation du code (JSDoc)

Chaque fonction exportée porte un court commentaire JSDoc décrivant **ce qu'elle fait**
(son intention), pas sa signature.

- **Une description uniquement** : pas de `@param`, pas de `@returns`, pas de types.
- Une ou deux phrases en français, à l'infinitif ou au présent, centrées sur la responsabilité.
- Le JSDoc ne duplique pas la logique : il ne détaille pas les étapes internes.

```js
/**
 * Crée un utilisateur, avec la projection fournie.
 */
exports.createUser = (data, select) =>
    User.create(data).then((doc) => User.findById(doc._id).select(select).lean());
```

## Critère de décision

Avant d'ajouter une couche ou un fichier : **« quel est son unique motif de changement ? »**

- Une règle métier change → `rules/`.
- La façon d'assembler un objet change → `builders/`.
- La façon d'accéder aux données change → `repositories/`.
- L'ordre des étapes d'un cas d'usage change → `services/`.

Si une réponse touche plusieurs couches, un fichier mélange probablement des responsabilités.

## Arborescence cible du serveur

```
Pedigree-backend/                # racine du dépôt = racine du backend
├── server.js                      # bootstrap : connectDB() + app.listen()
├── src/
│   ├── app.js                      # configure Express (exportable, testable)
│   ├── config/
│   │   ├── index.js                # barrel
│   │   ├── env.js                  # validation Joi des variables d'env
│   │   └── db.js                   # connexion Mongoose
│   ├── constants/
│   │   ├── index.js
│   │   ├── http-status.js
│   │   ├── roles.js
│   │   ├── messages.js
│   │   └── sexe.js
│   ├── errors/
│   │   ├── index.js
│   │   ├── app.error.js            # AppError
│   │   └── auth.errors.js          # fabriques d'erreurs du domaine auth
│   ├── routes/
│   │   ├── index.js                # barrel + montage /api
│   │   └── auth.routes.js
│   ├── middlewares/
│   │   ├── index.js
│   │   ├── validate.middleware.js
│   │   ├── error-handler.middleware.js
│   │   ├── error-normalizer.middleware.js
│   │   ├── not-found.middleware.js
│   │   └── auth.middleware.js
│   ├── validators/
│   │   ├── index.js
│   │   └── auth.validator.js
│   ├── controllers/
│   │   ├── index.js
│   │   └── auth.controller.js
│   ├── services/
│   │   ├── index.js
│   │   └── auth.service.js
│   ├── rules/
│   │   ├── index.js
│   │   ├── auth.userExists.rule.js
│   │   └── auth.passwordMatches.rule.js
│   ├── helpers/
│   │   ├── index.js
│   │   └── auth.helper.js
│   ├── builders/
│   │   ├── index.js
│   │   ├── user.builder.js
│   │   └── family.builder.js
│   ├── views/
│   │   ├── index.js
│   │   └── user.view.js
│   ├── repositories/
│   │   ├── index.js
│   │   ├── user.repository.js
│   │   └── family.repository.js
│   ├── models/
│   │   ├── index.js                # réexporte les modèles Mongoose
│   │   ├── user.model.js
│   │   └── family.model.js
│   ├── utils/
│   │   ├── index.js
│   │   ├── password.js
│   │   ├── jwt.js
│   │   └── string.js
│   └── integrations/               # vide au départ (email, paiement…)
│
└── package.json                    # start → node server.js
```

## Flux d'une requête (exemple : inscription)

```
POST /api/auth/enregistrer
   │
   ▼
auth.routes.js  (validate(registerSchema) → auth.controller.register)
   │
   ▼
auth.controller.js  (req → service → res)
   │
   ▼
auth.service.js  registerUser(data)
   │  helpers.prepareRegistration(data)          // normalise, hash, choisit rôle
   │  repositories.createUser(payload, view)      // Mongoose
   │  helpers.finalizeRegistration(plan, user)    // rattache id_creator famille
   ▼
models Mongoose → MongoDB
```
