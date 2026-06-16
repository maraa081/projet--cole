# 11. Organisation du travail en équipe

## 👥 Composition de l'équipe (Groupe A — SGP30)

Notre équipe est composée de **5 membres**, chacun avec un rôle défini :

| Rôle | Responsabilités |
|------|----------------|
| **Chef de projet** | Coordination, communication inter-équipes, suivi d'avancement, présentation |
| **Électronicien** | Câblage SGP30, firmware STM32, tests I²C, debug série |
| **Développeur backend** | API REST (Express), base de données (SQLite + MySQL), endpoints capteurs |
| **Développeur frontend** | Pages HTML/CSS, Chart.js, intégration API, dashboard, design |
| **DevOps / Intégration** | Pont série (Python/PS), déploiement, tests, documentation |

---

## 📅 Planning sur 2 semaines

### Semaine 1

| Jour | Matin | Après-midi |
|------|-------|------------|
| **Lundi** | Réunion de cadrage (30 élèves) — choix cas d'usage SmartVend | Constitution des équipes, setup environnement dev |
| **Mardi** | Électronique : câblage SGP30 + test I²C | Informatique : structure du serveur Node.js |
| **Mercredi** | Électronique : firmware STM32 (lecture SGP30) | Informatique : API REST + première page |
| **Jeudi** | Test chaîne complète : STM32 → Série → API | Informatique : intégration Three.js + Chart.js |
| **Vendredi** | Point inter-équipes : connexion MySQL partagée | Debug, tests, correction bugs |

### Semaine 2

| Jour | Matin | Après-midi |
|------|-------|------------|
| **Lundi** | Finalisation fonctionnalités (alertes, stats, admin) | Design final (glassmorphism, responsive) |
| **Mardi** | Intégration BDD partagée (données des 6 groupes) | Tests inter-équipes, corrections |
| **Mercredi** | Éco-conception + accessibilité | Sécurité + déploiement |
| **Jeudi** | Répétition soutenance | Bug fixes finaux |
| **Vendredi** | **SOUTENANCE 🎓** | |

---

## 🔄 Méthodologie de travail

### Communication
- **Teams :** Canal dédié pour les questions aux professeurs
- **Messages :** Groupe de chat pour les 30 élèves
- **Points quotidiens :** 15 min chaque matin pour synchroniser l'équipe

### Outils
- **Git :** `maraa081/projet--cole` (GitHub) — versionnement du code
- **Node.js :** Serveur de développement local (port 3040)
- **PuTTY :** Connexion série COM5 pour debug STM32
- **VS Code :** IDE principal

### Répartition des rôles inter-équipes
- Un **référent** par équipe pour les décisions collectives
- Un **référent BDD** pour gérer la base MySQL partagée
- Un **référent électronique** pour coordonner les types de capteurs

---

## 🎯 Points clés d'organisation

1. **Décisions rapides** : Le projet dure 2 semaines → pas de temps pour l'indécision
2. **Parallélisation** : Électronique et informatique en simultané dès le jour 2
3. **Tampon de sécurité** : Jour J-1 réservé aux imprévus et bugs
4. **Inter-équipes** : Communication constante via le référent BDD
5. **Documentation** : Chaque membre documente son travail au fil de l'eau

---

## 📊 Charges estimées

| Domaine | Charge estimée | Répartition |
|---------|:--------------:|:-----------:|
| Électronique (câblage + firmware) | ~15h | 1 personne plein temps |
| Backend (API + BDD) | ~20h | 1–2 personnes |
| Frontend (pages + design + 3D) | ~25h | 1–2 personnes |
| Intégration (pont série + tests) | ~10h | 1 personne |
| Coordination / doc / soutenance | ~10h | Tous |
| **Total équipe** | **~80h** | **5 membres × ~16h chacun** |
