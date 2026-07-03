// ============ MOTION PREFERENCE ============
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============ CUSTOM CURSOR ============
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
  });

  (function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  })();

  document.querySelectorAll('a, button, .chip, .pillar-card, .case-card, .tl-card, .profile-card').forEach((el) => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('is-active'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-active'));
  });
}

// ============ SCROLL PROGRESS BAR ============
const progressBar = document.getElementById('progressBar');
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + '%';
}

// ============ NAV SCROLL STATE + ACTIVE LINK ============
const nav = document.getElementById('nav');
const navLinks = document.querySelectorAll('[data-nav]');
const sections = document.querySelectorAll('section[id]');

function updateNav() {
  nav.classList.toggle('is-scrolled', window.scrollY > 40);

  let current = '';
  sections.forEach((sec) => {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= 120 && rect.bottom >= 120) current = sec.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
  });
}

window.addEventListener('scroll', () => {
  updateProgress();
  updateNav();
  updateTimelineFill();
}, { passive: true });

// ============ TIMELINE FILL ON SCROLL ============
const timelineFill = document.getElementById('timelineFill');
const timelineEl = document.querySelector('.timeline');
function updateTimelineFill() {
  if (!timelineEl || !timelineFill) return;
  const rect = timelineEl.getBoundingClientRect();
  const viewportCenter = window.innerHeight * 0.75;
  const total = rect.height;
  const progressed = Math.min(Math.max(viewportCenter - rect.top, 0), total);
  const pct = total > 0 ? (progressed / total) * 100 : 0;
  timelineFill.style.height = pct + '%';
}

// ============ REVEAL ON SCROLL (staggered by sibling group) ============
const revealEls = document.querySelectorAll('.reveal');
const groupCounters = new WeakMap();
revealEls.forEach((el) => {
  const parent = el.parentElement;
  const count = groupCounters.get(parent) || 0;
  el.style.transitionDelay = Math.min(count, 6) * 70 + 'ms';
  groupCounters.set(parent, count + 1);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealEls.forEach((el) => revealObserver.observe(el));

// ============ COUNT-UP NUMBERS ============
function formatNumber(target, decimals) {
  return decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString();
}

function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const decimals = el.dataset.count.includes('.') ? el.dataset.count.split('.')[1].length : 0;
  const duration = 1600;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = prefix + formatNumber(value, decimals) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
    else {
      el.textContent = prefix + formatNumber(target, decimals) + suffix;
      if (!reduceMotion) {
        el.classList.add('stat-pop');
        el.addEventListener('animationend', () => el.classList.remove('stat-pop'), { once: true });
      }
    }
  }
  requestAnimationFrame(tick);
}

const countEls = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });
countEls.forEach((el) => countObserver.observe(el));

// ============ LANGUAGE BARS ============
const langFills = document.querySelectorAll('.lang-fill');
const langObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-filled');
      langObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
langFills.forEach((el) => langObserver.observe(el));

// ============ CASE STUDY TABS ============
document.querySelectorAll('.case-tabs').forEach((tabGroup) => {
  const caseId = tabGroup.dataset.case;
  const panelGroup = document.querySelector(`[data-case-panels="${caseId}"]`);
  const tabs = tabGroup.querySelectorAll('.case-tab');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      panelGroup.querySelectorAll('.case-panel').forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.panel === target);
      });
    });
  });
});

// ============ LIVE DOHA CLOCK ============
const clockEl = document.getElementById('dohaClock');
function updateClock() {
  try {
    const now = new Date();
    const timeStr = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Qatar'
    }).format(now);
    clockEl.textContent = `Doha · ${timeStr}`;
  } catch (e) {
    clockEl.textContent = 'Doha, Qatar';
  }
}
updateClock();
setInterval(updateClock, 30000);

// ============ HERO PARALLAX ON MOUSE MOVE ============
const growthline = document.querySelector('.hero__growthline');
document.querySelector('.hero')?.addEventListener('mousemove', (e) => {
  const { innerWidth, innerHeight } = window;
  const x = (e.clientX / innerWidth - 0.5) * 2;
  const y = (e.clientY / innerHeight - 0.5) * 2;
  if (growthline) growthline.style.transform = `translate(${x * -8}px, ${y * -8}px)`;
});

// ============ TYPEWRITER EYEBROW ============
const eyebrowEl = document.querySelector('.hero .eyebrow');
if (eyebrowEl && !reduceMotion) {
  const fullText = eyebrowEl.textContent.trim();
  eyebrowEl.textContent = '';
  eyebrowEl.classList.add('is-typing');
  let i = 0;
  function typeNext() {
    if (i <= fullText.length) {
      eyebrowEl.textContent = fullText.slice(0, i);
      i++;
      setTimeout(typeNext, 22);
    } else {
      setTimeout(() => eyebrowEl.classList.remove('is-typing'), 1400);
    }
  }
  setTimeout(typeNext, 500);
}

// ============ MAGNETIC BUTTONS ============
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ============ 3D TILT CARDS ============
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const strength = card.classList.contains('case-card') ? 3 : card.classList.contains('profile-card') ? 4 : 7;
      card.style.transition = 'transform .1s ease';
      card.style.transform = `perspective(1000px) rotateX(${py * -strength}deg) rotateY(${px * strength}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)';
      card.style.transform = '';
    });
  });
}

// ============ AMBIENT PARTICLES ============
function spawnParticles(containerId, count) {
  const container = document.getElementById(containerId);
  if (!container || reduceMotion) return;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    const size = 2 + Math.random() * 3;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    const duration = 10 + Math.random() * 12;
    p.style.animationDuration = duration + 's';
    p.style.animationDelay = (Math.random() * duration) + 's';
    container.appendChild(p);
  }
}
spawnParticles('particlesHero', 22);
spawnParticles('particlesContact', 16);

// init calls
updateProgress();
updateNav();
updateTimelineFill();
