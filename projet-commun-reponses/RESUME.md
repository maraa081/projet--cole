# Projet Commun — SmartVend — Résumé 📋

## 🎯 Objectifs
Projet complet (Info + Élec + Équipe) : site Web IoT + capteur/actionneur + travail en équipe. 30 élèves, 6 équipes, 2 semaines.

## 📌 Cas d'usage
**SmartVend** — Distributeur automatique connecté. 6 capteurs (gaz, température, distance, lumière, mouvement, son) → 1 BDD MySQL partagée → Dashboard temps réel.

## 👥 6 équipes
| Groupe | Capteur | Données |
|--------|---------|---------|
| A (nous) | SGP30 Gaz | TVOC (ppb), eCO₂ (ppm) |
| B | DHT22 | Température (°C), Humidité (%) |
| C | HC-SR04 | Distance (cm) |
| D | LDR | Luminosité (lux) |
| E | PIR | Mouvement (détection) |
| F | Microphone | Son (dB) |

## 💻 Site Web
- **Backend :** Node.js + Express (port 3040), SQLite locale + MySQL partagée
- **Frontend :** HTML/CSS vanilla (glassmorphism), Three.js, Chart.js
- **Pages :** Accueil, Distributeur 3D, Capteurs temps réel, Admin (CRUD produits), BDD
- **22 endpoints API** — capteurs, produits, mesures, alertes, commandes, stats, BDD

## 🔧 Capteur SGP30 (Électronique)
- MEMS multi-gaz, I²C (adresse 0x58), broches PB6/PB7 sur NUCLEO-STM32
- TVOC : 0–60000 ppb / eCO₂ : 400–60000 ppm
- Seuils : OK < 100ppb 🔵 / ALERTE 100–200 🟡 / DANGER > 200 🔴

## 📡 Communication
SGP30 → I²C → STM32 → UART (COM5) → PowerShell → TCP → Python → HTTP → API Node.js → SQLite + MySQL → Frontend (polling 100ms)

## ⭐ Bonus
Graphiques double axe Y • Alertes automatiques • 3D interactive • Dashboard KPIs • Sync multi-base • Design moderne

## 🌱 Éco-conception
Site ~250 KB total, vanilla JS (pas de framework lourd). Score ~80/100. Améliorations : WebSocket > polling, self-host fonts.

## 🔒 Sécurité
Requêtes paramétrées (pas d'injection SQL), inputs validés, API SQL sécurisée (SELECT only), credentials côté serveur. À faire : HTTPS, .env, helmet.

## ♿ Accessibilité
Contraste OK, sémantique HTML, labels formulaires. À faire : ARIA, skip-to-content, navigation clavier.

## 👥 Organisation
5 rôles (chef, électronicien, backend, frontend, devops). Planning 2 semaines. Communication Teams + points quotidiens.

## 🎓 Soutenance (19 juin)
1. Cas d'usage (2 slides, 3min) — 1 élève
2. Organisation 30 élèves (2 slides, 3min) — 1 élève
3. Technique équipe (10min) — capteur + site + communication + bonus + éco/sécu/access

## 🔮 Perspectives
WebSocket, auth JWT, HTTPS, déploiement ISEP, app mobile, ML prédictif.

---

> *1332 lignes de réponses détaillées disponibles dans les fichiers `.md` numérotés.*
