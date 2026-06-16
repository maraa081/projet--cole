# 2. Cas d'usage — SmartVend

## 🎯 Scénario retenu

**SmartVend** est un **distributeur automatique connecté** nouvelle génération.

Il s'agit d'un distributeur de boissons et snacks installé dans un espace public (école, bureau, gare) qui utilise des capteurs IoT pour :
- **Surveiller la qualité de l'air ambiant** (capteur gaz SGP30)
- **Mesurer la température ambiante** (capteur DHT22)
- **Détecter la présence de clients** (capteur PIR)
- **Surveiller le niveau de remplissage** (capteur ultrason HC-SR04)
- **Gérer l'éclairage intelligent** (capteur LDR)
- **Analyser l'environnement sonore** (microphone)

## 📖 Description fonctionnelle

### Comment ça marche ?

1. Un client s'approche du distributeur
2. Le capteur **PIR** détecte sa présence → l'écran s'allume
3. Le client voit les produits disponibles via l'interface 3D
4. Il sélectionne un produit → commande enregistrée
5. Le stock est mis à jour en temps réel
6. Simultanément, le **SGP30** surveille la qualité de l'air :
   - Si les composés organiques augmentent anormalement → 🔶 **ALERTE**
   - Si un seuil critique est franchi → 🚨 **DANGER** (possible fuite)
7. Les données de tous les capteurs sont stockées dans la **BDD partagée MySQL**

### Problèmes résolus

| Problème | Solution SmartVend |
|----------|-------------------|
| Gestion de stock manuelle | Mise à jour automatique via API |
| Qualité de l'air non surveillée | Capteur SGP30 temps réel + alertes |
| Pas de visibilité sur les ventes | Dashboard admin + statistiques |
| Consommation énergétique | Éclairage adaptatif (LDR + PIR) |
| Maintenance réactive | Alertes automatiques (stock faible, gaz) |

## 📊 Acteurs du système

| Acteur | Rôle |
|--------|------|
| **Client** | Consulte les produits, passe commande |
| **Administrateur** | Gère les stocks, les produits, suit les ventes |
| **Système IoT** | 6 capteurs envoient leurs données |
| **API REST** | Point d'entrée unique pour toutes les données |
| **BDD partagée** | MySQL commune aux 6 groupes |
