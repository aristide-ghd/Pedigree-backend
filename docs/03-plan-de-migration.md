# 03 — Plan de migration

Objectif : passer de l'état actuel (couche `controllers/` qui fait tout) à
l'architecture en couches décrite dans [`02-architecture-cible.md`](./02-architecture-cible.md),
**sans casser le comportement de l'API**.

## Stratégie : tranche verticale (vertical slice)

On ne réécrit pas tout d'un coup. On refactorise **un domaine de bout en bout**
(toutes ses couches) avant de passer au suivant.

Ordre des domaines proposé :

1. **auth** (enregistrement, connexion) ← première tranche
2. user (profil, infos, admin)
3. member
4. family
5. link
6. tree
7. role

Chaque tranche suit les mêmes étapes.

## Modèle de branches (Gitflow simplifié)

```
main
 └── staging            (pré-production)
      └── develop        (intégration)
           └── refactor/<domaine>   (une tranche)
```

1. `main` reste stable.
2. `staging` = pré-production, alimentée depuis `main`.
3. `develop` = intégration des tranches, créée depuis `staging`.
4. `refactor/<domaine>` = une branche par tranche, créée depuis `develop`.
   Elle est fusionnée dans `develop` une fois validée.

## Étapes d'une tranche (exemple `auth`)

### Phase A — Squelette des couches

- [ ] Créer `src/app.js` (config Express, sans `listen`) et `server.js` (bootstrap, à la racine).
- [ ] Créer les dossiers de couches + barrels `index.js` :
      `config`, `constants`, `errors`, `routes`, `middlewares`, `validators`,
      `controllers`, `services`, `rules`, `helpers`, `builders`, `views`,
      `repositories`, `utils`, `integrations`.
- [ ] `src/config/env.js` : validation Joi des variables d'environnement.
- [ ] `src/config/db.js` : connexion Mongoose.
- [ ] Adapter `package.json` (racine) : `start`/`dev` → `node server.js`.

### Phase B — Constantes, erreurs, modèles

- [ ] `constants/` : `http-status.js`, `roles.js`, `messages.js`.
- [ ] `errors/` : `AppError` + fabriques du domaine (`auth.errors.js`).
- [ ] `models/` : réexporter les modèles Mongoose existants (éviter la double
      enregistrement Mongoose tant que le legacy coexiste).

### Phase C — Données (repositories + views)

- [ ] `views/user.view.js` : projections `USER_PUBLIC_VIEW`, `USER_PRIVATE_VIEW`,
      `USER_AUTH_VIEW` (objets `select` Mongoose).
- [ ] `repositories/user.repository.js` : `findUserByEmail`, `createUser`, `findUserById`.
- [ ] Seul le repository importe le modèle.

### Phase D — Métier (rules, helpers, builders, service)

- [ ] `rules/auth.userExists.rule.js`, `rules/auth.passwordMatches.rule.js` :
      vérifient et lèvent une `AppError` typée, sans I/O.
- [ ] `builders/user.builder.js`, `builders/family.builder.js` : assemblement pur
      des payloads Mongoose.
- [ ] `helpers/auth.helper.js` : `prepareRegistration`, `finalizeRegistration`,
      `buildAuthResponse` (normalisation, hash, choix du rôle, `fam_owner`).
- [ ] `services/auth.service.js` : `registerUser`, `loginUser` — **orchestration linéaire
      uniquement** (pas de `if`, pas de calcul, pas d'assemblage).

### Phase E — Présentation (validators, controllers, middlewares, routes)

- [ ] `validators/auth.validator.js` : schémas **Joi** (`registerSchema`, `loginSchema`).
- [ ] `middlewares/validate.middleware.js` : applique un schéma Joi.
- [ ] `middlewares/error-normalizer.middleware.js` : traduit Mongoose `E11000`, JWT, etc.
- [ ] `middlewares/error-handler.middleware.js` : réponse JSON homogène
      `{ success: false, statusCode, message, data: null }`.
- [ ] `controllers/auth.controller.js` : lit `req`, appelle le service, écrit `res`.
- [ ] `routes/auth.routes.js` : `POST /enregistrer`, `POST /connexion`.
- [ ] `routes/index.js` : monte les routes de domaine sous `/api`.

### Phase F — Branchement & compatibilité

- [ ] `src/app.js` monte les nouvelles routes `auth` **et** les routes legacy encore
      non refactorées (member, family, tree, utils), afin de ne rien casser.
- [ ] Vérifier que les URLs publiques existantes restent valides.
- [ ] Supprimer uniquement le code auth devenu inutile (pas le reste).

**Critère de sortie de la tranche** : inscription + connexion fonctionnent via les
nouvelles couches ; le reste de l'API répond comme avant.

## Règles à respecter pendant la migration

| Règle | Vérification |
| --- | --- |
| `controllers/` sans requête Mongoose | grep `Model` / `.find(` / `.save(` / `.aggregate(` → 0 |
| `services/` sans `req`/`res` | grep `req.` / `res.` → 0 |
| `services/` sans `if`/`switch`/calcul | relecture |
| `repositories/` = seul accès Mongoose | imports de `models/` uniquement dans `repositories/` |
| `validators/` sans modèle | imports de `models/` → 0 |
| Erreurs centralisées | aucun `res.status(...).json(...)` dans services/rules/helpers |
| Modèles intacts | ne pas renommer les champs (`nom`, `mot_de_passe`, `id_famille`…) |

## Risques et parades

| Risque | Parade |
| --- | --- |
| Casser une URL utilisée par le client | conserver les mêmes chemins HTTP pendant la transition |
| Double enregistrement d'un modèle Mongoose | réexporter les modèles existants au lieu de les redéfinir |
| Régression métier (doublons, liens) | conserve le comportement existant, puis tests |
| Branche de refacto trop longue | une tranche = une branche, serveur fonctionnel à chaque étape |
| Dépendances circulaires | respect strict du sens des imports via les barrels |

## Définition de « terminé » (par tranche)

- [ ] Les couches du domaine sont créées avec leurs barrels.
- [ ] `controllers` / `services` / `rules` / `helpers` / `builders` / `repositories`
      respectent leurs frontières.
- [ ] Les erreurs passent par `error-handler`.
- [ ] Aucun mot de passe renvoyé par l'API.
- [ ] Les endpoints existants du domaine répondent comme avant.
