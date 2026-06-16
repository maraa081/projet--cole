# 6. Base de données partagée

## 🗄️ Architecture des bases

Le projet utilise **deux bases de données** :

```
┌─────────────────────────────┐      ┌─────────────────────────────┐
│     SQLite (locale)         │      │     MySQL (partagée)        │
│  db/distributeur.db         │      │  mysql.mrlojnat.fr:3306/app │
│                             │      │                             │
│  - produits                 │      │  - temperature_humidite     │
│  - donnees_capteurs         │      │  - luminosite               │
│  - mesures (SGP30)          │      │  - emissions (nos données)  │
│  - alertes (SGP30)          │      │  - utilisateurs             │
│  - historique_commandes     │      │                             │
└─────────────────────────────┘      └─────────────────────────────┘
```

---

## 📂 Base SQLite (locale)

### Table `produits`
```sql
CREATE TABLE produits (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nom       TEXT NOT NULL,
    type      TEXT NOT NULL CHECK(type IN ('canette','snack','bouteille','autre')),
    prix      REAL NOT NULL DEFAULT 1.50,
    quantite  INTEGER NOT NULL DEFAULT 10,
    image_url TEXT DEFAULT '',
    couleur   TEXT DEFAULT '#ff6b35',
    en_stock  INTEGER NOT NULL DEFAULT 1,
    date_ajout DATETIME DEFAULT CURRENT_TIMESTAMP
);
```
Données initiales : 10 produits (Coca-Cola, Orangina, Ice Tea, Oasis, Kit Kat, Mars, Snickers, Eau, Monster, Pringles)

### Table `mesures` (SGP30)
```sql
CREATE TABLE mesures (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    tvoc      INTEGER NOT NULL,
    eco2      INTEGER NOT NULL,
    status    TEXT NOT NULL,        -- 'OK', 'ALERTE', 'DANGER'
    sample    INTEGER DEFAULT 0
);
```
Données initiales : 26 mesures simulées avec TVOC: 38–310, eCO₂: 415–1500

### Table `alertes` (SGP30)
```sql
CREATE TABLE alertes (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    type      TEXT NOT NULL,        -- 'ALERTE', 'DANGER'
    tvoc      INTEGER,
    eco2      INTEGER,
    message   TEXT
);
```
Alertes générées automatiquement quand status = ALERTE ou DANGER.

### Table `donnees_capteurs`
```sql
CREATE TABLE donnees_capteurs (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    groupe    TEXT NOT NULL,
    capteur   TEXT NOT NULL,
    valeur    REAL NOT NULL,
    unite     TEXT DEFAULT '',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```
Données simulées des 5 autres groupes.

### Table `historique_commandes`
```sql
CREATE TABLE historique_commandes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    produit_id INTEGER,
    quantite   INTEGER NOT NULL,
    total      REAL NOT NULL,
    date       DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (produit_id) REFERENCES produits(id)
);
```

---

## 🌐 Base MySQL (partagée — inter-équipes)

### Configuration
```
Hôte   : mysql.mrlojnat.fr
Port   : 3306
Utilisateur : g3d
Base   : app
```

### Tables partagées

**`temperature_humidite`** (Groupe B)
- Stocke température et humidité ambiante

**`luminosite`** (Groupe D)
- Stocke les valeurs de luminosité

**`emissions`** (Notre groupe — A)
- `co2_emission` : nos données eCO₂
- `tvoc` : nos données TVOC

**`utilisateurs`** (Tous les groupes)
- Comptes utilisateurs partagés

---

## 🔄 Synchronisation SQLite → MySQL (notre groupe)

Notre serveur Node.js synchronise automatiquement les données du SGP30 :

1. **Mesure reçue** → stockée dans SQLite (`mesures`)
2. **Dans la foulée** → INSERT dans MySQL (`emissions`) via connexion persistante
3. **Sync manuelle** possible via `GET /api/sync` (sync toutes les mesures SQLite → MySQL)

```javascript
// Extrait du mécanisme de sync
const mesures = db.prepare('SELECT * FROM mesures ORDER BY id').all();
for (const m of mesures) {
    mysqlConn.query('INSERT INTO emissions (co2_emission, tvoc) VALUES (?, ?)', [m.eco2, m.tvoc]);
}
```

### API d'accès aux données

| Endpoint | Origine | Usage |
|----------|---------|-------|
| `GET /api/bdd/locale` | SQLite | Toutes les tables locales |
| `GET /api/bdd/partagee` | MySQL | Tables partagées (lecture seule) |
| `GET /api/partage/tout` | MySQL | Dernières valeurs température + luminosité |
| `GET /api/partage/temperatures` | MySQL | Historique températures |
| `GET /api/partage/luminosite` | MySQL | Historique luminosité |
| `POST /api/sql` | MySQL | Requête SELECT sécurisée |
