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
      const walker = document.getElementById('walker'), line = document.getElementById('valueLine');
      let raf = 0;
      const close = () => {
        if (welcome.classList.contains('done')) return;
        cancelAnimationFrame(raf); line.style.clipPath = 'none';
        welcome.classList.add('done'); document.body.style.overflow = '';
        setTimeout(() => welcome.remove(), 1200);
      };
      // reveal the value line just behind the front wheel as the wheelchair passes
      const sync = () => {
        const w = walker.getBoundingClientRect(), t = line.getBoundingClientRect();
        const x = Math.max(0, Math.min(t.width, w.left + w.width * .7 - t.left));
        line.style.clipPath = `inset(-20px ${t.width - x}px -20px 0)`;
        raf = requestAnimationFrame(sync);
      };
      raf = requestAnimationFrame(sync);
      walker.addEventListener('animationend', e => { if (e.animationName === 'cross') setTimeout(close, 1100); });
      setTimeout(close, 14000);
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

// Intro sound: plays if the browser allows, otherwise waits for a tap on "Sound on"
{
  const w = document.getElementById('welcome'), a = document.getElementById('introSound'), b = document.getElementById('soundBtn');
  if (w && a && b) {
    const t0 = performance.now(); a.volume = .8;
    const label = b.querySelector('span');
    const setOn = on => { b.classList.toggle('on', on); b.classList.remove('ask'); label.textContent = on ? 'Sound off' : 'Sound on'; b.setAttribute('aria-label', on ? 'Mute sound' : 'Play sound'); };
    const start = () => { try { a.currentTime = Math.min(12, (performance.now() - t0) / 1000); } catch (e) {} return a.play(); };
    start().then(() => setOn(true)).catch(() => b.classList.add('ask'));
    b.addEventListener('click', e => { e.stopPropagation(); if (a.paused || a.muted) { a.muted = false; start().then(() => setOn(true)).catch(() => {}); } else { a.muted = true; setOn(false); } });
    new MutationObserver(() => {
      if (!w.classList.contains('done')) return;
      const v0 = a.volume, s = performance.now();
      const fade = () => { const k = Math.min(1, (performance.now() - s) / 1200); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(fade); else a.pause(); };
      fade();
    }).observe(w, { attributes: true, attributeFilter: ['class'] });
  }
}
