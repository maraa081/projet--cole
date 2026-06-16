# 12. Plan de soutenance

## 🎓 Structure de la présentation (15–20 min total)

---

### Partie 1 : Cas d'usage du groupe (2 slides — 3 min)
*Présenté par 1 élève désigné*

**Slide 1 — Le concept SmartVend**
- Distributeur automatique connecté nouvelle génération
- Contexte : école, bureau, espace public
- Problèmes résolus : gestion de stock, qualité de l'air, maintenance prédictive

**Slide 2 — Les 6 capteurs et leurs rôles**
| Groupe | Capteur | Rôle dans SmartVend |
|--------|---------|---------------------|
| A (nous) | SGP30 (Gaz) | Qualité de l'air ambiant |
| B | DHT22 (Température) | Confort thermique |
| C | HC-SR04 (Distance) | Niveau de remplissage |
| D | LDR (Lumière) | Éclairage adaptatif |
| E | PIR (Mouvement) | Détection client |
| F | Microphone (Son) | Analyse environnementale |

---

### Partie 2 : Organisation à 30 élèves (2 slides — 3 min)
*Présenté par 1 élève désigné*

**Slide 3 — Organisation des 6 équipes**
- 30 élèves = 6 équipes × 5 membres
- 1 cas d'usage commun
- 1 BDD MySQL partagée
- Référents : BDD, technique, coordination

**Slide 4 — Planning et méthodologie**
- 2 semaines intensives
- Sprint 1 : Setup + câblage + API
- Sprint 2 : Intégration + finalisation
- Communication (Teams) + points quotidiens

---

### Partie 3 : Présentation technique de l'équipe (10 min)
*Notre équipe — Groupe A (SGP30)*

#### 3.1. Capteur choisi : SGP30 (2 min)
- Capteur MEMS multi-gaz (TVOC + eCO₂)
- Interface I²C (adresse 0x58)
- Plages : 0–60000 ppb / 400–60000 ppm
- Brochage : VDD (3.3V), GND, SDA (PB7), SCL (PB6)

#### 3.2. Site Web SmartVend (3 min)
- **Backend :** Node.js + Express (port 3040)
- **Frontend :** HTML/CSS vanilla, design glassmorphism
- **BDD :** SQLite locale + MySQL partagée
- **Pages :**
  - `/` — Accueil (présentation)
  - `/distributeur` — 3D Three.js interactif
  - `/capteurs` — Données temps réel + graphiques + alertes
  - `/admin` — CRUD produits, stats
  - `/bdd` — Visualisation des deux bases

#### 3.3. Communication capteur → Web (2 min)
```
SGP30 → I²C → STM32 → UART (COM5)
  → PowerShell → TCP → Python Gateway
    → HTTP POST → API Node.js
      → SQLite + MySQL
        → Frontend (polling 100ms)
```

#### 3.4. Fonctionnalités bonus (1 min)
- 📊 Graphiques Chart.js double axe Y
- 🚨 Alertes automatiques (ALERTE/DANGER)
- 🖥️ Visualisation 3D Three.js
- 🔄 Sync multi-base (locale + partagée)
- 📈 Dashboard admin avec KPIs

#### 3.5. Éco-conception, sécurité, accessibilité (1 min)
- Site léger (~250 KB total)
- Protection injection SQL (requêtes paramétrées)
- Accessibilité : contrastes, labels, sémantique HTML
- À améliorer : ARIA, skip-to-content, HTTPS

#### 3.6. Conclusion (1 min)
- ✅ Projet complet et fonctionnel
- ✅ Collaboration inter-équipes réussie
- ✅ Compétences : électronique + informatique + organisation
- 🎯 Leçons apprises : importance de la communication, parallélisation

---

## 🎤 Questions possibles du jury

| Question | Réponse |
|----------|---------|
| Pourquoi un capteur de gaz dans un distributeur ? | Sécurité incendie/qualité de l'air + détection fuite gaz |
| Comment gérez-vous la concurrence d'accès BDD ? | MySQL gère les locks, SQLite en WAL mode |
| Que se passe-t-il si le capteur tombe en panne ? | Données simulées en fallback (seed SQL) |
| Comment scalez-vous à plus de capteurs ? | API générique `POST /api/capteurs` |
| Pourquoi pas de framework frontend ? | Performance, légèreté, éco-conception |
| Quels web services externes utilisez-vous ? | Three.js CDN, Chart.js CDN, Google Fonts |

---

## 🏆 Prix possibles

- **Projet le plus abouti** → Notre force : intégration complète + 3D + alertes
- **Projet le plus original** → SmartVend : thème original et bien exécuté
