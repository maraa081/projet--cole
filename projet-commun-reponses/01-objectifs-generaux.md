# 1. Objectifs généraux du projet

## Objectif 1 : Réaliser un projet complet (Informatique + Électronique + Travail en équipe)

Le projet **SmartVend** est un projet transverse qui couvre les trois domaines :

### 🔧 Électronique
- **Carte utilisée :** NUCLEO-STM32 (microcontrôleur ARM)
- **Capteur :** SGP30 — capteur de qualité de l'air mesurant les Composés Organiques Volatils (TVOC) et le CO₂ équivalent (eCO₂)
- **Interface :** I²C (communication numérique avec le microcontrôleur)
- **Câblage :** Alimentation 3.3V, GND, SDA (PB7), SCL (PB6)

### 💻 Informatique
- **Backend :** Serveur Node.js + Express, port 3040
- **Frontend :** HTML/CSS vanilla moderne (design glassmorphism)
- **Base de données locale :** SQLite (SQLite3) avec WAL mode
- **Base de données partagée :** MySQL (serveur `mysql.mrlojnat.fr`)
- **Visualisation 3D :** Three.js (distributeur interactif)
- **Graphiques :** Chart.js (données capteurs en temps réel)

### 👥 Travail en équipe
- **30 élèves** répartis en **6 équipes de 5**
- **1 cas d'usage commun** choisi collectivement
- **1 base de données partagée** inter-équipes
- Chaque équipe gère son capteur/actionneur spécifique

---

## Objectif 2 : Créer un site Web de gestion de capteurs/actionneurs

Le site SmartVend permet de :

- **Visualiser** les données des 6 capteurs en temps réel
- **Gérer** les produits du distributeur (CRUD complet)
- **Interagir** avec la vue 3D du distributeur
- **Consulter** l'historique des mesures et les alertes
- **Accéder** à la base de données partagée des 6 groupes

**Pages :**
| Page | Route | Description |
|------|-------|-------------|
| Accueil | `/` | Présentation du projet, features, navigation |
| Distributeur 3D | `/distributeur` | Visualisation Three.js interactive |
| Capteurs | `/capteurs` | Données temps réel + graphiques + alertes |
| Admin | `/admin` | CRUD produits, stats, commandes |
| BDD | `/bdd` | Visualisation des bases SQLite + MySQL |

---

## Objectif 3 : Créer un capteur/actionneur

**Notre équipe (Groupe A) : Capteur de gaz SGP30**

Le SGP30 est un capteur MEMS multi-gaz avec :
- **TVOC :** Composés Organiques Volatils Totaux (0–60000 ppb)
- **eCO₂ :** CO₂ équivalent (400–60000 ppm)
- **Calibration automatique** (baseline stockée en EEPROM)
- **Précision :** ±15% pour TVOC, ±15% pour eCO₂
- **Interface :** I²C (adresse 0x58)

---

## Objectif 4 : Démontrer ses facultés de travail en équipe

- Organisation quotidienne avec répartition des rôles (SCRUM-like)
- Communication via Teams et canal de discussion dédié
- Points quotidiens d'avancement
- Intégration inter-équipes via la BDD MySQL partagée
- Résolution collective des problèmes techniques
