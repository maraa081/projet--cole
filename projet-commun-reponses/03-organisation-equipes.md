# 3. Organisation des 6 équipes

## 📋 Répartition

| Équipe | Nb membres | Capteur / Actionneur | Connexion | Données |
|--------|-----------|---------------------|-----------|---------|
| **Groupe A** (nous) | 5 | **SGP30** — Gaz (TVOC/eCO₂) | I²C | ppb, ppm |
| **Groupe B** | 5 | **DHT22** — Température + Humidité | 1-Wire | °C, %RH |
| **Groupe C** | 5 | **HC-SR04** — Distance (ultrason) | GPIO | cm |
| **Groupe D** | 5 | **LDR** — Luminosité | Analogique | lux |
| **Groupe E** | 5 | **PIR** — Mouvement (présence) | GPIO | détection |
| **Groupe F** | 5 | **Microphone** — Son ambiant | Analogique | dB |

**Total : 30 élèves (6 équipes × 5 membres)**

## 🔄 Intégration inter-équipes

Tous les groupes partagent leurs données via une **base MySQL centrale** (`mysql.mrlojnat.fr:3306`, base `app`).

### Tables partagées MySQL

| Table | Groupes concernés | Données |
|-------|------------------|---------|
| `temperature_humidite` | Groupe B | température, humidité |
| `luminosite` | Groupe D | valeur lux |
| `emissions` | Groupe A (notre groupe) | co2_emission, tvoc |
| `utilisateurs` | Tous | comptes utilisateurs |

**Notre groupe** (A) écrit dans :
- **Base locale SQLite** : table `mesures` (données brutes SGP30)
- **Base partagée MySQL** : table `emissions` (co2_emission, tvoc)

## 🗺️ Architecture inter-équipes

```
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ Groupe A │  │ Groupe B │  │ Groupe C │  │ Groupe D │  │ Groupe E │  │ Groupe F │
│  SGP30   │  │  DHT22   │  │ HC-SR04  │  │   LDR    │  │   PIR    │  │ Micro    │
└────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘
     │              │              │              │              │              │
     └──────────────┴──────────────┴──────────────┴──────────────┴──────────────┘
                                        │
                             ┌──────────▼──────────┐
                             │   MySQL partagé      │
                             │  mysql.mrlojnat.fr   │
                             └─────────────────────┘
                                        │
                             ┌──────────▼──────────┐
                             │    Site SmartVend    │
                             │   (notre frontend)   │
                             └─────────────────────┘
```
