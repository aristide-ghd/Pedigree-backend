# Documentation — Architecture en couches

Ce dossier décrit l'**architecture en couches** (*layered architecture*, *n-tier*,
*package-by-layer*) du projet **Pedigree**, inspirée du **Service Layer pattern**
de Martin Fowler et du découpage `rules / helpers / builders / views`.

> Ce projet n'est **pas** de la Clean, Onion ou Hexagonal Architecture au sens strict :
> il n'y a pas d'inversion de dépendances par ports/interfaces. La dépendance
> `service → repository` pointe directement vers la couche concrète. C'est du
> *layered* classique, volontairement simple et pédagogique.

## Sommaire

| Document | Contenu |
| --- | --- |
| [`01-analyse-etat-actuel.md`](./01-analyse-etat-actuel.md) | Diagnostic de la branche `main` : ce qui est mélangé, avec exemples. |
| [`02-architecture-cible.md`](./02-architecture-cible.md) | Les 15 couches, le sens des dépendances, les barrels, le nommage, le JSDoc. |
| [`03-plan-de-migration.md`](./03-plan-de-migration.md) | Stratégie de migration par tranche verticale et workflow Git. |

## Décisions de stack

- **Persistance** : on conserve **Mongoose / MongoDB** (pas de migration Prisma/PostgreSQL).
  La seule adaptation est que les `repositories/` parlent à Mongoose au lieu de Prisma.
- **Validation HTTP** : **Joi** (remplace Yup) dans `validators/`.
- **Démarrage** : migration progressive par **tranche verticale** ; le premier domaine
  refactoré est `auth`.

## Les couches en un coup d'œil

```
config/         charger et valider la configuration technique
routes/         déclarer le contrat HTTP
middlewares/    préoccupations transverses du cycle HTTP
validators/     vérifier la forme des entrées HTTP (Joi)
controllers/    adapter HTTP ↔ cas d'usage
services/       orchestrer un cas d'usage (sans if / calcul / assemblage)
rules/          vérifier une règle métier pure (lève une erreur typée)
helpers/        porter une opération métier réutilisable (logique conditionnelle)
builders/       assembler des données déjà déterminées
views/          descripteurs de projection de lecture (select Mongoose)
repositories/   seule couche qui parle à Mongoose
utils/          fonctions techniques génériques (dates, hash, jwt…)
errors/         erreurs applicatives (AppError, fabriques par domaine)
integrations/   encapsulation de systèmes externes
constants/      valeurs partagées (HTTP, enums, messages)
```

## Sens des dépendances

```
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
models Mongoose → MongoDB
```

Règles clés :

- `routes` et `controllers` n'appellent que les `services`.
- Un `service` peut appeler `rules`, `helpers`, `builders`, `repositories`, `utils`, `views`.
- Un `helper` peut appeler `rules`, `builders`, `repositories`, `utils`, `views`.
- Un `builder` n'appelle **personne**.
- Une `rule` n'appelle **personne** et n'a **aucune I/O**.
- Un `repository` n'appelle **aucune couche métier**.
- Seul un `repository` importe un **modèle Mongoose**.
- Une `view` est un descripteur `select` passé en argument au repository.

Voir le détail, les conventions et le JSDoc dans
[`02-architecture-cible.md`](./02-architecture-cible.md).
