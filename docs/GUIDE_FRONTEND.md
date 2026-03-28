# Guide d'integration Frontend — API Anti-fraude

Document a destination du developpeur frontend (dashboard).
Les endpoints metier utilisent le prefixe `/bankapi/v1`.
La config et la documentation restent sous `/bankapi` (non versionnees).

---

## 1. URL de base

```
https://bankfraud.loophole.site/bankapi/v1
```

Swagger UI (documentation interactive, testable dans le navigateur) :

```
https://bankfraud.loophole.site/bankapi/api-docs
```

Auto-decouverte (non versionnee) :

```
https://bankfraud.loophole.site/bankapi/config
```

---

## 2. Initialisation : auto-decouverte

Au demarrage de l'application frontend, un seul appel suffit pour recuperer toutes les URLs dynamiquement.

**Requete**

```
GET /bankapi/config
```

**Reponse 200**

```json
{
  "apiBaseUrl": "https://bankfraud.loophole.site/bankapi",
  "apiVersionedUrl": "https://bankfraud.loophole.site/bankapi/v1",
  "apiVersion": "v1",
  "publicBaseUrl": "https://bankfraud.loophole.site",
  "apiPrefix": "/bankapi",
  "socketPath": "/socket.io",
  "socketUrl": "https://bankfraud.loophole.site",
  "docs": "https://bankfraud.loophole.site/bankapi/api-docs",
  "endpoints": {
    "transactions": "https://bankfraud.loophole.site/bankapi/v1/transactions",
    "statuses": "https://bankfraud.loophole.site/bankapi/v1/transactions/statuses",
    "auth": "https://bankfraud.loophole.site/bankapi/v1/auth/login-or-register",
    "seedDemo": "https://bankfraud.loophole.site/bankapi/v1/users/seed-demo",
    "locations": "https://bankfraud.loophole.site/bankapi/v1/locations",
    "simulateLocation": "https://bankfraud.loophole.site/bankapi/v1/users/:id/simulate-location",
    "mlRetrain": "https://bankfraud.loophole.site/bankapi/v1/ml/retrain"
  }
}
```

Exemple JavaScript :

```javascript
const BASE = "https://bankfraud.loophole.site/bankapi";
// ou dynamiquement :
const { apiVersionedUrl } = await fetch(`${BASE}/config`).then(r => r.json());
```

---

## 3. Valeurs d'enum (pour les selects, filtres, formulaires)

### accountType (TypeCompte)

| Valeur | Signification |
|--------|---------------|
| `ETUDIANT` | Etudiant / faible activite |
| `CLASSIQUE` | Salarie / profil standard |
| `PREMIUM` | VIP (hauts fonctionnaires, grandes fortunes) |
| `BUSINESS` | Entreprise / commercant, gros volumes |

### TransactionStatus

| Valeur | Signification | Couleur suggeree |
|--------|---------------|-----------------|
| `OK` | Transaction normale, approuvee | Vert |
| `VERIFY` | Suspecte, necessite une verification | Orange |
| `BLOCK` | Bloquee, fraude probable | Rouge |

### typeTransaction

`TRANSFERT`, `RETRAIT`, `DEPOT`, `PAIEMENT`

### canalTransaction

`MOBILE`, `USSD`, `WEB`, `POS`, `GAB`, `AGENCE`

### devise

`CDF` (Franc congolais), `USD` (Dollar americain)

### typeAppareil

`ANDROID`, `IOS`, `WEB`, `FEATURE_PHONE`

### typeReseau

`G2`, `G3`, `G4`, `WIFI`

---

## 4. API par ecran

---

### 4.1 Authentification (ecran connexion)

**Requete**

```
POST /bankapi/v1/auth/login-or-register
Content-Type: application/json
```

```json
{
  "phoneNumber": "+243810000001",
  "name": "Jean Dupont"
}
```

- `phoneNumber` : obligatoire, format international `+XXXXXXXXXXX`
- `name` : optionnel (utilise seulement a la creation)

**Reponse 200**

```json
{
  "id": "uuid-utilisateur",
  "name": "Jean Dupont",
  "phoneNumber": "+243810000001",
  "accountType": "CLASSIQUE",
  "riskScore": 15
}
```

- Stocker `id` pour tous les appels suivants.
- `accountType` : type de compte de l'utilisateur.
- `riskScore` : score de risque actuel de l'utilisateur (0-100).

---

### 4.2 Charger les donnees de demo (bouton admin)

**Requete**

```
POST /bankapi/v1/users/seed-demo
```

Pas de body requis.

**Reponse 200**

```json
{
  "users": [
    {
      "id": "uuid-1",
      "name": "Etudiant RDC",
      "phoneNumber": "+243810000001",
      "accountType": "ETUDIANT",
      "riskScore": 15
    },
    {
      "id": "uuid-2",
      "name": "Commercant Kinshasa",
      "phoneNumber": "+243810000002",
      "accountType": "CLASSIQUE",
      "riskScore": 20
    }
  ]
}
```

---

### 4.3 Liste des statuts (pour alimenter un filtre / select)

**Requete**

```
GET /bankapi/v1/transactions/statuses
```

**Reponse 200**

```json
{
  "statuses": ["OK", "VERIFY", "BLOCK"]
}
```

---

### 4.4 Liste des transactions (tableau principal, pagine)

**Requete**

```
GET /bankapi/v1/transactions?page=1&pageSize=20
GET /bankapi/v1/transactions?page=2&pageSize=10&status=BLOCK
GET /bankapi/v1/transactions?userId=uuid-utilisateur&page=1&pageSize=50
```

Parametres query (tous optionnels) :

| Parametre | Type | Defaut | Description |
|-----------|------|--------|-------------|
| `page` | int | 1 | Numero de page (commence a 1) |
| `pageSize` | int | 20 | Nombre d'elements par page (max 100) |
| `status` | string | - | Filtrer par statut : `OK`, `VERIFY` ou `BLOCK` |
| `userId` | string | - | Filtrer par utilisateur |

**Reponse 200**

```json
{
  "items": [
    {
      "id": "uuid-transaction",
      "userId": "uuid-utilisateur",
      "accountType": "CLASSIQUE",
      "amount": 200,
      "devise": "USD",
      "typeTransaction": "TRANSFERT",
      "canalTransaction": "MOBILE",
      "riskScore": 45,
      "status": "VERIFY",
      "reasons": ["Montant élevé vs moyenne client", "Nouvelle localisation"],
      "requiresManualReview": false,
      "timestamp": "2026-03-27T10:00:00.000Z",
      "montantMoyenClient": 100,
      "transactionInternationale": false,
      "latitude": -4.32,
      "longitude": 15.31,
      "typeAppareil": "ANDROID",
      "typeReseau": "G4",
      "nouvelAppareil": false,
      "nouvelleLocalisation": true,
      "nbTransactions1h": 2,
      "nbTransactions24h": 8,
      "ratioEcartMontant": 1.8,
      "paysDestination": "Republique Democratique du Congo",
      "villeOrigine": "Kinshasa",
      "villeDestination": "Kinshasa"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 47,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  },
  "filters": {
    "status": null,
    "userId": null
  }
}
```

**Champs importants pour le dashboard :**
- `riskScore` (0-100) : jauge ou barre de progression coloree
- `status` : badge colore (vert/orange/rouge)
- `reasons` : tableau de textes a afficher en tooltip ou liste
- `requiresManualReview` : icone ou badge "Revue manuelle"
- `pagination.hasNext` / `hasPrev` : activer/desactiver boutons Suivant/Precedent

---

### 4.5 Detail d'une transaction

**Requete**

```
GET /bankapi/v1/transactions/{id}
```

**Reponse 200** : meme structure qu'un element de `items` ci-dessus.

**Reponse 404**

```json
{ "message": "Transaction not found" }
```

---

### 4.6 Creer une transaction (formulaire ou simulation)

**Requete**

```
POST /bankapi/v1/transactions
Content-Type: application/json
```

```json
{
  "userId": "uuid-utilisateur",
  "accountType": "CLASSIQUE",
  "montantMoyenClient": 150,
  "typeTransaction": "TRANSFERT",
  "canalTransaction": "MOBILE",
  "amount": 500,
  "devise": "USD",
  "paysDestination": "Republique Democratique du Congo",
  "villeOrigine": "Kinshasa",
  "villeDestination": "Lubumbashi",
  "transactionInternationale": false,
  "latitude": -4.32,
  "longitude": 15.31,
  "typeAppareil": "ANDROID",
  "typeReseau": "G4",
  "nouvelAppareil": false,
  "nouvelleLocalisation": true,
  "nbTransactions1h": 2,
  "nbTransactions24h": 5,
  "ratioEcartMontant": 1.8
}
```

Tous les champs sont obligatoires sauf `paysDestination`, `villeOrigine`, `villeDestination`, `timestamp`.

**Reponse 201**

```json
{
  "transactionId": "uuid-de-la-transaction-creee",
  "riskScore": 55,
  "status": "VERIFY",
  "reasons": [
    "Montant supérieur à la moyenne client",
    "Nouvelle localisation"
  ],
  "requiresManualReview": false
}
```

**Reponse 404** (userId inconnu)

```json
{ "message": "Utilisateur introuvable. Connectez-vous d'abord." }
```

---

### 4.7 Lister les localisations disponibles

**Requete**

```
GET /bankapi/v1/locations
```

**Reponse 200**

```json
{
  "locations": [
    { "code": "KINSHASA", "latitude": -4.325, "longitude": 15.322, "pays": "RDC", "ville": "Kinshasa" },
    { "code": "PARIS", "latitude": 48.8566, "longitude": 2.3522, "pays": "France", "ville": "Paris" },
    { "code": "DUBAI", "latitude": 25.2048, "longitude": 55.2708, "pays": "Emirats Arabes Unis", "ville": "Dubai" },
    { "code": "MOROCCO", "latitude": 33.5731, "longitude": -7.5898, "pays": "Maroc", "ville": "Casablanca" },
    { "code": "BRAZZAVILLE", "latitude": -4.2634, "longitude": 15.2429, "pays": "Republique du Congo", "ville": "Brazzaville" }
  ]
}
```

Utiliser le champ `code` comme valeur a envoyer dans simulate-location.

---

### 4.8 Simuler la localisation d'un utilisateur

**Requete**

```
PUT /bankapi/v1/users/{id}/simulate-location
Content-Type: application/json
```

```json
{
  "location": "KINSHASA"
}
```

Le champ `location` correspond au `code` retourne par `GET /locations`.

**Reponse 200**

```json
{
  "id": "uuid-utilisateur",
  "latitude": -4.325,
  "longitude": 15.322,
  "pays": "RDC",
  "ville": "Kinshasa"
}
```

---

### 4.9 Re-entrainement IA (bouton admin)

Bouton dans le dashboard pour declencher le reentrainement du modele par renforcement.

**Requete**

```
POST /bankapi/v1/ml/retrain
Content-Type: application/json
```

```json
{
  "initiatedBy": "admin-dashboard",
  "source": "bouton_retrain"
}
```

Le body est optionnel (on peut envoyer `{}`).

**Reponse 202 (succes)**

```json
{
  "message": "Re-entrainement IA déclenché",
  "ok": true,
  "mode": "remote",
  "endpoint": "http://127.0.0.1:19090/retrain",
  "startedAt": "2026-03-27T10:30:00.000Z",
  "upstream": { "status": "training_started" }
}
```

**Reponse 500 (erreur)** : le service ML n'est pas joignable ou n'a pas de route `/retrain`.

```json
{ "message": "Internal server error" }
```

Conseil UX : afficher un spinner pendant l'appel (peut durer jusqu'a 2 min), puis un toast succes/erreur.

---

## 5. Temps reel (Socket.IO)

Le backend diffuse un evenement a **chaque transaction analysee**. Le dashboard peut l'ecouter pour mettre a jour le tableau en live sans refresh.

### Connexion

```javascript
import { io } from "socket.io-client";

const socket = io("https://bankfraud.loophole.site", {
  path: "/socket.io",
});
```

### Evenement : `transaction:scored`

Emis par le serveur apres chaque `POST /bankapi/v1/transactions`.

```javascript
socket.on("transaction:scored", (data) => {
  console.log(data);
  // Mettre a jour le tableau, afficher une notification, etc.
});
```

Payload recu :

```json
{
  "transactionId": "uuid-transaction",
  "userId": "uuid-utilisateur",
  "riskScore": 72,
  "status": "VERIFY",
  "reasons": ["Ratio écart montant anormal", "Nouvelle localisation"],
  "requiresManualReview": true
}
```

### Action optionnelle : rejoindre une salle utilisateur

```javascript
socket.emit("join_user", "uuid-utilisateur");
```

---

## 6. Gestion des erreurs

Toutes les API renvoient des erreurs dans un format coherent :

**400 — Validation (champs manquants ou invalides)**

```json
{
  "message": "Validation error",
  "issues": [
    {
      "code": "invalid_type",
      "path": ["amount"],
      "message": "Expected number, received string"
    }
  ]
}
```

**404 — Ressource introuvable**

```json
{ "message": "Transaction not found" }
```

**500 — Erreur serveur**

```json
{ "message": "Internal server error" }
```

---

## 7. Resume rapide — tableau de reference

| Ecran / Fonction | Methode | Endpoint | Ce que ca retourne |
|-----------------|---------|----------|-------------------|
| Connexion | POST | `/bankapi/v1/auth/login-or-register` | Profil utilisateur (id, nom, tel, accountType, riskScore) |
| Seed demo | POST | `/bankapi/v1/users/seed-demo` | Liste d'utilisateurs crees |
| Liste statuts | GET | `/bankapi/v1/transactions/statuses` | `["OK", "VERIFY", "BLOCK"]` |
| Tableau transactions | GET | `/bankapi/v1/transactions?page=&pageSize=&status=&userId=` | Items pagines + pagination + filtres |
| Detail transaction | GET | `/bankapi/v1/transactions/{id}` | Transaction complete |
| Creer transaction | POST | `/bankapi/v1/transactions` | Score, statut, raisons, transactionId |
| Localisations dispo | GET | `/bankapi/v1/locations` | Liste des villes simulables (code, coords, pays) |
| Simuler position | PUT | `/bankapi/v1/users/{id}/simulate-location` | Coordonnees mises a jour |
| Re-entrainement IA | POST | `/bankapi/v1/ml/retrain` | Confirmation + infos du declenchement |
| Auto-decouverte | GET | `/bankapi/config` | Toutes les URLs, version et config |
| Temps reel | Socket.IO | `wss://bankfraud.loophole.site/socket.io` | Evenement `transaction:scored` en push |

---

## 8. Exemple complet JavaScript (fetch)

```javascript
const API = "https://bankfraud.loophole.site/bankapi/v1";

// 1. Connexion
const user = await fetch(`${API}/auth/login-or-register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ phoneNumber: "+243810000001" }),
}).then(r => r.json());

console.log("Utilisateur:", user.id, user.accountType);

// 2. Liste paginee, filtree par BLOCK
const blocked = await fetch(`${API}/transactions?page=1&pageSize=10&status=BLOCK`)
  .then(r => r.json());

console.log("Bloquees:", blocked.pagination.total);
blocked.items.forEach(tx => console.log(tx.id, tx.riskScore, tx.reasons));

// 3. Creer une transaction
const result = await fetch(`${API}/transactions`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    userId: user.id,
    accountType: "CLASSIQUE",
    montantMoyenClient: 150,
    typeTransaction: "TRANSFERT",
    canalTransaction: "MOBILE",
    amount: 500,
    devise: "USD",
    transactionInternationale: false,
    latitude: -4.32,
    longitude: 15.31,
    typeAppareil: "ANDROID",
    typeReseau: "G4",
    nouvelAppareil: false,
    nouvelleLocalisation: true,
    nbTransactions1h: 2,
    nbTransactions24h: 5,
    ratioEcartMontant: 1.8,
  }),
}).then(r => r.json());

console.log("Score:", result.riskScore, "Statut:", result.status);

// 4. Re-entrainement IA (bouton)
const retrain = await fetch(`${API}/ml/retrain`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ initiatedBy: "dashboard", source: "bouton" }),
}).then(r => r.json());

console.log("Retrain:", retrain.message, retrain.ok);
```

---

*Document genere pour l'equipe frontend. Swagger interactif : https://bankfraud.loophole.site/bankapi/api-docs*
