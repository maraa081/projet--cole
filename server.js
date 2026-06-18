const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');
const cors = require('cors');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');

const app = express();

// ─── Configuration ────────────────────────────────────────────
const PORT = process.env.PORT || 3040;
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  const secret = require('crypto').randomBytes(64).toString('hex');
  console.warn('[AUTH] ⚠️  JWT_SECRET non défini — secret généré aléatoirement (les sessions seront perdues au redémarrage). Définissez JWT_SECRET en variable d\'environnement.');
  return secret;
})();
const JWT_EXPIRY = '24h';

const ADMIN_CREDENTIALS = {
  username: process.env.ADMIN_USER || 'maraa',
  password: process.env.ADMIN_PASS || 'admin123'
};

// ─── DB SQLite ─────────────────────────────────────────────────
const db = new Database(path.join(__dirname, 'db', 'distributeur.db'));
db.pragma('journal_mode = WAL');

const schema = require('fs').readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf-8');
db.exec(schema);

// ─── MySQL partagé ────────────────────────────────────────────
let mysqlConn = null;
async function initMySQL() {
  try {
    mysqlConn = await mysql.createConnection({
      host: 'mysql.mrlojnat.fr', port: 3306,
      user: 'g3d', password: 'nNzAsD5%U47qg@KR',
      connectTimeout: 10000, waitForConnections: true, connectionLimit: 1
    });
    await mysqlConn.query('USE app');
    console.log('[MySQL] Connecté');

    setImmediate(async () => {
      try {
        const mesures = db.prepare('SELECT * FROM mesures ORDER BY id').all();
        if (!mesures.length) return;
        const chunks = [];
        for (let i = 0; i < mesures.length; i += 100) {
          const batch = mesures.slice(i, i + 100);
          const vals = batch.map(m => `(${m.eco2},${m.tvoc})`).join(',');
          chunks.push(`INSERT INTO emissions (co2_emission, tvoc) VALUES ${vals}`);
        }
        for (const sql of chunks) { try { await mysqlConn.query(sql); } catch {} }
        const [total] = await mysqlConn.query('SELECT COUNT(*) as t FROM emissions');
        console.log(`[MySQL] Sync — ${total[0].t} émissions`);
      } catch (e) { console.log('[MySQL] Sync:', e.message); }
    });
  } catch (e) {
    console.error('[MySQL]', e.message);
    mysqlConn = null;
  }
}

// ─── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Auth Middleware ───────────────────────────────────────────
function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentification requise' });
  }
  try {
    const decoded = jwt.verify(header.slice(7), JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}

// ─── AUTH API ─────────────────────────────────────────────────

// POST /api/login — Authentification
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Champs requis' });
  }
  if (username !== ADMIN_CREDENTIALS.username || password !== ADMIN_CREDENTIALS.password) {
    return res.status(401).json({ success: false, error: 'Identifiants incorrects' });
  }

  const token = jwt.sign(
    { username, role: 'admin' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );

  res.json({
    success: true,
    token,
    username,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=6c5ce7&color=fff&size=128&bold=true`
  });
});

// GET /api/me — Infos utilisateur depuis le token
app.get('/api/me', authRequired, (req, res) => {
  res.json({
    username: req.user.username,
    role: req.user.role,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(req.user.username)}&background=6c5ce7&color=fff&size=128&bold=true`
  });
});

// GET /api/verify — Vérifier si token valide
app.get('/api/verify', authRequired, (req, res) => {
  res.json({ valid: true, username: req.user.username });
});

// ─── API Produits ─────────────────────────────────────────────

app.get('/api/produits', (req, res) => {
  const produits = db.prepare('SELECT * FROM produits ORDER BY type, nom').all();
  res.json(produits);
});

app.get('/api/produits/:id', (req, res) => {
  const produit = db.prepare('SELECT * FROM produits WHERE id = ?').get(req.params.id);
  if (!produit) return res.status(404).json({ error: 'Produit non trouvé' });
  res.json(produit);
});

// Protégé
app.post('/api/produits', authRequired, (req, res) => {
  const { nom, type, prix, quantite, couleur } = req.body;
  if (!nom || prix === undefined) {
    return res.status(400).json({ error: 'Nom et prix requis' });
  }
  const stmt = db.prepare('INSERT INTO produits (nom, type, prix, quantite, couleur, en_stock) VALUES (?, ?, ?, ?, ?, 1)');
  const result = stmt.run(nom, type || 'autre', prix, quantite || 10, couleur || '#6c5ce7');
  res.json({ id: result.lastInsertRowid, message: 'Produit ajouté' });
});

app.put('/api/produits/:id', authRequired, (req, res) => {
  const { nom, type, prix, quantite, couleur } = req.body;
  const produit = db.prepare('SELECT * FROM produits WHERE id = ?').get(req.params.id);
  if (!produit) return res.status(404).json({ error: 'Produit non trouvé' });

  db.prepare(`UPDATE produits SET
    nom = ?, type = ?, prix = ?, quantite = ?, couleur = ?,
    en_stock = CASE WHEN ? > 0 THEN 1 ELSE 0 END
    WHERE id = ?`).run(
    nom || produit.nom, type || produit.type,
    prix ?? produit.prix, quantite ?? produit.quantite,
    couleur || produit.couleur,
    quantite ?? produit.quantite, req.params.id
  );
  res.json({ message: 'Produit mis à jour' });
});

app.delete('/api/produits/:id', authRequired, (req, res) => {
  db.prepare('DELETE FROM produits WHERE id = ?').run(req.params.id);
  res.json({ message: 'Produit supprimé' });
});

// ─── API Commandes ────────────────────────────────────────────

app.get('/api/commandes', (req, res) => {
  const commandes = db.prepare(`
    SELECT hc.*, p.nom as produit_nom, p.couleur
    FROM historique_commandes hc
    LEFT JOIN produits p ON hc.produit_id = p.id
    ORDER BY hc.date DESC LIMIT 50
  `).all();
  res.json(commandes);
});

app.post('/api/commandes', (req, res) => {
  const { produit_id, quantite } = req.body;
  const produit = db.prepare('SELECT * FROM produits WHERE id = ? AND en_stock = 1').get(produit_id);
  if (!produit) return res.status(400).json({ error: 'Produit indisponible' });
  if (produit.quantite < quantite) return res.status(400).json({ error: 'Stock insuffisant' });

  db.prepare('INSERT INTO historique_commandes (produit_id, quantite, total) VALUES (?, ?, ?)').run(produit_id, quantite, quantite);
  db.prepare('UPDATE produits SET quantite = quantite - ?, en_stock = CASE WHEN quantite - ? <= 0 THEN 0 ELSE 1 END WHERE id = ?').run(quantite, quantite, produit_id);
  res.json({ message: 'Commande validée', total: (produit.prix * quantite).toFixed(2) });
});

// ─── API Stats ────────────────────────────────────────────────

app.get('/api/stats', (req, res) => {
  const totalProduits = db.prepare('SELECT COUNT(*) as count FROM produits').get();
  const totalStock = db.prepare('SELECT SUM(quantite) as total FROM produits').get();
  const totalCommandes = db.prepare('SELECT COUNT(*) as count FROM historique_commandes').get();
  const produitsFaibles = db.prepare('SELECT COUNT(*) as count FROM produits WHERE quantite < 5 AND en_stock = 1').get();
  const derniereVente = db.prepare(`
    SELECT hc.*, p.nom FROM historique_commandes hc
    LEFT JOIN produits p ON hc.produit_id = p.id
    ORDER BY hc.date DESC LIMIT 1
  `).get();
  res.json({
    totalProduits: totalProduits.count,
    totalStock: totalStock.total || 0,
    totalCommandes: totalCommandes.count,
    produitsFaibles: produitsFaibles.count,
    derniereVente: derniereVente || null
  });
});

// ─── API Capteurs ─────────────────────────────────────────────

app.get('/api/capteurs', (req, res) => {
  res.json(db.prepare('SELECT * FROM donnees_capteurs ORDER BY timestamp DESC LIMIT 50').all());
});

app.get('/api/capteurs/gaz', (req, res) => {
  res.json(db.prepare("SELECT * FROM donnees_capteurs WHERE capteur LIKE '%Gaz%' ORDER BY timestamp DESC LIMIT 100").all());
});

app.get('/api/capteurs/tous', (req, res) => {
  res.json(db.prepare(`SELECT groupe, capteur, valeur, unite, timestamp
    FROM donnees_capteurs WHERE id IN (SELECT MAX(id) FROM donnees_capteurs GROUP BY capteur)
    ORDER BY groupe`).all());
});

app.post('/api/capteurs', (req, res) => {
  const { groupe, capteur, valeur, unite } = req.body;
  const stmt = db.prepare('INSERT INTO donnees_capteurs (groupe, capteur, valeur, unite) VALUES (?, ?, ?, ?)');
  const result = stmt.run(groupe || 'Groupe A', capteur, valeur, unite || '');
  res.json({ id: result.lastInsertRowid, message: 'Donnée enregistrée ✅' });
});

// ─── API SGP30 ────────────────────────────────────────────────

app.post('/api/mesures', (req, res) => {
  const { tvoc, eco2, status, sample } = req.body;
  if (tvoc === undefined || eco2 === undefined) {
    return res.status(400).json({ error: 'Données invalides' });
  }
  const ts = new Date().toISOString();
  const stmt = db.prepare('INSERT INTO mesures (timestamp, tvoc, eco2, status, sample) VALUES (?,?,?,?,?)');
  const result = stmt.run(ts, tvoc, eco2, status || 'OK', sample || 0);

  if (mysqlConn) {
    mysqlConn.query('INSERT INTO emissions (co2_emission, tvoc) VALUES (?, ?)', [eco2, tvoc]).catch(() => {});
  }

  if (status === 'ALERTE' || status === 'DANGER') {
    const msgs = {
      ALERTE: `⚠️ Niveau anormal — TVOC ${tvoc} ppb / eCO2 ${eco2} ppm`,
      DANGER: `🚨 FUITE CRITIQUE — TVOC ${tvoc} ppb / eCO2 ${eco2} ppm`
    };
    db.prepare('INSERT INTO alertes (timestamp, type, tvoc, eco2, message) VALUES (?,?,?,?,?)')
      .run(ts, status, tvoc, eco2, msgs[status]);
  }
  res.json({ id: result.lastInsertRowid, status: 'ok' });
});

app.get('/api/mesures', (req, res) => {
  const limit = parseInt(req.query.limit) || 60;
  const rows = db.prepare('SELECT id, timestamp, tvoc, eco2, status FROM mesures ORDER BY id DESC LIMIT ?').all(limit);
  res.json(rows.reverse());
});

app.get('/api/mesures/last', (req, res) => {
  const row = db.prepare('SELECT id, timestamp, tvoc, eco2, status FROM mesures ORDER BY id DESC LIMIT 1').get();
  if (!row) return res.status(404).json({ error: 'Aucune mesure' });
  res.json(row);
});

app.get('/api/alertes', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  res.json(db.prepare('SELECT id, timestamp, type, tvoc, eco2, message FROM alertes ORDER BY id DESC LIMIT ?').all(limit));
});

app.get('/api/mesures/stats', (req, res) => {
  const stats = db.prepare(`
    SELECT COUNT(*) as total_mesures, ROUND(AVG(tvoc),1) as tvoc_moy,
      ROUND(AVG(eco2),1) as eco2_moy, MAX(tvoc) as tvoc_max, MAX(eco2) as eco2_max
    FROM mesures
  `).get();
  const dangers = db.prepare("SELECT COUNT(*) as count FROM alertes WHERE type='DANGER'").get();
  const alertesCount = db.prepare("SELECT COUNT(*) as count FROM alertes WHERE type='ALERTE'").get();
  res.json({ ...stats, nb_dangers: dangers.count, nb_alertes: alertesCount.count });
});

// ─── API SQL (MySQL partagé) ─────────────────────────────────

app.post('/api/sql', authRequired, async (req, res) => {
  if (!mysqlConn) return res.status(503).json({ error: 'MySQL non connecté' });
  const { query } = req.body;
  if (!query || !query.trim()) return res.status(400).json({ error: 'Requête vide' });

  const q = query.trim().toUpperCase();
  if (/^(DROP|ALTER|CREATE|TRUNCATE|DELETE|UPDATE|INSERT|GRANT|REVOKE)/.test(q)) {
    return res.status(403).json({ error: 'Écriture interdite' });
  }

  try {
    const [rows] = await mysqlConn.query(query.trim());
    res.json({ rows, count: rows.length });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ─── API Sync ─────────────────────────────────────────────────

app.get('/api/sync', async (req, res) => {
  if (!mysqlConn) return res.json({ error: 'MySQL non connecté' });
  try {
    const mesures = db.prepare('SELECT * FROM mesures ORDER BY id').all();
    const chunks = [];
    for (let i = 0; i < mesures.length; i += 100) {
      const batch = mesures.slice(i, i + 100);
      chunks.push('INSERT INTO emissions (co2_emission, tvoc) VALUES ' + batch.map(m => `(${m.eco2},${m.tvoc})`).join(','));
    }
    for (const sql of chunks) { try { await mysqlConn.query(sql); } catch {} }
    const [total] = await mysqlConn.query('SELECT COUNT(*) as t FROM emissions');
    res.json({ synced: mesures.length, total: total[0].t });
  } catch (e) {
    res.json({ error: e.message });
  }
});

// ─── API BDD ──────────────────────────────────────────────────

app.get('/api/bdd/locale', (req, res) => {
  try {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    const data = {};
    for (const t of tables) {
      if (t.name === 'sqlite_sequence') continue;
      data[t.name] = db.prepare(`SELECT * FROM "${t.name}" ORDER BY id DESC LIMIT 100`).all();
    }
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/bdd/partagee', async (req, res) => {
  if (!mysqlConn) return res.json({ error: 'MySQL non connecté' });
  try {
    const tables = ['temperature_humidite', 'luminosite', 'utilisateurs'];
    const data = {};
    for (const table of tables) {
      try {
        const [rows] = await mysqlConn.query(`SELECT * FROM \`${table}\` ORDER BY timestamp DESC LIMIT 100`);
        data[table] = rows;
      } catch { data[table] = []; }
    }
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── API Base partagée ────────────────────────────────────────

app.get('/api/partage/temperatures', async (req, res) => {
  if (!mysqlConn) return res.json([]);
  try {
    const [rows] = await mysqlConn.query('SELECT * FROM temperature_humidite ORDER BY timestamp DESC LIMIT 50');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/partage/luminosite', async (req, res) => {
  if (!mysqlConn) return res.json([]);
  try {
    const [rows] = await mysqlConn.query('SELECT * FROM luminosite ORDER BY timestamp DESC LIMIT 50');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/partage/tout', async (req, res) => {
  if (!mysqlConn) return res.json({ temperature: null, luminosite: null });
  try {
    const [temps] = await mysqlConn.query('SELECT * FROM temperature_humidite ORDER BY timestamp DESC LIMIT 1');
    const [lums] = await mysqlConn.query('SELECT * FROM luminosite ORDER BY timestamp DESC LIMIT 1');
    res.json({ temperature: temps[0] || null, luminosite: lums[0] || null });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── Pages HTML ───────────────────────────────────────────────
const pages = ['/', '/login', '/distributeur', '/admin', '/capteurs', '/bdd', '/mysql-admin'];
const pageFiles = {
  '/': 'index.html', '/login': 'login.html', '/distributeur': 'distributeur.html',
  '/admin': 'admin.html', '/capteurs': 'capteurs.html',
  '/bdd': 'bdd.html', '/mysql-admin': 'mysql-admin.html'
};
for (const [route, file] of Object.entries(pageFiles)) {
  app.get(route, (req, res) => res.sendFile(path.join(__dirname, 'public', file)));
}

// ─── Démarrage ────────────────────────────────────────────────
initMySQL().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n╔══════════════════════════════════════════╗`);
    console.log(`║  SmartVend API — Port ${PORT}              ║`);
    console.log(`║  Auth: JWT (${JWT_EXPIRY}) + middleware     ║`);
    console.log(`║  Design: Futuriste / Cyberpunk             ║`);
    console.log(`╚══════════════════════════════════════════╝\n`);
    console.log(`→ /api/produits     Produits`);
    console.log(`→ /api/capteurs     Capteurs`);
    console.log(`→ /api/mesures      SGP30`);
    console.log(`→ /api/login        Auth (POST)`);
    console.log(`→ /api/me           Profile (Bearer)`);
    console.log(`→ /api/stats        Dashboard`);
  });
});
