# 8. Fonctionnalités bonus

## ✅ Fonctionnalités de base (requises)

| Fonctionnalité | Implémentée | Détails |
|---------------|:-----------:|---------|
| Page d'accueil | ✅ | `index.html` — présentation + navigation |
| Page d'inscription/connexion | ✅ | `mysql-admin.html` — interface admin BDD partagée |
| Gestion capteurs/actionneurs | ✅ | `capteurs.html` — données temps réel + alertes |
| Affichage données capteurs | ✅ | Graphiques Chart.js + cartes live + tableau |

## ⭐ Fonctionnalités bonus (au-delà du minimum)

### 1. 📊 Graphiques de données des capteurs

**Chart.js avec double axe Y** pour visualiser TVOC et eCO₂ simultanément :

```javascript
new Chart(document.getElementById('sgp30-chart'), {
    type: 'line',
    data: {
        labels, // timestamps
        datasets: [
            { label: 'TVOC (ppb)', borderColor: '#6c5ce7', yAxisID: 'y' },
            { label: 'eCO₂ (ppm)', borderColor: '#00cec9', yAxisID: 'y1' }
        ]
    },
    options: {
        responsive: true,
        scales: {
            y:  { position: 'left',  title: { text: 'TVOC (ppb)' } },
            y1: { position: 'right', title: { text: 'eCO₂ (ppm)' }, grid: { drawOnChartArea: false } }
        }
    }
});
```
- Historique de la dernière heure (60 points)
- Mise à jour automatique toutes les 5 secondes
- Interaction : survol des points, zoom, légende

### 2. 🚨 Système d'alerte automatique

Alertes générées automatiquement côté serveur quand les seuils sont dépassés :

| Seuil | TVOC | eCO₂ | Action |
|-------|------|------|--------|
| OK | < 100 ppb | < 500 ppm | Rien |
| ALERTE | 100–200 ppb | 500–1000 ppm | Insertion table `alertes` + affichage dans dashboard |
| DANGER | > 200 ppb | > 1000 ppm | Insertion + highlight rouge + message critique |

```javascript
// Serveur : détection automatique
if (status === 'ALERTE' || status === 'DANGER') {
    const msgs = {
        ALERTE: `Niveau anormal - TVOC ${tvoc} ppb / eCO2 ${eco2} ppm`,
        DANGER: `FUITE CRITIQUE - TVOC ${tvoc} ppb / eCO2 ${eco2} ppm`
    };
    db.prepare('INSERT INTO alertes VALUES (?,?,?,?,?)').run(ts, status, tvoc, eco2, msgs[status]);
}
```

### 3. 🖥️ Visualisation 3D interactive (Three.js)

Distributeur automatique modélisé en 3D :
- Machine avec vitre transparente, étagères, éclairage LED
- Produits modélisés en cylinders avec leurs couleurs réelles
- Contrôle orbital (rotation, zoom, panoramique)
- Rotation automatique avec `autoRotate`
- **Tooltip interactif :** survol → infos produit
- Ombres dynamiques et matériaux PBR

### 4. 📈 Statistiques et KPIs

Dashboard admin avec :
- **Widgets :** Total produits, stock total, nombre de commandes, produits en stock faible
- **Dernière vente** avec timestamp
- Affichage conditionnel (couleur rouge si stock faible)

### 5. 🔄 Synchronisation multi-base

- SQLite locale (données brutes, persistantes)
- MySQL partagée (interopérabilité avec les 5 autres groupes)
- Sync automatique à chaque mesure
- Sync manuelle via `GET /api/sync`
- API d'exploration des deux bases (`/api/bdd/locale`, `/api/bdd/partagee`)

### 6. 🎨 Design moderne (glassmorphism)

- Thème dark avec dégradé violet/cyan
- Effets de verre (backdrop-filter: blur)
- Animations CSS (pulse pour données live)
- Police Inter (Google Fonts)
- Adapté mobile (responsive grid)

### 7. 📱 Temps réel (polling)

- Données SGP30 rafraîchies toutes les **100ms**
- Graphiques + alertes + autres capteurs rafraîchis toutes les **5s**
- Indicateur visuel "données temps réel" avec point animé

### 8. 🗄️ Interface BDD complète

- Visualisation de toutes les tables SQLite locales
- Visualisation des tables MySQL partagées
- Requêtes SQL personnalisées (lecture seule sécurisée)
- Admin MySQL intégré

### 9. 🔌 Architecture modulaire

Les capteurs supplémentaires sont supportés via :
- `POST /api/capteurs` — endpoint générique pour tout groupe
- `GET /api/capteurs/tous` — dernière valeur de chaque capteur
- Pas de modification serveur nécessaire pour ajouter un nouveau capteur

---

## 📊 Synthèse

| Catégorie | Bonus réalisé |
|-----------|:-------------:|
| Graphiques Chart.js | ✅ |
| Système d'alerte | ✅ |
| Web services externes | ✅ (Three.js CDN, Chart.js CDN, Google Fonts) |
| Visualisation 3D | ✅ |
| Design éco-responsable | ✅ (CSS léger, pas de framework lourd) |
| Multi-base (locale + partagée) | ✅ |
| Temps réel | ✅ |
| Interface BDD | ✅ |
