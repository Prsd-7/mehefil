/* ============ assets/js/events.js ============ */
(function () {
  const f = document.querySelectorAll('[data-filter]'), c = document.querySelectorAll('[data-event-card]');
  if (!f.length || !c.length) return;
  f.forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.filter;
    f.forEach(i => { i.classList.toggle('btn-primary', i === b); i.classList.toggle('btn-outline-primary', i !== b); i.setAttribute('aria-pressed', String(i === b)); });
    c.forEach(x => x.classList.toggle('d-none', !(s === 'all' || x.dataset.category === s)));
  }));
})();