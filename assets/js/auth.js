(function () {
  'use strict';
  const USERS_KEY = 'mehefil_users', SESSION_KEY = 'mehefil_session', TICKETS_KEY = 'mehefil_tickets',
        currentPage = location.pathname.split('/').pop() || 'index.html';

  const readJSON = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const getUsers = () => {
    const u = readJSON(USERS_KEY, []);
    return Array.isArray(u) ? u.filter(x => x && typeof x.email === 'string' && typeof x.password === 'string' && typeof x.name === 'string') : [];
  };
  const getSession = () => {
    const s = readJSON(SESSION_KEY, null);
    if (!s || typeof s.email !== 'string' || typeof s.name !== 'string') return null;
    const u = getUsers().find(x => x.email.toLowerCase() === s.email.toLowerCase());
    return u ? { name: u.name, email: u.email } : null;
  };
  const setSession = (u) => { const r = writeJSON(SESSION_KEY, { name: u.name, email: u.email }); if (r) updateNavAuth(); return r; };
  const clearSession = () => { try { localStorage.removeItem(SESSION_KEY); } catch {} updateNavAuth(); };
  const safeRedirect = () => { const r = new URLSearchParams(location.search).get('redirect'); return ['tickets.html', 'my-tickets.html'].includes(r) ? r : 'index.html'; };
  const preserveRedirectLinks = () => {
    const r = new URLSearchParams(location.search).get('redirect');
    if (r !== 'tickets.html') return;
    const reg = document.querySelector('a[href="register.html"]'), log = document.querySelector('a[href="login.html"]');
    if (reg) reg.href = 'register.html?redirect=tickets.html';
    if (log) log.href = 'login.html?redirect=tickets.html';
  };
  const showError = (i, m) => {
    if (!i) return;
    i.classList.add('is-invalid'); i.setAttribute('aria-invalid', 'true');
    const w = i.closest('.form-check') || i.parentElement, f = w && w.querySelector('.invalid-feedback');
    if (f) { f.textContent = m; f.setAttribute('role', 'alert'); }
  };
  const clearError = (i) => {
    if (!i) return;
    i.classList.remove('is-invalid'); i.removeAttribute('aria-invalid');
    const w = i.closest('.form-check') || i.parentElement, f = w && w.querySelector('.invalid-feedback');
    if (f) f.textContent = '';
  };
  const clearFormErrors = (f) => f.querySelectorAll('input').forEach(clearError);
  const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const validatePassword = (pass) => {
    if (!pass) return 'Password is required.';
    const missing = [];
    if (pass.length < 6) missing.push('at least 6 characters');
    if (!/[A-Z]/.test(pass)) missing.push('1 capital letter');
    if (!/\d/.test(pass)) missing.push('1 number');
    if (!/[_@]/.test(pass)) missing.push('_ or @');

    const parts = [];
    if (/[^A-Za-z0-9_@]/.test(pass)) {
      parts.push('Only letters, numbers, _ and @ are allowed (no dots or other symbols).');
    }
    if (missing.length) {
      parts.push(`Password needs ${missing.join(', ')}.`);
    }
    return parts.join(' ');
  };

  const setupRegister = () => {
    const f = document.getElementById('registerForm');
    if (!f) return;
    const n = document.getElementById('regName'), e = document.getElementById('regEmail'),
          p = document.getElementById('regPassword'), c = document.getElementById('regConfirm'), a = document.getElementById('regAgree');
    if (![n, e, p, c, a].every(Boolean)) return console.error('Mehefil: registration form is missing a required field.');
    f.querySelectorAll('input').forEach(i => i.addEventListener(i.type === 'checkbox' ? 'change' : 'input', () => clearError(i)));
    f.addEventListener('submit', ev => {
      ev.preventDefault(); clearFormErrors(f);
      const name = n.value.trim(), email = e.value.trim().toLowerCase(), pass = p.value, conf = c.value;
      let v = true;
      if (!name) { showError(n, 'Full name is required.'); v = false; }
      if (!email) { showError(e, 'Email is required.'); v = false; }
      else if (!validEmail(email)) { showError(e, 'Please enter a valid email address.'); v = false; }
      else if (getUsers().some(u => u.email.toLowerCase() === email)) { showError(e, 'An account with this email already exists.'); v = false; }
      const passErr = validatePassword(pass);
      if (passErr) { showError(p, passErr); v = false; }
      if (!conf) { showError(c, 'Please confirm your password.'); v = false; }
      else if (pass !== conf) { showError(c, 'Passwords do not match.'); v = false; }
      if (!a.checked) { showError(a, 'You must agree to the terms and conditions.'); v = false; }
      if (!v) return;
      const users = getUsers(); users.push({ name, email, password: pass });
      if (!writeJSON(USERS_KEY, users)) return alert('Could not save your account. Please enable browser storage.');
      if (!setSession({ name, email })) return alert('Your account was saved, but the session could not be created. Please log in.');
      location.assign(safeRedirect());
    });
  };

  const setupLogin = () => {
    const f = document.getElementById('loginForm');
    if (!f) return;
    const e = document.getElementById('loginEmail'), p = document.getElementById('loginPassword');
    if (!e || !p) return console.error('Mehefil: login form is missing a required field.');
    f.querySelectorAll('input').forEach(i => i.addEventListener('input', () => clearError(i)));
    f.addEventListener('submit', ev => {
      ev.preventDefault(); clearFormErrors(f);
      const email = e.value.trim().toLowerCase(), pass = p.value;
      let v = true;
      if (!email) { showError(e, 'Email is required.'); v = false; }
      else if (!validEmail(email)) { showError(e, 'Please enter a valid email address.'); v = false; }
      if (!pass) { showError(p, 'Password is required.'); v = false; }
      if (!v) return;
      const u = getUsers().find(x => x.email.toLowerCase() === email && x.password === pass);
      if (!u) return showError(p, 'Invalid email or password.');
      if (!setSession(u)) return alert('Could not start your session. Please enable browser storage.');
      location.assign(safeRedirect());
    });
  };

  const updateNavAuth = () => {
    const c = document.getElementById('navAuth');
    if (!c) return;
    c.replaceChildren();
    const s = getSession();
    if (!s) {
      c.innerHTML = `<a class="btn btn-outline-light btn-sm" href="login.html">Login</a><a class="btn btn-primary btn-sm" href="tickets.html">Get Tickets</a>`;
      c.classList.add('auth-ready');
      return;
    }
    c.innerHTML = `<div class="dropdown"><button class="btn btn-outline-light btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false"></button><ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="my-tickets.html">My Tickets</a></li><li><hr class="dropdown-divider"></li><li><button class="dropdown-item" type="button" id="logoutBtn">Log out</button></li></ul></div>`;
    c.querySelector('.dropdown-toggle').textContent = s.name;
    c.classList.add('auth-ready');
    document.getElementById('logoutBtn').addEventListener('click', () => {
      clearSession();
      if (currentPage === 'tickets.html' || currentPage === 'my-tickets.html') location.assign('index.html');
    });
  };

  const setupTicketButtons = () => {
    document.querySelectorAll('[data-ticket]').forEach(b => {
      b.addEventListener('click', () => {
        const s = getSession();
        if (!s) return location.assign('login.html?redirect=tickets.html');
        const t = readJSON(TICKETS_KEY, []), st = Array.isArray(t) ? t : [];
        st.push({ email: s.email, type: b.dataset.ticket, addedAt: new Date().toISOString() });
        if (!writeJSON(TICKETS_KEY, st)) return alert('Could not save this pass. Please enable browser storage.');
        alert(b.dataset.ticket + ' added to your account. Demo booking only; no payment was taken.');
      });
    });
  };

  const protectPages = () => {
    if (['tickets.html', 'my-tickets.html'].includes(currentPage) && !getSession()) {
      location.replace('login.html?redirect=' + currentPage);
    }
  };
  protectPages();

  const init = () => {
    preserveRedirectLinks(); setupRegister(); setupLogin(); setupTicketButtons(); updateNavAuth();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();