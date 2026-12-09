/* Ancilient site behaviour: header state, mobile menu, scroll reveals, lead form */
(function () {
  document.documentElement.classList.remove('no-js');

  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    items.forEach(function (el, i) { el.style.transitionDelay = (el.dataset.delay || 0) + 'ms'; io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* Lead form -> Zoho Catalyst Advanced I/O function (functions/leads). */
  var form = document.getElementById('lead-form');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var status = form.querySelector('.form-status'), submit = form.querySelector('button[type=submit]');
    var data = Object.fromEntries(new FormData(form).entries());
    if (data.website) return; /* honeypot */
    if (!data.name || !data.email || !data.message || !data.consent) {
      status.className = 'form-status err'; status.textContent = 'Please fill in your name, email, message and consent.'; return;
    }
    submit.disabled = true; status.className = 'form-status'; status.textContent = 'Sending…';
    fetch(form.getAttribute('action'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.name, email: data.email, organisation: data.organisation || '', topic: data.topic, message: data.message, page: location.pathname })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function () { form.reset(); status.className = 'form-status ok'; status.textContent = 'Thank you. Your message has reached the right team, and we will reply soon.'; })
      .catch(function () { status.className = 'form-status err'; status.innerHTML = 'Sorry, that did not send. Please email <a href="mailto:connect@ancilient.in">connect@ancilient.in</a>.'; })
      .finally(function () { submit.disabled = false; });
  });
})();
