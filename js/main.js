const root = document.documentElement;
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav-links');
const header = document.querySelector('header');

/* Menu */
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

/* Header compacto ao rolar */
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    header.classList.toggle('scrolled', window.scrollY > 24);
    ticking = false;
  });
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* Consulta (dialog) */
const dialog = document.querySelector('#booking');
const title = document.querySelector('#dialog-title');
const intro = document.querySelector('#dialog-intro');
const form = document.querySelector('#booking-form');
const result = document.querySelector('#booking-result');
const message = document.querySelector('#booking-text');
const status = document.querySelector('#copy-status');
const edit = document.querySelector('#booking-edit');

function showForm() {
  title.textContent = 'Vamos conhecer seu pet?';
  intro.hidden = false;
  form.hidden = false;
  result.hidden = true;
  form.elements.pet.focus();
}

function showMessage(text, fromForm) {
  title.textContent = 'Consulta preparada';
  intro.hidden = true;
  form.hidden = true;
  result.hidden = false;
  edit.hidden = !fromForm;
  message.value = text;
  status.textContent = '';
  message.focus();
}

for (const button of document.querySelectorAll('[data-book]')) {
  button.addEventListener('click', () => {
    form.reset();
    const today = new Date();
    form.elements.dia.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
    dialog.showModal();
    showForm();
  });
}
for (const button of document.querySelectorAll('[data-query]')) {
  button.addEventListener('click', () => {
    dialog.showModal();
    showMessage(button.dataset.query, false);
  });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const lines = [
    'Olá! Gostaria de consultar a disponibilidade de banho e tosa na Casa Pipo.',
    'Nome do pet: ' + data.get('pet'),
    'Espécie: ' + data.get('especie'),
    'Porte: ' + data.get('porte'),
    'Serviço: ' + data.get('servico')
  ];
  if (data.get('dia')) lines.push('Preferência: ' + data.get('dia').split('-').reverse().join('/'));
  lines.push('Podem me informar o valor e os horários disponíveis?');
  showMessage(lines.join('\n'), true);
});
edit.addEventListener('click', showForm);
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
document.querySelector('#booking-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = 'Mensagem copiada.';
  } catch {
    message.focus();
    message.select();
    status.textContent = 'Mensagem selecionada. Use a opção Copiar do seu dispositivo.';
  }
});

/* Link ativo no menu */
const sections = [...nav.querySelectorAll('a')].map(a => [a, document.querySelector(a.getAttribute('href'))]);
const activeObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const [a, s] of sections) a.classList.toggle('active', s === entry.target);
  }
}, { rootMargin: '-45% 0px -50% 0px' });
for (const [, s] of sections) if (s) activeObserver.observe(s);

/* Preenchimento dos botões nasce do ponto onde o cursor entra */
for (const btn of document.querySelectorAll('.btn, .light-btn')) {
  btn.addEventListener('pointerenter', event => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--mx', ((event.clientX - r.left) / r.width * 100) + '%');
    btn.style.setProperty('--my', ((event.clientY - r.top) / r.height * 100) + '%');
  });
}

/* Faixas: repete o conteúdo até cobrir telas largas (número par de cópias, para o loop em -50% ficar contínuo) */
const tracks = [...document.querySelectorAll('.marquee-track')];
function fillTracks() {
  for (const track of tracks) {
    const unit = track.dataset.unit || (track.dataset.unit = track.innerHTML);
    let html = unit;
    track.innerHTML = html;
    while (track.scrollWidth < window.innerWidth * 2.4) {
      html += unit;
      track.innerHTML = html;
    }
  }
}
fillTracks();
let fillTimer;
let lastWidth = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth <= lastWidth) return;
  lastWidth = window.innerWidth;
  clearTimeout(fillTimer);
  fillTimer = setTimeout(fillTracks, 200);
});

/* Etapa atual no "palco" da história */
const stageIcon = document.querySelector('.stage-icon use');
const stageCount = document.querySelector('.stage-count b');
const steps = [...document.querySelectorAll('.story-step')];
function setStage(index) {
  const step = steps[Math.max(0, index)];
  if (!step || !stageIcon) return;
  const id = '#' + step.dataset.icon;
  if (stageIcon.getAttribute('href') === id) return;
  stageIcon.setAttribute('href', id);
  stageCount.textContent = Math.max(0, index) + 1;
  if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.fromTo('.stage-core', { scale: 0.8, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.2)', overwrite: true });
  }
}

/* Movimento */
if (window.gsap && window.ScrollTrigger) {
  initMotion();
} else {
  for (const step of steps) step.classList.add('on');
  document.querySelector('.trail-fill').style.transform = 'scaleY(1)';
  document.querySelector('.ring-fill').style.strokeDashoffset = '0';
}
root.classList.remove('pre');

function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  const ease = 'expo.out';

  /* Loop que só roda quando visível */
  const loopWhileVisible = (trigger, animation) => ScrollTrigger.create({
    trigger, start: 'top bottom', end: 'bottom top',
    onToggle: self => self.isActive ? animation.play() : animation.pause()
  });

  /* História: trilha, anel e carimbos acompanham o scroll */
  gsap.timeline({ scrollTrigger: { trigger: '.story-track', start: 'top 60%', end: 'bottom 60%', scrub: 0.6 } })
    .to('.trail-fill', { scaleY: 1, ease: 'none' }, 0)
    .to('.ring-fill', { strokeDashoffset: 0, ease: 'none' }, 0);
  steps.forEach((step, i) => ScrollTrigger.create({
    trigger: step, start: 'top 62%',
    onEnter: () => { step.classList.add('on'); setStage(i); },
    onLeaveBack: () => { step.classList.remove('on'); setStage(i - 1); }
  }));

  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
    fine: '(hover: hover) and (pointer: fine)'
  }, context => {
    const { motion, reduce, fine } = context.conditions;

    if (reduce) {
      gsap.utils.toArray('[data-reveal]').forEach(el => {
        gsap.from(el, { autoAlpha: 0, duration: 0.6, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
      });
      return;
    }
    if (!motion) return;

    /* Abertura: o momento principal */
    gsap.timeline({ defaults: { duration: 0.9, ease } })
      .from('.hero-blob', { scale: 0.4, autoAlpha: 0, duration: 1.4, stagger: 0.15 }, 0)
      .from('.hero h1 .ln > span', { yPercent: 115, rotation: 4, stagger: 0.12, duration: 1.1 }, 0.05)
      .from('.portrait > img', { clipPath: 'circle(0% at 6% 94%)', duration: 1.4, ease: 'expo.inOut' }, 0.1)
      .from('.portrait-blob', { scale: 0.6, autoAlpha: 0, duration: 1.2 }, 0.3)
      .from('.portrait-mark', { scale: 0, rotation: -200, duration: 0.9, ease: 'back.out(1.8)' }, 0.75)
      .from('.sticker', { y: -30, rotation: -20, autoAlpha: 0, duration: 0.8, ease: 'back.out(2)' }, 1)
      .from('.hero-copy > p:not(.hint)', { y: 24, autoAlpha: 0 }, 0.45)
      .from('.hero-actions > *', { y: 20, autoAlpha: 0, stagger: 0.08 }, 0.6)
      .from('.hero .hint', { autoAlpha: 0, duration: 0.6 }, 1.4)
      .from('.hero-paws .icon', { scale: 0, autoAlpha: 0, stagger: 0.12, duration: 0.6, ease: 'back.out(2.5)' }, 0.9);

    /* Blobs vivos */
    const blobs = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { duration: 6, ease: 'sine.inOut' } })
      .to('.portrait-blob', { borderRadius: '58% 42% 38% 30% / 34% 52% 28% 40%', rotation: 3 }, 0)
      .to('.hb1', { borderRadius: '60% 40% 55% 45% / 40% 60% 42% 58%', rotation: 20 }, 0)
      .to('.hb2', { borderRadius: '40% 60% 45% 55% / 60% 38% 62% 40%', rotation: -16 }, 0);
    loopWhileVisible('.hero', blobs);

    /* Parallax do hero com o scroll */
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero-paws', { yPercent: 40, ease: 'none' }, 0)
      .to('.hb1', { yPercent: 30, ease: 'none' }, 0)
      .to('.portrait', { yPercent: 8, ease: 'none' }, 0)
      .to('.hero-copy', { yPercent: -6, ease: 'none' }, 0);

    /* Faixas cruzadas: sentidos opostos, aceleram e invertem com o scroll */
    const bands = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'none', duration: 30 } })
      .to('.m-purple .marquee-track', { xPercent: -50 }, 0)
      .fromTo('.m-green .marquee-track', { xPercent: -50 }, { xPercent: 0 }, 0);
    loopWhileVisible('.marquees', bands);
    let bandDir = 1;
    ScrollTrigger.create({
      trigger: '.marquees', start: 'top bottom', end: 'bottom top',
      onUpdate: self => {
        bandDir = self.direction || bandDir;
        const boost = Math.min(4, Math.abs(self.getVelocity()) / 300);
        gsap.to(bands, { timeScale: bandDir * (1 + boost), duration: 0.25, overwrite: true });
      }
    });
    const settle = () => gsap.to(bands, { timeScale: bandDir, duration: 1.2, overwrite: true });
    ScrollTrigger.addEventListener('scrollEnd', settle);

    /* Títulos sobem de dentro da máscara */
    gsap.utils.toArray('[data-reveal="mask"]').forEach(el => {
      gsap.from(el.querySelectorAll('.ln > span'), {
        yPercent: 115, duration: 1, ease, stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });

    /* Foto do banho abre em recorte, com o blob verde atrás */
    gsap.timeline({ defaults: { duration: 1.3, ease: 'expo.inOut' }, scrollTrigger: { trigger: '.groom-media', start: 'top 80%', once: true } })
      .from('.groom-frame', { clipPath: 'inset(18% 22% 18% 22% round 32px)' })
      .from('.groom-photo', { scale: 1.25 }, 0)
      .from('.groom-blob', { scale: 0.5, autoAlpha: 0, rotation: -30, duration: 1.4, ease }, 0.2)
      .from('.bubble', { scale: 0, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: 'back.out(2)' }, 0.8);

    /* Grupos e listas */
    gsap.utils.toArray('[data-reveal="up"]').forEach(el => {
      gsap.from(el, { y: 28, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    gsap.utils.toArray('[data-reveal="stagger"]').forEach(el => {
      gsap.from(el.children, { y: 40, autoAlpha: 0, duration: 0.9, ease, stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });

    /* Bolhas do banho flutuando */
    const bubbles = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { ease: 'sine.inOut', duration: 2.4 } })
      .to('.b1', { y: -18, x: 6 }, 0).to('.b2', { y: -26, x: -4 }, 0.4).to('.b3', { y: -14, x: -6 }, 0.2).to('.b4', { y: -20, x: 5 }, 0.6);
    loopWhileVisible('.groom-media', bubbles);

    /* Patas gigantes da história deslizam em camadas */
    gsap.timeline({ scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo('.story-deco .icon:nth-child(1)', { yPercent: 30, rotation: 10 }, { yPercent: -40, rotation: 35, ease: 'none' }, 0)
      .fromTo('.story-deco .icon:nth-child(2)', { yPercent: -20 }, { yPercent: 60, rotation: -40, ease: 'none' }, 0)
      .fromTo('.story-deco .icon:nth-child(3)', { yPercent: 40 }, { yPercent: -80, ease: 'none' }, 0);

    /* Táxi dog atravessa o card com o scroll */
    gsap.fromTo('.car', { x: -40 }, {
      x: () => document.querySelector('.delivery').offsetWidth + 10, ease: 'none',
      scrollTrigger: { trigger: '.delivery', start: 'top 90%', end: 'bottom 20%', scrub: 0.8, invalidateOnRefresh: true }
    });
    gsap.from('.delivery', { scale: 0.94, duration: 1.1, ease, scrollTrigger: { trigger: '.delivery', start: 'top 85%', once: true } });

    /* Fechamento: selo gira, blobs flutuam com o scroll */
    const badge = gsap.to('.badge svg', { rotation: 360, duration: 16, ease: 'none', repeat: -1, paused: true, transformOrigin: '50% 50%' });
    loopWhileVisible('.closing', badge);
    gsap.timeline({ scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo('.cb1', { y: 60 }, { y: -40, ease: 'none' }, 0)
      .fromTo('.cb2', { y: -30, x: -20 }, { y: 30, x: 30, ease: 'none' }, 0);

    /* Rodapé: patinhas andando */
    gsap.from('.foot-trail .icon', {
      scale: 0, autoAlpha: 0, duration: 0.45, ease: 'back.out(2.5)', stagger: 0.1,
      scrollTrigger: { trigger: 'footer', start: 'top 85%', once: true }
    });
    gsap.from('.foot-top > *', {
      y: 30, autoAlpha: 0, duration: 0.9, ease, stagger: 0.08,
      scrollTrigger: { trigger: 'footer', start: 'top 85%', once: true }
    });

    /* Interações com mouse (só em dispositivos com cursor) */
    if (fine) {
      const hero = document.querySelector('.hero');
      const moves = [
        [gsap.quickTo('.portrait', 'x', { duration: 0.8, ease: 'power3' }), gsap.quickTo('.portrait', 'y', { duration: 0.8, ease: 'power3' }), 14],
        [gsap.quickTo('.hero-paws', 'x', { duration: 1.2, ease: 'power3' }), gsap.quickTo('.hero-paws', 'y', { duration: 1.2, ease: 'power3' }), -28],
        [gsap.quickTo('.hb2', 'x', { duration: 1.6, ease: 'power3' }), gsap.quickTo('.hb2', 'y', { duration: 1.6, ease: 'power3' }), 36]
      ];
      const heroMove = event => {
        const r = hero.getBoundingClientRect();
        const nx = (event.clientX - r.left) / r.width - 0.5;
        const ny = (event.clientY - r.top) / r.height - 0.5;
        for (const [qx, qy, k] of moves) { qx(nx * k); qy(ny * k); }
      };
      const heroLeave = () => { for (const [qx, qy] of moves) { qx(0); qy(0); } };
      hero.addEventListener('pointermove', heroMove);
      hero.addEventListener('pointerleave', heroLeave);

      /* Imagem dos produtos segue o cursor dentro do recorte */
      const cards = gsap.utils.toArray('article').map(card => {
        const img = card.querySelector('img');
        const qx = gsap.quickTo(img, 'x', { duration: 0.7, ease: 'power3' });
        const qy = gsap.quickTo(img, 'y', { duration: 0.7, ease: 'power3' });
        const move = event => {
          const r = card.getBoundingClientRect();
          qx(((event.clientX - r.left) / r.width - 0.5) * -18);
          qy(((event.clientY - r.top) / r.height - 0.5) * -12);
          gsap.to(img, { scale: 1.1, duration: 0.8, ease: 'power3', overwrite: 'auto' });
        };
        const leave = () => { qx(0); qy(0); gsap.to(img, { scale: 1.04, duration: 0.8, ease: 'power3', overwrite: 'auto' }); };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        return [card, move, leave];
      });

      return () => {
        hero.removeEventListener('pointermove', heroMove);
        hero.removeEventListener('pointerleave', heroLeave);
        for (const [card, move, leave] of cards) { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); }
        ScrollTrigger.removeEventListener('scrollEnd', settle);
      };
    }
    return () => ScrollTrigger.removeEventListener('scrollEnd', settle);
  });

  /* Clique no amarelo deixa uma pegada (funciona também com movimento reduzido, só sem o salto) */
  const hero = document.querySelector('.hero');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  hero.addEventListener('pointerdown', event => {
    if (event.target.closest('a, button, .portrait')) return;
    const r = hero.getBoundingClientRect();
    const paw = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    paw.setAttribute('class', 'icon stamp-paw');
    paw.setAttribute('aria-hidden', 'true');
    paw.innerHTML = '<use href="#i-paw"/>';
    paw.style.left = (event.clientX - r.left) + 'px';
    paw.style.top = (event.clientY - r.top) + 'px';
    paw.style.fill = gsap.utils.random(['#602dc4', '#4f9c0d', '#ffffff', '#000000']);
    hero.appendChild(paw);
    const still = reduceMotion.matches;
    gsap.timeline({ onComplete: () => paw.remove() })
      .fromTo(paw, { scale: still ? 1 : 0, rotation: gsap.utils.random(-40, 40), autoAlpha: still ? 0 : 1 },
        { scale: 1, autoAlpha: 1, duration: still ? 0.2 : 0.45, ease: still ? 'none' : 'back.out(3)' })
      .to(paw, { autoAlpha: 0, y: still ? 0 : -12, duration: 0.8, ease: 'power2.in' }, 1.4);
    const paws = hero.querySelectorAll('.stamp-paw');
    if (paws.length > 14) paws[0].remove();
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
}
