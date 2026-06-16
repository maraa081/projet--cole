# 9. Diagnostic éco-responsable

## 🌱 Éco-conception du site Web

Analyse de l'impact environnemental de notre site SmartVend selon les principes du **Green IT** et du **RGESN** (Référentiel Général d'Écoconception de Services Numériques).

---

## ✅ Bonnes pratiques appliquées

### 1. Poids du site

| Ressource | Taille | Impact |
|-----------|--------|--------|
| HTML (5 pages) | ~25 KB total | Légers, sans framework lourd |
| CSS (`style.css`) | 17 KB | Un fichier unique, minifiable |
| JS (5 fichiers) | ~45 KB total | Pas de SPA lourde (React/Vue/Angular) |
| Images | 165 KB (logo JPG) | Une seule image |
| **Total** | **~250 KB** | Site très léger |

**Comparaison :** Un site React classique = 200–500 KB de JS avant même le premier rendu. Notre site total est plus léger qu'un bundle React seul.

### 2. Architecture allégée

- ✅ **Pas de framework frontend lourd** (vanilla HTML/CSS/JS)
- ✅ **CSS natif** (pas de Tailwind/Bootstrap bloat)
- ✅ **Font Inter en WOFF2** (optimisée)
- ✅ **Pas de tracking analytics** (pas de cookies, pas de Google Analytics)
- ✅ **Cache HTTP** (headers Cache-Control)
- ✅ **Single CSS file** (pas de duplication)
- ✅ **Compression implicite** (gzip via serveur)

### 3. Performances et énergie

- ✅ **Requêtes API limitées :** Polling 100ms pour live, 5s pour le reste
- ✅ **SQLite WAL mode** (écritures optimisées)
- ✅ **Batch MySQL** (INSERT groupés par 100 au lieu d'INSERT individuels)
- ✅ **Rendu côté serveur** (pas de CSR lent)
- ✅ **Three.js r128 allégé** (pas d'imports superflus)

### 4. Données et stockage

- ✅ **Aucune donnée personnelle** collectée
- ✅ **Pas de cookies** (pas de consentement nécessaire)
- ✅ **SQLite en local** (pas de requête réseau pour les données principales)
- ✅ **Limite de requêtes** (50 max par endpoint)

---

## ⚠️ Points à améliorer

| Problème | Impact | Solution proposée |
|----------|--------|-------------------|
| **Polling 100ms** | Requêtes fréquentes = consommation réseau/CPU | Passer en WebSocket ou SSE |
| **Three.js CDN** | Requête externe non maîtrisée | Self-hosting Three.js bundle |
| **Pas de lazy loading** | Images chargées au début | Load images différées |
| **Google Fonts** | Requête DNS + download | Self-host Inter en WOFF2 |
| **Pas de PWA** | Pas de cache offline | Ajouter un service worker |
| **Pas de dark mode natif** | Le site est toujours en dark | via `prefers-color-scheme` |
| **Minification** | Pas de build step | Ajouter un script de minification |
| **HTTP/2** | Pas vérifié | Configurer serveur pour HTTP/2 |

---

## 📊 Score d'éco-conception estimé

| Critère | Note | Commentaire |
|---------|:----:|-------------|
️ Poids des pages | 🟢 A | ~50 KB par page |
️ Requêtes externes | 🟡 B | CDN Three.js/Chart.js |
️ Complexité JS | 🟢 A | Vanilla JS, pas de framework |
️ Efficacité réseau | 🟡 B | Polling pas idéal |
️ Images optimisées | 🟢 A | 1 seule image, bien compressée |
️ Accessibilité | 🟡 B | ARIA labels à améliorer |
️ Cache | 🟢 A | Cache-Control + ETag |
️ **Score global** | **🟢 ≈ 80/100** | Bon, optimisable |

---

## 📝 Recommandations éco-responsables

1. **Remplacer le polling par WebSocket** (réduction de ~95% des requêtes HTTP)
2. **Self-hosting des fonts et librairies** (suppression des appels externes)
3. **Ajouter un service worker** pour le cache offline
4. **Minifier CSS/JS** en build step
5. **Compresser le logo** (WebP ou AVIF au lieu de JPEG)
6. **Utiliser le mode sombre préféré du système** via `prefers-color-scheme`
7. **Réduire la fréquence de polling** à 1s quand le capteur est en veille

> **Conclusion :** Notre site est déjà relativement éco-responsable par sa simplicité, mais des optimisations sont possibles notamment sur le polling temps réel.
