# API backend — guide pour l’équipe frontend

Ce document décrit **les endpoints réellement exposés** par le serveur Node (Express + Prisma). Il remplace l’ancienne section « souhaits » en `/api/...` : tout passe par le préfixe versionné ci-dessous.

**Base URL actuelle (tunnel Loophole)** — à utiliser côté frontend tant que le backend n’est pas hébergé ailleurs :

```text
https://bankfraud.loophole.site
```

Prérequis : le **backend tourne en local** (ex. port 3000), **Loophole** est lancé (`loophole http 3000 --hostname bankfraud`), et `PUBLIC_BASE_URL` dans `backend/.env` vaut bien `https://bankfraud.loophole.site` pour que `/bankapi/config` et Socket.IO renvoient la bonne origine.

---

## Message aux développeurs frontend

- **Découverte de l’URL** : au démarrage, appelez **`GET https://bankfraud.loophole.site/bankapi/config`** (ou lire la variable d’environnement ci-dessous). La réponse donne `publicBaseUrl`, `apiPrefix`, `apiVersion` et `socketUrl` pour construire les URLs sans les coder en dur.
- **Documentation interactive** : **`GET /bankapi/api-docs`** (Swagger UI).
- **Spécification machine** : fichier [`backend/src/docs/openapi.json`](backend/src/docs/openapi.json) (OpenAPI 3).
- **Temps réel** : Socket.IO sur **la même origine** que l’API, chemin **`/socket.io`** (voir section 4).
- **Format** : JSON, dates en ISO 8601. Les champs des modèles suivent le schéma Prisma (souvent **camelCase** : `userId`, `riskScore`, `typeCompte`, etc.).

**URL type d’un endpoint métier :**

```text
{publicBaseUrl}/{apiPrefix}/{apiVersion}/<ressource>
```

Par défaut : `apiPrefix = bankapi`, `apiVersion = v1` → préfixe **`/bankapi/v1`**.

**Exemples avec le tunnel Loophole (équipe frontend) :**

- Config : `https://bankfraud.loophole.site/bankapi/config`
- Swagger : `https://bankfraud.loophole.site/bankapi/api-docs`
- Transactions : `https://bankfraud.loophole.site/bankapi/v1/transactions`

**Exemple local (uniquement sur la machine du backend) :** `http://localhost:3000/bankapi/v1/transactions`  
**Après déploiement (ex. Render)** : remplacer l’origine par l’URL du service (`https://<service>.onrender.com`).

---

## 1. Configuration & documentation (non versionnées)

Ces routes sont sous **`/{apiPrefix}`** uniquement (sans `/v1`). Avec Loophole :

| Méthode | URL complète | Description |
|--------|----------------|-------------|
| GET | `https://bankfraud.loophole.site/bankapi/config` | JSON : `publicBaseUrl`, `apiPrefix`, `apiVersion`, `socketUrl`, etc. |
| GET | `https://bankfraud.loophole.site/bankapi/api-docs` | Interface Swagger |

---

## 2. Liste complète des API métier (`/bankapi/v1/...`)

Toutes les routes suivantes sont préfixées par **`https://bankfraud.loophole.site/bankapi/v1`** (chemins relatifs dans les tableaux = suffixe après cette base). Si `API_PREFIX` / `API_VERSION` changent dans le backend, adapter l’URL.

### 2.1 Transactions

| Méthode | Chemin | Description |
|--------|--------|-------------|
| POST | `/transactions` | Créer une transaction, analyse anti-fraude + IA ; peut déclencher OTP email si VERIFY. |
| GET | `/transactions` | Liste paginée. Query : `page`, `pageSize`, `status`, `userId`. |
| GET | `/transactions/statuses` | Liste des statuts possibles (enum). |
| GET | `/transactions/:id` | Détail d’une transaction. |
| GET | `/transactions/:id/trace` | Traçabilité / détail technique lié à la transaction. |
| POST | `/transactions/:id/verify-otp` | Confirmer une transaction VERIFY via code OTP (corps JSON selon OpenAPI). |

### 2.2 Authentification (2FA email)

| Méthode | Chemin | Description |
|--------|--------|-------------|
| POST | `/auth/login-or-register` | Connexion ou inscription (téléphone, email, nom optionnel) ; envoi OTP email. |
| POST | `/auth/verify-otp` | Vérification du code OTP (finalise la session selon implémentation). |

### 2.3 Utilisateurs & démo

| Méthode | Chemin | Description |
|--------|--------|-------------|
| GET | `/locations` | Données de localisation (carte / liste selon implémentation). |
| PUT | `/users/:id/simulate-location` | Simuler la position d’un utilisateur (démo / tests). |
| POST | `/users/:id/freeze` | Geler le compte applicatif utilisateur. |
| POST | `/users/:id/unfreeze` | Dégeler le compte. |
| POST | `/users/:id/declare-travel` | Déclarer un voyage (assouplissement géographique). |
| GET | `/users/:id/travel` | Liste des déclarations de voyage. |
| GET | `/users/:id/travel/active` | Déclarations actives. |
| POST | `/users/:id/travel/:declarationId/cancel` | Annuler une déclaration. |
| POST | `/users/seed-demo` | Peupler des utilisateurs de démo (usage contrôlé, ex. environnement test). |

> **Note :** il n’existe pas de `GET /users` paginé générique dans l’API actuelle ; pour un « dashboard utilisateurs », combiner les besoins avec l’équipe backend ou utiliser les données renvoyées par d’autres écrans (transactions, disputes, etc.).

### 2.4 Signalements (disputes) & stats associées

| Méthode | Chemin | Description |
|--------|--------|-------------|
| POST | `/disputes` | Créer un signalement fraude. |
| GET | `/disputes` | Liste des signalements (filtres selon OpenAPI). |
| GET | `/disputes/stats` | Statistiques agrégées sur les signalements. |
| GET | `/disputes/:id` | Détail d’un signalement. |
| PATCH | `/disputes/:id` | Mise à jour du statut / investigation. |

### 2.5 Intelligence artificielle (dashboard IA, santé modèle)

| Méthode | Chemin | Description |
|--------|--------|-------------|
| GET | `/ai/stats` | Statistiques globales du moteur / scoring. |
| GET | `/ai/stats/timeline` | Séries temporelles (query : période, etc.). |
| GET | `/ai/stats/distribution` | Distribution des scores ou catégories. |
| GET | `/ai/model-info` | Infos sur le modèle branché (ou simulateur). |
| GET | `/ai/health` | Vérification de disponibilité du service ML distant. |

### 2.6 Machine learning — réentraînement

| Méthode | Chemin | Description |
|--------|--------|-------------|
| POST | `/ml/retrain` | Lance une demande de réentraînement (protégé par rate limit côté serveur). |

---

## 3. Équivalence avec l’ancienne spec « dashboard » (référence)

L’ancien document mentionnait des routes `/api/...` qui **ne sont pas implémentées telles quelles**. Utiliser plutôt :

| Ancien besoin (conceptuel) | Endpoint réel à utiliser |
|-----------------------------|---------------------------|
| KPI / stats dashboard | `GET https://bankfraud.loophole.site/bankapi/v1/ai/stats`, `GET .../disputes/stats`, agrégations côté UI si besoin |
| Liste transactions | `GET https://bankfraud.loophole.site/bankapi/v1/transactions` |
| Détail transaction | `GET https://bankfraud.loophole.site/bankapi/v1/transactions/:id` |
| Alertes / cas suspects | Filtrer `GET .../transactions?status=VERIFY` ou `BLOCK` + Socket.IO `transaction:scored` |
| Liste utilisateurs | Pas de route dédiée ; voir note section 2.3 |
| Réentraînement IA | `POST https://bankfraud.loophole.site/bankapi/v1/ml/retrain` |

---

## 4. Temps réel — Socket.IO

Connexion : même origine que l’API, chemin **`/socket.io`**. Avec Loophole : **`https://bankfraud.loophole.site`** (le client Socket.IO utilise cette base ; chemin `/socket.io`). Vérifier `socketUrl` renvoyé par **`GET https://bankfraud.loophole.site/bankapi/config`**.

Événements émis par le serveur (résumé — détail dans OpenAPI / `openapi.json`) :

| Événement | Rôle |
|-----------|------|
| `transaction:scored` | Après chaque analyse de transaction. |
| `premium:fraud-alert` | Alerte renforcée pour client PREMIUM en cas de revue manuelle. |
| `transaction:verified` | Utilisateur a validé une transaction VERIFY via OTP. |
| `ai:stats-updated` | Rafraîchissement léger des stats IA après analyse. |
| `dispute:opened` | Nouveau signalement. |
| `dispute:updated` | Mise à jour d’un signalement. |
| `account:frozen` | Compte utilisateur gelé. |
| `account:unfrozen` | Compte dégelé. |

---

## 5. Statuts de transaction (enum)

Valeurs possibles côté API (alignées Prisma) : notamment **`OK`**, **`VERIFY`**, **`BLOCK`**, **`VERIFIED_BY_USER`**, **`FRAUD_CONFIRMED`**. La liste exacte est exposée par **`GET https://bankfraud.loophole.site/bankapi/v1/transactions/statuses`**.

---

## 6. Erreurs & codes HTTP

- **400** — validation (Zod / champs invalides), message dans le corps JSON selon middleware.
- **404** — ressource introuvable.
- **429** — rate limiting (routes sensibles : auth, ML retrain).
- **500** — erreur serveur.

Le détail des schémas de requête/réponse et des codes par route est dans **Swagger** et **`openapi.json`**.

---

## 7. Variables d’environnement côté frontend

- **`VITE_API_BASE_URL`** (ou équivalent) : origine du backend via tunnel Loophole :
  ```env
  VITE_API_BASE_URL=https://bankfraud.loophole.site
  ```
- Construire les appels : `${VITE_API_BASE_URL}/bankapi/v1/...` ou lire une fois **`GET /bankapi/config`** sur cette origine pour récupérer `publicBaseUrl` / `socketUrl`.
- Quand le backend sera déployé (ex. Render), remplacer cette valeur par l’URL publique du service.

---

## 8. Synthèse rapide des routes `v1` (tunnel Loophole)

Préfixe complet : **`https://bankfraud.loophole.site`** + chemins ci-dessous.

```
GET    https://bankfraud.loophole.site/bankapi/config
GET    https://bankfraud.loophole.site/bankapi/api-docs

POST   https://bankfraud.loophole.site/bankapi/v1/transactions
GET    https://bankfraud.loophole.site/bankapi/v1/transactions
GET    https://bankfraud.loophole.site/bankapi/v1/transactions/statuses
GET    https://bankfraud.loophole.site/bankapi/v1/transactions/:id
GET    https://bankfraud.loophole.site/bankapi/v1/transactions/:id/trace
POST   https://bankfraud.loophole.site/bankapi/v1/transactions/:id/verify-otp

POST   https://bankfraud.loophole.site/bankapi/v1/auth/login-or-register
POST   https://bankfraud.loophole.site/bankapi/v1/auth/verify-otp

GET    https://bankfraud.loophole.site/bankapi/v1/locations
PUT    https://bankfraud.loophole.site/bankapi/v1/users/:id/simulate-location
POST   https://bankfraud.loophole.site/bankapi/v1/users/:id/freeze
POST   https://bankfraud.loophole.site/bankapi/v1/users/:id/unfreeze
POST   https://bankfraud.loophole.site/bankapi/v1/users/:id/declare-travel
GET    https://bankfraud.loophole.site/bankapi/v1/users/:id/travel
GET    https://bankfraud.loophole.site/bankapi/v1/users/:id/travel/active
POST   https://bankfraud.loophole.site/bankapi/v1/users/:id/travel/:declarationId/cancel
POST   https://bankfraud.loophole.site/bankapi/v1/users/seed-demo

POST   https://bankfraud.loophole.site/bankapi/v1/disputes
GET    https://bankfraud.loophole.site/bankapi/v1/disputes
GET    https://bankfraud.loophole.site/bankapi/v1/disputes/stats
GET    https://bankfraud.loophole.site/bankapi/v1/disputes/:id
PATCH  https://bankfraud.loophole.site/bankapi/v1/disputes/:id

GET    https://bankfraud.loophole.site/bankapi/v1/ai/stats
GET    https://bankfraud.loophole.site/bankapi/v1/ai/stats/timeline
GET    https://bankfraud.loophole.site/bankapi/v1/ai/stats/distribution
GET    https://bankfraud.loophole.site/bankapi/v1/ai/model-info
GET    https://bankfraud.loophole.site/bankapi/v1/ai/health

POST   https://bankfraud.loophole.site/bankapi/v1/ml/retrain
```

---

*Document aligné sur le backend du dépôt (préfixe par défaut `bankapi` / `v1`). Les URLs complètes utilisent le tunnel **Loophole** `https://bankfraud.loophole.site` ; si ton hostname Loophole change, mettre à jour ce document et `PUBLIC_BASE_URL` dans `backend/.env`. En cas de divergence, la source de vérité est [`backend/src/docs/openapi.json`](backend/src/docs/openapi.json) et le code dans [`backend/src/routes/`](backend/src/routes/).*
