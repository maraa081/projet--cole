// ─── Admin Dashboard v2 ───────────────────────────────────

async function loadStats() {
  try {
    const res = await fetch('/ecole/api/stats');
    const s = await res.json();
    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card"><h4>Produits</h4><div class="value accent">${s.totalProduits}</div></div>
      <div class="stat-card"><h4>Stock total</h4><div class="value accent2">${s.totalStock}</div></div>
      <div class="stat-card"><h4>Commandes</h4><div class="value success">${s.totalCommandes}</div></div>
      <div class="stat-card"><h4>Stock faible</h4><div class="value ${s.produitsFaibles > 0 ? 'danger' : 'success'}">${s.produitsFaibles}</div></div>
    `;
  } catch(e) {
    document.getElementById('stats-grid').innerHTML = '<div class="stat-card"><p>Erreur</p></div>';
  }
}

async function loadProduits() {
  try {
    const res = await fetch('/ecole/api/produits');
    const produits = await res.json();
    document.getElementById('produits-count').textContent = produits.length;

    if (!produits.length) {
      document.getElementById('produits-table').innerHTML = '<tr><td colspan="7" class="admin-empty">Aucun produit</td></tr>';
      return;
    }

    document.getElementById('produits-table').innerHTML = produits.map(p => {
      let statusClass = 'admin-status-ok';
      let statusText = 'OK';
      if (p.quantite === 0) { statusClass = 'admin-status-empty'; statusText = 'Rupture'; }
      else if (p.quantite < 5) { statusClass = 'admin-status-low'; statusText = 'Faible'; }

      return `<tr>
        <td><span class="admin-dot" style="background:${p.couleur || '#6c5ce7'}"></span></td>
        <td class="admin-produit-name">${esc(p.nom)}</td>
        <td><span class="admin-type-badge">${esc(p.type)}</span></td>
        <td class="admin-price">${p.prix.toFixed(2)}€</td>
        <td class="admin-stock">${p.quantite}</td>
        <td><span class="admin-status ${statusClass}">${statusText}</span></td>
        <td>
          <button class="admin-action admin-action-edit" onclick="editProduit(${p.id})" title="Modifier">&#9998;</button>
          <button class="admin-action admin-action-delete" onclick="deleteProduit(${p.id})" title="Supprimer">&#128465;</button>
        </td>
      </tr>`;
    }).join('');
  } catch(e) {
    document.getElementById('produits-table').innerHTML = '<tr><td colspan="7" class="admin-empty">Erreur de chargement</td></tr>';
  }
}

async function loadCommandes() {
  try {
    const res = await fetch('/ecole/api/commandes');
    const cmd = await res.json();
    document.getElementById('commandes-count').textContent = cmd.length;

    if (!cmd.length) {
      document.getElementById('commandes-table').innerHTML = '<tr><td colspan="4" class="admin-empty">Aucune commande</td></tr>';
      return;
    }

    document.getElementById('commandes-table').innerHTML = cmd.map(c => `
      <tr>
        <td class="admin-date">${new Date(c.date).toLocaleString('fr-FR')}</td>
        <td>${c.produit_nom || '—'}</td>
        <td class="admin-stock">${c.quantite}</td>
        <td class="admin-price">${c.total ? parseFloat(c.total).toFixed(2) + '€' : '—'}</td>
      </tr>
    `).join('');
  } catch(e) {
    document.getElementById('commandes-table').innerHTML = '<tr><td colspan="4" class="admin-empty">Erreur</td></tr>';
  }
}

function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ─── Modal ─────────────────────────────────────────────────
function openModal(produit) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-title').textContent = produit ? 'Modifier le produit' : 'Nouveau produit';
  document.getElementById('edit-id').value = produit ? produit.id : '';
  document.getElementById('nom').value = produit ? produit.nom : '';
  document.getElementById('type').value = produit ? produit.type : 'canette';
  document.getElementById('prix').value = produit ? produit.prix : '';
  document.getElementById('quantite').value = produit ? produit.quantite : 10;
  document.getElementById('couleur').value = produit ? (produit.couleur || '#6c5ce7') : '#6c5ce7';
  overlay.classList.add('active');
}

function closeModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('modal-overlay').classList.remove('active');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.getElementById('modal-overlay').classList.remove('active');
});

async function saveProduct(event) {
  event.preventDefault();
  const id = document.getElementById('edit-id').value;
  const data = {
    nom: document.getElementById('nom').value,
    type: document.getElementById('type').value,
    prix: parseFloat(document.getElementById('prix').value),
    quantite: parseInt(document.getElementById('quantite').value),
    couleur: document.getElementById('couleur').value,
  };

  try {
    const url = id ? `/ecole/api/produits/${id}` : '/ecole/api/produits';
    const res = await fetch(url, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    showToast(result.message, 'success');
    closeModal();
    loadStats(); loadProduits(); loadCommandes();
  } catch(e) {
    showToast('Erreur', 'error');
  }
}

async function editProduit(id) {
  try {
    const res = await fetch(`/ecole/api/produits/${id}`);
    const produit = await res.json();
    openModal(produit);
  } catch(e) {
    showToast('Erreur de chargement', 'error');
  }
}

async function deleteProduit(id) {
  if (!confirm('Supprimer ce produit ?')) return;
  try {
    await fetch(`/ecole/api/produits/${id}`, { method: 'DELETE' });
    showToast('Produit supprime', 'success');
    loadStats(); loadProduits();
  } catch(e) {
    showToast('Erreur', 'error');
  }
}

function showToast(msg, type) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ─── Init ──────────────────────────────────────────────────
loadStats();
loadProduits();
loadCommandes();
