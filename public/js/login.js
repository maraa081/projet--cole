/* ─── SmartVend — Login (JWT) ─────────────────────────────── */

async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const errorEl = document.getElementById('login-error');
  const btn = document.querySelector('.login-btn');

  if (!username || !password) {
    errorEl.textContent = 'Veuillez remplir tous les champs';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Connexion...';

  try {
    const res = await fetch('/ecole/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();

    if (res.ok && data.success) {
      // Store JWT + user info
      setAuth(data.token, data.username, data.avatar);
      showToast('Connexion réussie ✅', 'success');
      setTimeout(() => { window.location.href = '/ecole/admin'; }, 500);
    } else {
      errorEl.textContent = data.error || 'Identifiants incorrects';
      btn.disabled = false;
      btn.textContent = 'Se connecter';
    }
  } catch (err) {
    errorEl.textContent = 'Erreur de connexion au serveur';
    btn.disabled = false;
    btn.textContent = 'Se connecter';
  }
}
