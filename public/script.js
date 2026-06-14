// ─── RUS Islamic Youth — Main Script ───

document.addEventListener('DOMContentLoaded', () => {

  // ─── NAVBAR ───
  const navbar = document.getElementById('navbar');
  const navLinks = document.getElementById('navLinks');
  const toggle = document.getElementById('mobileToggle');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    document.addEventListener('click', e => {
      if (!navbar.contains(e.target)) navLinks.classList.remove('open');
    });
  }

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link[href^="#"]');
  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
    navItems.forEach(a => { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); });
  });

  // ─── SMOOTH SCROLL ───
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      navLinks?.classList.remove('open');
      const top = target.getBoundingClientRect().top + window.pageYOffset - 72;
      anime({ targets: document.scrollingElement, scrollTop: top, duration: 900, easing: 'easeInOutQuart' });
    });
  });

  // ─── MOUSE GLOW ───
  const glow = document.getElementById('mouseGlow');
  if (glow) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let cx = mx, cy = my;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    (function animate() {
      cx += (mx - cx) * .08; cy += (my - cy) * .08;
      glow.style.transform = `translate(calc(${cx}px - 50%), calc(${cy}px - 50%))`;
      requestAnimationFrame(animate);
    })();
  }

  // ─── HERO ENTRANCE ANIMATIONS ───
  const heroBadge = document.getElementById('heroBadge');
  const heroTitle = document.getElementById('heroTitle');
  const heroDesc = document.getElementById('heroDesc');
  const heroActions = document.getElementById('heroActions');
  const heroStats = document.getElementById('heroStats');
  const hadithCard = document.getElementById('hadithCard');

  if (heroTitle) {
    // Split h1 letters
    heroTitle.innerHTML = heroTitle.innerHTML.replace(/<span>(.*?)<\/span>/g, (m, t) =>
      `<span>${t.split('').map(c => c === ' ' ? ' ' : `<span class="letter" style="display:inline-block">${c}</span>`).join('')}</span>`
    ).replace(/([A-Z][a-z\s]*(?=<|\n|$))/g, s => s.split('').map(c => c === ' ' ? ' ' : `<span class="letter" style="display:inline-block">${c}</span>`).join(''));

    // Stagger hero elements
    anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: heroBadge, opacity: [0, 1], translateY: [20, 0], duration: 600 }, 200)
      .add({ targets: '.hero h1 .letter', opacity: [0, 1], translateY: [40, 0], duration: 900, delay: anime.stagger(28) }, 300)
      .add({ targets: heroDesc, opacity: [0, 1], translateY: [20, 0], duration: 700 }, '-=400')
      .add({ targets: heroActions, opacity: [0, 1], translateY: [16, 0], duration: 600 }, '-=300')
      .add({ targets: heroStats, opacity: [0, 1], translateY: [16, 0], duration: 600 }, '-=200')
      .add({ targets: hadithCard, opacity: [0, 1], scale: [.88, 1], duration: 800 }, '-=600');
  }

  // ─── COUNTER ANIMATION ───
  function animateCounter(id, target, suffix = '') {
    const el = document.getElementById(id);
    if (!el) return;
    anime({
      targets: { val: 0 }, val: target, round: 1, duration: 2200, easing: 'easeOutExpo',
      update(a) { el.textContent = Math.round(a.animations[0].currentValue) + suffix; }
    });
  }

  // Trigger counters when hero stats visible
  const statsEl = document.getElementById('heroStats');
  if (statsEl) {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        animateCounter('counterMembers', 120);
        animateCounter('counterYears', 10);
        animateCounter('counterPrograms', 8);
        io.disconnect();
      }
    }, { threshold: .5 });
    io.observe(statsEl);
  }

  // ─── PARTICLES ───
  const hero = document.querySelector('.hero');
  if (hero) {
    const count = window.innerWidth < 768 ? 12 : 28;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      const size = Math.random() * 6 + 3;
      Object.assign(p.style, {
        position: 'absolute', borderRadius: '50%',
        width: size + 'px', height: size + 'px',
        background: i % 3 === 0 ? 'rgba(251,191,36,.35)' : 'rgba(52,211,153,.25)',
        left: Math.random() * 100 + 'vw', top: Math.random() * 100 + '%',
        pointerEvents: 'none', zIndex: 1
      });
      hero.appendChild(p);
      anime({
        targets: p, translateY: [`${anime.random(-80, 80)}px`], translateX: [`${anime.random(-40, 40)}px`],
        opacity: [0, .6, 0], duration: anime.random(4000, 9000), delay: anime.random(0, 2000),
        easing: 'easeInOutSine', loop: true, direction: 'alternate'
      });
    }
  }

  // ─── SCROLL REVEAL ───
  initReveal();
});

function initReveal() {
  const els = document.querySelectorAll('.reveal:not(.visible), .reveal-scale:not(.visible)');
  if (!els.length) return;

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('visible');

      // Extra anime.js pop for cards
      if (el.classList.contains('program-card') || el.classList.contains('jadwal-card') || el.classList.contains('gallery-item')) {
        anime({ targets: el, scale: [.93, 1], opacity: [0, 1], duration: 600, easing: 'easeOutBack' });
      }
      obs.unobserve(el);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
}