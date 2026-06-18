/* ─── SmartVend — MySQL Admin (Base partagée) ──────────── */

async function apiPost(url, body) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (res.status === 401) {
    showToast('🔒 Session expirée', 'error');
    setTimeout(() => window.location.href = '/ecole/login', 800);
    throw new Error('Non autorisé');
  }
  return res.json();
}

async function loadSchema() {
  const list = document.getElementById('schema-list');
  list.innerHTML = '<div class="loading"><div class="spinner"></div>Chargement...</div>';
  try {
    const data = await apiPost('/ecole/api/sql', { query: 'SHOW TABLES' });

    if (data.error) {
      list.innerHTML = `<p style="color:var(--danger)">${data.error}</p>`;
      return;
    }

    let html = '';
    for (const row of data.rows) {
      const tableName = Object.values(row)[0];
      html += `<details class="schema-table">
        <summary>📁 ${tableName}</summary>
        <div id="cols-${tableName}">
          <div class="loading"><div class="spinner"></div>Colonnes...</div>
        </div>
      </details>`;
      loadColumns(tableName);
    }
    list.innerHTML = html;
  } catch(e) {
    list.innerHTML = `<p style="color:var(--danger)">${e.message}</p>`;
  }
}

async function loadColumns(table) {
  try {
    const data = await apiPost('/ecole/api/sql', { query: `DESCRIBE \`${table}\`` });
    if (data.error) return;

    const cols = document.getElementById(`cols-${table}`);
    cols.innerHTML = data.rows.map(r => {
      const vals = Object.values(r);
      const field = vals[0];
      const type = vals[1];
      const key = r.Key === 'PRI' ? '🔑 PK' : r.Key === 'MUL' ? '🔗 FK' : '';
      return `<div class="col-info">
        <span>${escapeHtml(field)}</span>
        <span class="type">${escapeHtml(type)}</span>
        <span class="key">${key}</span>
      </div>`;
    }).join('');

    cols.innerHTML += `<div style="padding:0.5rem 1rem">
      <button class="btn btn-secondary" onclick="quickQuery('${table}')" style="font-size:0.8rem;padding:0.3rem 0.7rem">📊 Voir les données</button>
    </div>`;
  } catch(e) {}
}

function quickQuery(table) {
  document.getElementById('sql-input').value = `SELECT * FROM \`${table}\` ORDER BY id DESC LIMIT 50`;
  runQuery();
}

async function runQuery() {
  const sql = document.getElementById('sql-input').value.trim();
  if (!sql) return;

  const resultDiv = document.getElementById('sql-result');
  const timeDiv = document.getElementById('query-time');
  resultDiv.innerHTML = '<div class="loading"><div class="spinner"></div>Exécution...</div>';

  const start = Date.now();
  try {
    const data = await apiPost('/ecole/api/sql', { query: sql });
    const elapsed = Date.now() - start;

    if (data.error) {
      resultDiv.innerHTML = `<div style="color:var(--danger);padding:1rem;background:rgba(255,23,68,0.1);border-radius:var(--radius-sm);border:1px solid rgba(255,23,68,0.2)">${escapeHtml(data.error)}</div>`;
      timeDiv.textContent = `❌ Erreur (${elapsed}ms)`;
      return;
    }

    if (!data.rows || data.rows.length === 0) {
      resultDiv.innerHTML = '<p style="color:var(--text-secondary);padding:1rem">Aucun résultat</p>';
      timeDiv.textContent = `${elapsed}ms — 0 lignes`;
      return;
    }

    const cols = Object.keys(data.rows[0]);
    const header = cols.map(c => `<th>${escapeHtml(c)}</th>`).join('');
    const body = data.rows.map(row =>
      '<tr>' + cols.map(c => {
        let val = row[c];
        if (val === null || val === undefined) return '<td style="color:var(--text-muted);font-style:italic">NULL</td>';
        return `<td>${escapeHtml(String(val))}</td>`;
      }).join('') + '</tr>'
    ).join('');

    resultDiv.innerHTML = `<div class="table-container"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`;
    timeDiv.textContent = `⚡ ${elapsed}ms — ${data.rows.length} lignes`;
  } catch(e) {
    resultDiv.innerHTML = `<div style="color:var(--danger)">${e.message}</div>`;
    timeDiv.textContent = `❌ Erreur (${Date.now() - start}ms)`;
  }
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Init
(async function init() {
  await checkAuth();
  loadSchema();
  runQuery();
})();
