/* ─── SmartVend — Auth / Avatar Module ──────────────────────── */

const AUTH_TOKEN_KEY = 'smartvend_token';
const AUTH_USER_KEY = 'smartvend_user';
const AUTH_AVATAR_KEY = 'smartvend_avatar';
const API_BASE = '/ecole';

function getToken() { return localStorage.getItem(AUTH_TOKEN_KEY); }
function getUser() { return localStorage.getItem(AUTH_USER_KEY); }
function getAvatar() { return localStorage.getItem(AUTH_AVATAR_KEY); }

function setAuth(token, username, avatar) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, username);
  localStorage.setItem(AUTH_AVATAR_KEY, avatar);
}

function clearAuth() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_AVATAR_KEY);
}

function isLoggedIn() {
  return !!getToken();
}

async function checkAuth() {
  const token = getToken();
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}/api/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) { clearAuth(); return false; }
    const data = await res.json();
    setAuth(token, data.username, data.avatar);
    return true;
  } catch {
    clearAuth();
    return false;
  }
}

// ─── Avatar rendering ─────────────────────────────────────────

function renderAvatar() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;

  // Remove existing avatar menu if any
  const existing = nav.querySelector('.nav-right');
  if (existing) existing.remove();

  const token = getToken();
  const username = getUser();

  // Always add the login-link reference for unauthenticated
  if (!token || !username) {
    // Update the login-link if it exists
    const loginLink = nav.querySelector('.login-link');
    if (loginLink) {
      loginLink.style.display = '';
    }
    return;
  }

  // Hide the login-link
  const loginLink = nav.querySelector('.login-link');
  if (loginLink) loginLink.style.display = 'none';

  const avatar = getAvatar() || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=6c5ce7&color=fff&size=128&bold=true`;

  const navRight = document.createElement('div');
  navRight.className = 'nav-right';

  navRight.innerHTML = `
    <div class="avatar-menu" id="avatar-menu">
      <div class="avatar-trigger" onclick="toggleAvatarMenu(event)">
        <img class="avatar-img" src="${avatar}" alt="${escapeHtml(username)}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 fill=%22%236c5ce7%22 rx=%2216%22/%3E%3Ctext x=%2216%22 y=%2221%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2214%22 font-weight=%22700%22%3E${escapeHtml(username[0].toUpperCase())}%3C/text%3E%3C/svg%3E'">
        <span class="avatar-name">${escapeHtml(username)}</span>
        <span class="avatar-chevron">▼</span>
      </div>
      <div class="avatar-dropdown" id="avatar-dropdown">
        <div class="avatar-dropdown-item" onclick="navigateProfile()">
          👤 Mon profil
        </div>
        <div class="avatar-dropdown-item logout" onclick="handleLogout()">
          🚪 Déconnexion
        </div>
      </div>
    </div>
  `;

  nav.appendChild(navRight);

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('avatar-menu');
    if (menu && !menu.contains(e.target)) {
      menu.classList.remove('open');
    }
  });
}

function toggleAvatarMenu(e) {
  e.stopPropagation();
  const menu = document.getElementById('avatar-menu');
  if (menu) menu.classList.toggle('open');
}

function navigateProfile() {
  window.location.href = `${API_BASE}/admin`;
}

async function handleLogout() {
  clearAuth();
  showToast('Déconnexion réussie', 'success');
  setTimeout(() => {
    window.location.href = `${API_BASE}/`;
  }, 300);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ─── Toast helper ─────────────────────────────────────────────
function showToast(msg, type) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ─── Init on load ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderAvatar();
});
