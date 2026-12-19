{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // Welcome animation: home page, once per visit
  const welcome = document.getElementById('welcome');
  if (welcome) {
    let seen = false;
    try { seen = sessionStorage.getItem('welcomed') === '1'; sessionStorage.setItem('welcomed', '1'); } catch (e) {}
    if (seen || calm) welcome.remove();
    else {
      document.body.style.overflow = 'hidden';
      const close = () => {
        if (welcome.classList.contains('done')) return;
        welcome.classList.add('done'); document.body.style.overflow = '';
        setTimeout(() => welcome.remove(), 2200);
      };
      // logo builds, name resolves, then the site opens
      setTimeout(close, 5600);
      welcome.addEventListener('click', close);
    }
  }

  // Header line on scroll
  const head = document.querySelector('.site-head');
  const onScroll = () => head.classList.toggle('lined', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const btn = document.getElementById('menuBtn'), nav = document.getElementById('siteNav');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('.site-head')) setMenu(false); });

  // Reveal on scroll
  const items = document.querySelectorAll('.reveal');
  const revealer = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('seen'); revealer.unobserve(en.target); }
  }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
  items.forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .95) el.classList.add('seen'); else revealer.observe(el); });


  // Email chooser
  const mailBtn = document.getElementById('mailBtn'), mailMenu = document.getElementById('mailMenu');
  if (mailBtn) {
    const setMail = open => { mailMenu.hidden = !open; mailBtn.setAttribute('aria-expanded', String(open)); };
    mailBtn.addEventListener('click', () => setMail(mailMenu.hidden));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMail(false); });
  }

  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
}


// Premium: scroll progress line
{
  const bar = document.createElement('span'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0); };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
}



// My approach: step progress along the day timeline
{
  const day = document.querySelector('.day'), pill = document.querySelector('.dayprog');
  if (day) {
    const steps = [...day.querySelectorAll('.moment')], cur = pill && pill.querySelector('.cur');
    const upd = () => {
      const r = day.getBoundingClientRect(), mid = innerHeight * .55;
      const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      day.style.setProperty('--prog', p.toFixed(3));
      if (pill) pill.style.setProperty('--prog', p.toFixed(3));
      let n = 0;
      steps.forEach((s, i) => { const t = s.getBoundingClientRect().top; if (t < mid) { s.classList.add('lit'); n = i + 1; } else s.classList.remove('lit'); });
      if (cur) cur.textContent = Math.max(1, n);
      if (pill) pill.classList.toggle('show', r.top < innerHeight * .6 && r.bottom > innerHeight * .4);
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }
}
