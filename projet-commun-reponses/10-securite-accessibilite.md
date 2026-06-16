# 10. Sécurité et accessibilité

## 🔒 Sécurité

### Mesures de sécurité implémentées

#### 1. Protection des endpoints API

**API SQL sécurisée :**
```javascript
// Blocage des requêtes dangereuses en écriture
const q = query.trim().toUpperCase();
if (q.startsWith('DROP') || q.startsWith('ALTER') || q.startsWith('CREATE') || 
    q.startsWith('TRUNCATE') || q.startsWith('DELETE') || q.startsWith('UPDATE') ||
    q.startsWith('INSERT') || q.startsWith('GRANT') || q.startsWith('REVOKE')) {
    return res.status(403).json({ error: 'Requêtes en écriture interdites' });
}
```
Seules les requêtes `SELECT` sont autorisées sur le MySQL partagé.

#### 2. Protection des inputs

- ✅ **Validation des types** (parseFloat, parseInt pour les prix/quantités)
- ✅ **Content-Type JSON** (express.json() middleware)
- ✅ **SQLite paramétrée** (pas d'injection SQL possible via prepare/run)
- ✅ **MySQL paramétrée** (requêtes préparées avec placeholders `?`)

#### 3. Gestion des sessions

- ✅ **Pas de session persistante** (API stateless)
- ✅ **CORS configuré** (cors() middleware — toutes origines autorisées pour le développement)
- ⚠️ **À améliorer :** Restreindre CORS en production

#### 4. Protection des informations sensibles

- ✅ **Mot de passe MySQL** non exposé dans le frontend (serveur uniquement)
- ✅ **Pas de secret dans le code frontend** (tout est côté serveur)
- ⚠️ **À améliorer :** Mettre les credentials dans des variables d'environnement

#### 5. Headers de sécurité
```javascript
// Recommandé : helmet.js
app.use(helmet());
// Headers :
// - X-Content-Type-Options: nosniff
// - X-Frame-Options: DENY
// - X-XSS-Protection: 1; mode=block
// - Strict-Transport-Security: max-age=31536000
```
**Actuellement :** Headers de base via Express (améliorable avec helmet).

### Analyse de sécurité

| Menace | Protection | Statut |
|--------|-----------|:------:|
| Injection SQL | Requêtes paramétrées | 🟢 |
| XSS (Cross-Site Scripting) | Pas de rendu côté serveur de user input | 🟢 |
| CSRF | API stateless + JSON uniquement | 🟢 |
| Vol de credentials | Credentials côté serveur uniquement | 🟢 |
| DDoS | Pas de rate limiting | 🟡 |
| MITM | Pas de HTTPS en dev | 🟡 |
| CORS trop permissif | `cors()` ouvert à toutes les origines | 🟡 |

---

## ♿ Accessibilité (Handicap)

Bonnes pratiques WCAG (Web Content Accessibility Guidelines) appliquées et à améliorer.

### ✅ Déjà en place

| Critère | Statut | Détail |
|---------|:------:|--------|
| **Contraste** | ✅ OK | Texte clair sur fond sombre (ratio ~7:1) |
| **Sémantique HTML** | ✅ OK | Balises `nav`, `section`, `h1`–`h4`, `footer` |
| **Labels de formulaires** | ✅ OK | Chaque input a un `<label>` avec `for` |
| **Textes alternatifs** | ✅ OK | Logo avec `alt` sur les images |
| **Langue déclarée** | ✅ OK | `<html lang="fr">` |
| **Liens explicites** | ✅ OK | Pas de "cliquez ici" |
| **Focus visible** | ✅ OK | Boutons et liens avec outline |

### ⚠️ À améliorer

| Critère | Amélioration | Priorité |
|---------|-------------|:--------:|
| **ARIA labels** | Ajouter `aria-label` sur les boutons d'action | Haute |
| **Navigation clavier** | Tabindex + skip-to-content | Haute |
| **Tailles de texte** | Unités `rem` pour redimensionnement | Haute |
| **Messages d'erreur** | `aria-live="polite"` pour les toasts | Moyenne |
| **Graphiques accessibles** | Descriptions textuelles des données Chart.js | Moyenne |
| **Couleur seule** | Ne pas utiliser UNIQUEMENT la couleur pour les statuts | Haute |
| **Rôles ARIA** | `role="alert"` pour les alertes, `role="table"` | Moyenne |
| **Zoom** | Responsive jusqu'à 200% de zoom | Haute |
| **Contraste amélioré** | Vérifier WCAG AAA | Moyenne |

### Plan d'amélioration

```html
<!-- Exemple d'ARIA label à ajouter -->
<button class="action-btn edit" aria-label="Modifier le produit Coca-Cola">Modifier</button>

<!-- Skip to content -->
<a href="#main-content" class="skip-link">Aller au contenu</a>

<!-- Alerte accessible -->
<div id="alertes-list" role="alert" aria-live="polite"></div>

<!-- Status avec icône + texte (pas uniquement couleur) -->
<span class="status-ok">
    <span aria-hidden="true">✅</span> OK
</span>
```

---

## 🌐 Accessibilité réseau

- ✅ **Site accessible localhost** (développement)
- ⚠️ **Déploiement ISEP** : prévu mais non finalisé
- ✅ **Reverse proxy compatible** (derrière nginx/Caddy)

### Compatibilité navigateurs

| Navigateur | Statut |
|-----------|:------:|
| Chrome 90+ | ✅ |
| Firefox 90+ | ✅ |
| Safari 15+ | ✅ |
| Edge 90+ | ✅ |
| Three.js | Nécessite WebGL |
