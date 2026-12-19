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

  // Day of care: light each moment as it reaches the middle of the screen
  const moments = document.querySelectorAll('.moment');
  if (moments.length) {
    const lighter = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('lit'); }), { rootMargin: '0px 0px -45% 0px' });
    moments.forEach(m => lighter.observe(m));
  }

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

