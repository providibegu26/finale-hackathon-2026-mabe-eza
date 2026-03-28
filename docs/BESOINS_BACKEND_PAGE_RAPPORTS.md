# Besoins backend — page « Rapports » (frontend)

Ce document décrit ce dont l’équipe **frontend** a besoin côté **API** pour rendre opérationnelle la page **Rapports** (`/reports`), aujourd’hui limitée à un placeholder textuel.

Référence d’architecture actuelle : `docs/backend-api-spec.md`, préfixe métier `{publicBaseUrl}/{apiPrefix}/{apiVersion}` (ex. `/bankapi/v1`).

---

## 1. Contexte produit

La page Rapports doit permettre à un **opérateur conformité / fraude** de :

1. Consulter des **synthèses périodiques** (agrégats, pas seulement la liste brute du jour).
2. **Télécharger** des extractions exploitables (CSV ou équivalent) pour archivage ou audit.
3. Avoir une **trace** des actions sensibles liées au modèle IA (réentraînements).

Les besoins ci-dessous peuvent être livrés **progressivement** ; le frontend pourra consommer d’abord ce qui existe déjà (voir section 5) puis brancher les nouveaux endpoints.

---

## 2. Fonctionnalités attendues (côté API)

### 2.1 Rapport mensuel des transactions par statut

**Objectif** : pour une période calendaire (mois), obtenir des **compteurs** (et éventuellement montants agrégés) par statut de transaction (`OK`, `VERIFY`, `BLOCK`, `VERIFIED_BY_USER`, `FRAUD_CONFIRMED`, etc. — alignés sur l’enum Prisma / `GET /transactions/statuses`).

**Proposition d’endpoint** (à valider) :

- `GET /reports/transactions/summary`  
  **Query suggérées** :
  - `from` : date début (ISO 8601, inclusive)
  - `to` : date fin (ISO 8601, exclusive ou inclusive — à documenter)
  - optionnel : `timezone` ou convention UTC fixe

**Réponse JSON suggérée** :

```json
{
  "period": { "from": "2026-03-01T00:00:00.000Z", "to": "2026-04-01T00:00:00.000Z" },
  "byStatus": {
    "OK": { "count": 120, "totalAmount": 450000.5 },
    "VERIFY": { "count": 12, "totalAmount": 8900 },
    "BLOCK": { "count": 5, "totalAmount": 1200 }
  },
  "generatedAt": "2026-03-28T10:00:00.000Z"
}
```

*Les champs `totalAmount` / devise peuvent être optionnels en v1 si trop lourd ; dans ce cas préciser la devise si montants présents.*

**Contraintes** :

- Performance : agrégation côté base (SQL / Prisma), pas pagination de toutes les lignes côté client.
- Cohérence avec le filtre temporel utilisé ailleurs (`createdAt` vs `timestamp` des transactions — à figer dans la spec).

---

### 2.2 Export CSV des alertes sur une période

**Objectif** : télécharger un fichier **CSV** (ou flux) des transactions **à risque** sur une plage de dates, typiquement `status=VERIFY` et `status=BLOCK` (éventuellement d’autres statuts — paramétrable).

**Propositions** (au choix backend) :

**Option A — URL de téléchargement direct**

- `GET /reports/alerts/export.csv`  
  **Query** : `from`, `to`, `status` (répétable ou liste séparée par virgules), `format=csv`  
  **Headers** : `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="..."`

**Option B — génération asynchrone + lien**

- `POST /reports/alerts/export` → crée un job, retourne `jobId`  
- `GET /reports/exports/:jobId` → statut + URL signée ou binaire quand prêt  

**Contenu CSV minimal attendu** (colonnes indicatives) :

- `id`, `userId`, `createdAt`, `amount`, `devise`, `status`, `riskScore`, `typeTransaction`, `reasons` (texte concaténé ou JSON échappé selon convention).

**Contraintes** :

- Limite de volume (max lignes / fenêtre temporelle) + code HTTP adapté (`413`, `429`) ou export async (option B).
- Encodage **UTF-8** ; séparateur **virgule** ou **point-virgule** (à documenter pour Excel FR).

---

### 2.3 Journal des réentraînements du modèle IA

**Objectif** : liste paginée des **demandes** de réentraînement déjà déclenchées via `POST /ml/retrain` (ou équivalent), pour affichage sur la page Rapports.

**État actuel** : le dashboard appelle `POST /ml/retrain` mais il n’y a pas, à notre connaissance, d’endpoint **GET** listant l’historique.

**Proposition d’endpoint** :

- `GET /ml/retrain/history`  
  **Query** : `page`, `pageSize` (alignés sur le reste de l’API)

**Réponse suggérée** (exemple) :

```json
{
  "items": [
    {
      "id": "uuid",
      "requestedAt": "2026-03-27T14:00:00.000Z",
      "requestedBy": "admin-dashboard",
      "status": "PENDING|RUNNING|COMPLETED|FAILED",
      "message": "…",
      "completedAt": null
    }
  ],
  "pagination": { "page": 1, "pageSize": 20, "total": 3, "hasNext": false, "hasPrev": false }
}
```

**Contraintes** :

- Si le backend ne persiste pas encore ces événements : prévoir table / log minimal (timestamp, initiator, résultat).
- Alignement des noms de champs avec le reste de l’API (**camelCase**).

---

## 3. Sécurité & gouvernance

- Ces endpoints concernent des **données sensibles** : les restreindre aux **rôles autorisés** (ex. admin / analyste) lorsque l’auth sera branchée sur le dashboard.
- Prévoir **rate limiting** sur les exports (CSV) pour éviter abus.
- Journaliser côté serveur les **téléchargements** d’exports (qui, quand, quelle plage).

---

## 4. Intégration frontend (après livraison backend)

- Les URLs seront idéalement exposées dans **`GET /bankapi/config`** sous `endpoints` (comme pour `transactions`, `aiStats`, etc.) pour éviter les URLs codées en dur.
- Le frontend appellera les routes avec le même client que `frontend/src/services/api.js` (`getConfig()` + `fetch`).

---

## 5. Ce qui existe déjà (réutilisable en attendant)

En l’absence des routes ci-dessus, le frontend peut **partiellement** alimenter une v1 « Rapports » avec :

| Besoin | Endpoint existant | Limite |
|--------|-------------------|--------|
| Stats globales IA | `GET /ai/stats` | Pas une vue « par mois » dédiée rapports |
| Stats disputes | `GET /disputes/stats` | Pas export CSV |
| Séries temporelles | `GET /ai/stats/timeline` | À mapper sur le libellé « rapport périodique » |
| Liste alertes | `GET /transactions?status=VERIFY` & `BLOCK` | Pas agrégat mensuel ni fichier CSV serveur |
| Réentraînement | `POST /ml/retrain` | Pas d’historique GET |

---

## 6. Synthèse « checklist » pour le backend

- [ ] `GET` synthèse transactions par statut sur période (`from` / `to`)
- [ ] `GET` export CSV (ou job async) alertes / transactions filtrées sur période
- [ ] `GET` historique paginé des réentraînements ML
- [ ] (Optionnel) Entrées dans `GET /bankapi/config` → `endpoints.reportTransactionSummary`, `endpoints.reportAlertsExport`, `endpoints.mlRetrainHistory`
- [ ] OpenAPI / Swagger mis à jour + exemples de réponses

---

*Document rédigé pour cadrer la page Rapports du dashboard anti-fraude — à ajuster selon les choix d’implémentation Prisma / auth du backend.*
