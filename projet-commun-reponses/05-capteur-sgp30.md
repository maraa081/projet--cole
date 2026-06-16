# 5. Capteur SGP30 — Partie Électronique

## 🧪 Le capteur SGP30

Le **SGP30** est un capteur de qualité de l'air fabriqué par Sensirion. C'est un capteur MEMS multi-gaz avec sortie numérique I²C.

### Caractéristiques techniques

| Paramètre | Valeur |
|-----------|--------|
| **TVOC** | 0–60000 ppb (Composés Organiques Volatils Totaux) |
| **eCO₂** | 400–60000 ppm (CO₂ équivalent) |
| **Précision TVOC** | ±15% (lecture typique) |
| **Précision eCO₂** | ±15% (lecture typique) |
| **Interface** | I²C (adresse 0x58) |
| **Tension** | 1.62V – 1.98V (ou 3.3V avec régulateur intégré) |
| **Consommation** | 48 mA (actif) / 0.5 µA (veille) |
| **Temps de chauffe** | ~15s pour première mesure fiable |
| **Calibration** | Automatique (baseline stockée) |

### Brochage et câblage (sur NUCLEO-STM32)

```
SGP30                     NUCLEO-STM32
┌─────┐
│ VDD ├────────────── 3.3V (broche 3.3V)
│ GND ├────────────── GND
│ SDA ├────────────── PB7 (I²C data)
│ SCL ├────────────── PB6 (I²C clock)
└─────┘
```

### Schéma de câblage

```
      ┌──────────────┐
      │   NUCLEO-    │
      │   STM32      │
      │              │
      │ PB6 (SCL) ───┼──────────┬────────── SCL (SGP30)
      │ PB7 (SDA) ───┼──────────┬────────── SDA (SGP30)
      │ 3.3V     ────┼──────────┬────────── VDD (SGP30)
      │ GND      ────┼──────────┬────────── GND (SGP30)
      └──────────────┘
                       │
                  ┌────┴────┐
                  │ 4.7kΩ   │ pull-up I²C
                  └─────────┘
```

> **Note :** Les résistances de pull-up I²C (4.7kΩ) sont généralement déjà présentes sur la carte NUCLEO.

---

## 💻 Firmware STM32

Le firmware embarqué sur la NUCLEO-STM32 effectue :

1. **Initialisation I²C** sur les broches PB6/PB7
2. **Configuration du SGP30** (adresse 0x58)
3. **Boucle principale :**
   - Lecture des registres TVOC et eCO₂ toutes les ~1s
   - Formatage en JSON : `{"tvoc": 45, "eco2": 420, "status": "OK", "id": 0}`
   - Envoi sur le port série (UART) à 115200 bauds

### Format des données transmises

```json
// Mesure normale
{"tvoc":45,"eco2":420,"status":"OK","id":0}

// Alerte (seuil dépassé)
{"tvoc":120,"eco2":520,"status":"ALERTE","id":6}

// Danger (seuil critique)
{"tvoc":250,"eco2":1200,"status":"DANGER","id":16}

// Message d'initialisation
{"boot":"SGP30 ready","baseline":{"tvoc":48,"eco2":428}}

// Erreur capteur
{"error":"SGP30 communication failed"}
```

### Seuils d'alerte (configurés dans le firmware)

| Status | TVOC (ppb) | eCO₂ (ppm) | Interprétation |
|--------|-----------|-------------|----------------|
| ✅ OK | < 100 | < 500 | Air sain |
| 🔶 ALERTE | 100–200 | 500–1000 | Air dégradé |
| 🚨 DANGER | > 200 | > 1000 | Air toxique / fuite |

---

## 📡 Liaison STM32 → PC

La communication entre la NUCLEO et le PC se fait via :
- **Port série :** COM5 (Windows) ou /dev/ttyACM0 (Linux)
- **Débit :** 115200 bauds, 8N1
- **Format :** JSON ligne par ligne (chaque ligne = une mesure)

### Ponts de communication

Deux implémentations sont disponibles :

1. **PowerShell** (`bridge_com5.ps1`) — pour Windows :
   - Ouvre COM5 en lecture
   - Relaie les données vers le serveur TCP dans WSL2
   - IP WSL configurée : `172.30.62.238:9090`

2. **Python** (`serial_bridge.py` / `gateway.py`) — pour Linux/WSL :
   - Écoute sur TCP port 9090
   - Reçoit les données de Windows
   - Poste vers l'API Node.js (`POST /api/mesures`)
