# 7. Communication STM32 → Web

## 📡 Chaîne complète de communication

```
┌──────────┐      ┌───────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
│ SGP30    │ I²C  │ NUCLEO-   │ UART │ Windows  │ TCP  │ WSL/     │ HTTP │ Site     │
│ Capteur  │──────│ STM32     │──────│ COM5     │──────│ Gateway  │──────│ SmartVend│
│ (gaz)    │      │ Firmware  │      │ (PS)     │      │ (Python) │      │ (Node.js)│
└──────────┘      └───────────┘      └──────────┘      └──────────┘      └──────────┘
                                                                              │
                                                                              │ HTTP
                                                                              ▼
                                                                      ┌──────────┐
                                                                      │ Browser  │
                                                                      │ (Client) │
                                                                      └──────────┘
```

## 🔄 Détail du flux

### Étape 1 : Acquisition (STM32 + SGP30)
```
SGP30 ──I²C──> STM32 (PB6/PB7)
  │
  ├── Lecture registre TVOC (0x58, commande 0x2008)
  ├── Lecture registre eCO₂ (0x58, commande 0x200B)
  └── Formatage JSON
```

### Étape 2 : Transmission série (STM32 → PC)
```
STM32 (UART) ──115200 bauds──> COM5 (Windows)
  │
  └── {"tvoc":45,"eco2":420,"status":"OK","id":0}\n
```

### Étape 3 : Pont TCP (PowerShell → WSL)
```powershell
# bridge_com5.ps1
$port = SerialPort "COM5",115200
$tcp  = TcpClient("172.30.62.238", 9090)

while ($true) {
    $line = $port.ReadLine()           # Lire depuis COM5
    $tcp.Write($line + "\n")           # Envoyer vers WSL
}
```

### Étape 4 : Gateway Python (WSL)
```python
# serial_bridge.py
server = socket(AF_INET, SOCK_STREAM)
server.bind(('0.0.0.0', 9090))
conn = server.accept()                  # Attente Windows

while True:
    data = conn.recv(4096)              # Recevoir de Windows
    payload = json.loads(data)          # Parser JSON
    requests.post(URL_API, json=payload) # Envoyer à Node.js
```

### Étape 5 : API Node.js
```javascript
// server.js — POST /api/mesures
app.post('/api/mesures', (req, res) => {
    const { tvoc, eco2, status } = req.body;
    
    // 1. Stocker en SQLite locale
    db.prepare('INSERT INTO mesures (...) VALUES (...)').run(ts, tvoc, eco2, status, sample);
    
    // 2. Sync vers MySQL partagée
    if (mysqlConn) {
        mysqlConn.query('INSERT INTO emissions (co2_emission, tvoc) VALUES (?, ?)', [eco2, tvoc]);
    }
    
    // 3. Alerte automatique si nécessaire
    if (status === 'DANGER') {
        db.prepare('INSERT INTO alertes (...) VALUES (...)').run(ts, status, tvoc, eco2, message);
    }
    
    res.json({ id: result.lastInsertRowid, status: 'ok' });
});
```

### Étape 6 : Affichage temps réel (Frontend)
```javascript
// capteurs.js — Rafraîchissement toutes les 100ms
setInterval(async () => {
    const data = await fetch('/api/mesures/last').then(r => r.json());
    
    // Mise à jour des 4 cartes live
    document.getElementById('sgp30-live').innerHTML = `
        <div class="stat-card">TVOC: ${data.tvoc} ppb</div>
        <div class="stat-card">eCO₂: ${data.eco2} ppm</div>
        <div class="stat-card">Status: ${data.status}</div>
        <div class="stat-card">Sample #${data.id}</div>
    `;
}, 100);
```

---

## ⏱️ Performances

| Étape | Latence approximative |
|-------|----------------------|
| Acquisition SGP30 | ~50ms (temporel) |
| I²C STM32 | ~10ms |
| UART → PC | ~15ms (115200 bauds) |
| TCP Windows → WSL | ~5ms |
| HTTP → API | ~5ms |
| SQLite write | ~2ms |
| MySQL sync | ~20ms |
| **Total boucle** | **~100ms** |

---

## 🔁 Alternative sans Windows

Si le serveur tourne directement sous Linux :
```bash
# Pas besoin de bridge Windows
python3 gateway.py --port /dev/ttyACM0 --url http://localhost:3040/api/mesures
```
Le port série `/dev/ttyACM0` est directement accessible depuis le même système que le serveur Node.js.
