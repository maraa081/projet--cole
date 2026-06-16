// ─── BDD Viewer v2 — Propre et moderne ───────────────────

let currentSource = 'locale';

function switchSource(src) {
  currentSource = src;
  document.querySelectorAll('.bdd-tab').forEach(t => {
    t.classList.toggle('active', t.textContent.toLowerCase().includes(src === 'locale' ? 'sqlite' : 'mysql'));
  });
  loadData();
}

function renderTable(name, rows) {
  if (!rows || rows.length === 0) {
    return `<div class="bdd-table-wrap">
      <div class="bdd-table-header">${escHtml(name)}</div>
      <div class="bdd-table-empty">Table vide</div>
    </div>`;
  }

  const cols = Object.keys(rows[0]);
  const header = cols.map(c => `<th>${escHtml(formatCol(c))}</th>`).join('');
  const body = rows.map(row => '<tr>' + cols.map(c => {
    let val = row[c];
    if (val === null || val === undefined) return '<td class="bdd-null">NULL</td>';
    let cls = '';
    const cl = c.toLowerCase();
    if (cl === 'status') cls = 'bdd-status-' + String(val).toLowerCase();
    if (cl === 'type') cls = 'bdd-type';
    if (cl === 'prix' || cl === 'total') cls = 'bdd-num';
    if (cl === 'quantite') cls = 'bdd-num';
    return `<td class="${cls}">${escHtml(String(val))}</td>`;
  }).join('') + '</tr>').join('');

  return `<div class="bdd-table-wrap">
    <div class="bdd-table-header">
      <span>${escHtml(name)}</span>
      <span class="bdd-count">${rows.length} ligne${rows.length > 1 ? 's' : ''}</span>
    </div>
    <div class="bdd-table-scroll">
      <table class="bdd-table">
        <thead><tr>${header}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  </div>`;
}

function formatCol(name) {
  return name
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

async function loadData() {
  const statsEl = document.getElementById('bdd-stats');
  const tablesEl = document.getElementById('bdd-tables');
  statsEl.innerHTML = '<div class="bdd-loading"><div class="spinner"></div> Chargement...</div>';

  try {
    let data;
    if (currentSource === 'locale') {
      const res = await fetch('/ecole/api/bdd/locale');
      data = await res.json();
    } else {
      const res = await fetch('/ecole/api/bdd/partagee');
      data = await res.json();
      if (data.error) {
        tablesEl.innerHTML = `<div class="bdd-table-wrap"><div class="bdd-table-empty" style="color:var(--danger)">${escHtml(data.error)}</div></div>`;
        statsEl.innerHTML = '';
        return;
      }
    }

    // Stats
    let totalRows = 0;
    let statsHtml = '';
    for (const [name, rows] of Object.entries(data)) {
      if (Array.isArray(rows) && rows.length > 0) {
        statsHtml += `<div class="bdd-stat"><span class="bdd-stat-label">${escHtml(name)}</span><span class="bdd-stat-value">${rows.length}</span></div>`;
        totalRows += rows.length;
      }
    }
    statsEl.innerHTML = statsHtml + `<div class="bdd-stat bdd-stat-total"><span class="bdd-stat-label">Total</span><span class="bdd-stat-value">${totalRows}</span></div>`;

    // Tables
    let html = '';
    for (const [name, rows] of Object.entries(data)) {
      if (Array.isArray(rows)) html += renderTable(name, rows);
    }
    tablesEl.innerHTML = html;

  } catch(e) {
    statsEl.innerHTML = '';
    tablesEl.innerHTML = `<div class="bdd-table-wrap"><div class="bdd-table-empty" style="color:var(--danger)">Erreur de chargement</div></div>`;
  }
}

// Init
loadData();
setInterval(loadData, 5000);
