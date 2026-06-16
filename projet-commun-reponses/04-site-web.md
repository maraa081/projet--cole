# 4. Site Web — Pages et fonctionnalités

## 🏗️ Architecture générale

- **Backend :** Node.js + Express `server.js` (port 3040)
- **Base locale :** SQLite (`db/distributeur.db`)
- **Base partagée :** MySQL (`mysql.mrlojnat.fr:3306`)
- **Frontend :** HTML5 / CSS3 vanilla (design glassmorphism)
- **Templating :** Fichiers HTML statiques servis par Express

---

## 📄 Pages du site

### 1. Page d'accueil (`/` — `index.html`)
- Hero section avec titre + description du projet
- 6 cartes de features (Distributeur, Capteurs IoT, BDD, Électronique, Dashboard, Admin)
- Liste des 6 groupes et leurs capteurs
- Navigation vers toutes les sections

### 2. Distributeur 3D (`/distributeur` — `distributeur.html`)
- Visualisation Three.js interactive du distributeur
- **Fonctionnalités 3D :**
  - Machine avec vitre transparente, étagères, éclairage LED
  - Cannettes/produits colorés sur les étagères
  - Contrôles Orbital (rotation, zoom, panoramique)
  - Rotation automatique
  - Ombres portées
- **Tooltip interactif :** survol d'un produit → infos (nom, prix, stock)
- **Grille produits** sous la vue 3D avec statut stock

### 3. Capteurs (`/capteurs` — `capteurs.html`)
- **Données SGP30 en temps réel :**
  - TVOC en direct (rafraîchissement toutes les 100ms)
  - eCO₂ en direct
  - Status (OK/ALERTE/DANGER) avec couleur
  - Échantillon # courant
- **Graphique Chart.js** double axe Y :
  - TVOC (ppb) en violet, axe Y gauche
  - eCO₂ (ppm) en cyan, axe Y droit
- **Alertes gaz :** Liste des dernières alertes (ALERTE/DANGER)
- **Base partagée :** Données des autres groupes (température, luminosité)
- **Autres capteurs :** Grille des 6 capteurs avec valeurs actuelles

### 4. Administration (`/admin` — `admin.html`)
- **Statistiques :** Produits, Stock total, Commandes, Stock faible
- **CRUD Produits :**
  - Tableau avec nom, type, prix, stock, statut
  - Ajouter un produit (modal)
  - Modifier un produit (modal pré-rempli)
  - Supprimer un produit (confirmation)
- **Couleur personnalisable** pour chaque produit
- **Commandes récentes :** Tableau avec date, produit, quantité, total
- **Toast notifications** pour feedback utilisateur

### 5. Base de données (`/bdd` — `bdd.html`)
- Visualisation des données des deux bases
- **BDD SQLite locale :** Données du distributeur (produits, mesures, alertes)
- **BDD MySQL partagée :** Données des autres groupes

### 6. MySQL Admin (`/mysql-admin` — `mysql-admin.html`)
- Interface d'administration MySQL
- Visualisation des tables partagées

---

## 🛣️ Routes API

### Produits
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/produits` | Liste tous les produits |
| GET | `/api/produits/:id` | Détail d'un produit |
| POST | `/api/produits` | Ajouter un produit |
| PUT | `/api/produits/:id` | Modifier un produit |
| DELETE | `/api/produits/:id` | Supprimer un produit |

### Capteurs (notre groupe — SGP30)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/mesures` | 60 dernières mesures |
| GET | `/api/mesures/last` | Dernière mesure |
| GET | `/api/mesures/stats` | Statistiques SGP30 |
| POST | `/api/mesures` | Envoyer une mesure SGP30 |
| GET | `/api/alertes` | Alertes gaz |

### Capteurs inter-groupes
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/capteurs` | 50 dernières données tous capteurs |
| GET | `/api/capteurs/gaz` | Données spécifiques gaz |
| GET | `/api/capteurs/tous` | Dernière valeur de chaque capteur |
| POST | `/api/capteurs` | Envoyer une donnée capteur |

### Base partagée MySQL
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/partage/tout` | Dernières valeurs (temp, lum) |
| GET | `/api/partage/temperatures` | Historique températures |
| GET | `/api/partage/luminosite` | Historique luminosité |
| GET | `/api/bdd/locale` | Toute la base SQLite |
| GET | `/api/bdd/partagee` | Toute la base MySQL |
| POST | `/api/sql` | Requête MySQL sécurisée |

### Commandes
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/commandes` | Historique des commandes |
| POST | `/api/commandes` | Passer une commande |
| GET | `/api/stats` | Statistiques du dashboard |

---

## 🎨 Design

- **Palette :** Violet (#6c5ce7), Cyan (#00cec9), Orange (#ff6b35)
- **Background :** Dégradé sombre avec glassmorphism
- **Typographie :** Inter (Google Fonts)
- **Composants :** Cards avec effet de verre, animations, transitions douces
- **Responsive :** Grilles adaptatives (CSS Grid + Flexbox)
