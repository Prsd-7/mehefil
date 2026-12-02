/* ============ assets/js/newsletter.js ============ */
(function () {
  const SUB_KEY = 'mehefil_newsletter', MSG_KEY = 'mehefil_contact_messages';
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const readList = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const saveList = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const setNote = (e, t, m) => { if (e) { e.className = 'form-note small mt-2 text-' + t; e.textContent = m; } };
  const setAlert = (e, t, m) => { if (e) { e.innerHTML = `<div class="alert alert-${t} py-2 mb-0" role="status">${m}</div>`; } };

  document.querySelectorAll('.newsletter-form').forEach(f => {
    const i = f.querySelector('input[type="email"]'), n = f.querySelector('.form-note');
    if (!i) return;
    f.addEventListener('submit', e => {
      e.preventDefault(); const email = i.value.trim().toLowerCase();
      if (!email) return setNote(n, 'danger', 'Email is required.');
      if (!validEmail(email)) return setNote(n, 'danger', 'Please enter a valid email address.');
      const s = readList(SUB_KEY); if (!s.includes(email)) s.push(email);
      if (!saveList(SUB_KEY, s)) return setNote(n, 'danger', 'Could not save your subscription. Enable browser storage.');
      setNote(n, 'success', 'Subscription saved in this browser (demo only; no email was sent).');
      f.reset();
    });
  });

  const cf = document.getElementById('contactForm');
  if (cf) cf.addEventListener('submit', e => {
    e.preventDefault();
    const n = document.getElementById('contactName'), em = document.getElementById('contactEmail'), m = document.getElementById('contactMessage'), a = document.getElementById('contactAlert');
    if (!n || !em || !m) return;
    const name = n.value.trim(), email = em.value.trim().toLowerCase(), msg = m.value.trim();
    if (!name || !email || !msg) return setAlert(a, 'warning', 'Please fill in your name, email and message.');
    if (!validEmail(email)) { setAlert(a, 'warning', 'Please enter a valid email address.'); em.focus(); return; }
    const msgs = readList(MSG_KEY); msgs.push({ name, email, message: msg, submittedAt: new Date().toISOString() });
    if (!saveList(MSG_KEY, msgs)) return setAlert(a, 'danger', 'Could not save your message. Enable browser storage.');
    setAlert(a, 'success', `Thank you, ${name}. Your message was saved in this browser (demo only; it was not sent).`);
    cf.reset();
  });
})();

