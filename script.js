(() => {
  const C = window.CONFIG;
  const $ = id => document.getElementById(id);
  const stage = $('stage'), fx = $('fx'), ctx = fx.getContext('2d');

  // ---- nombres
  ['nombre', 'nombre2'].forEach(i => $(i).textContent = C.para);
  document.title = `Para ${C.para} 🎁`;

  // ---- imagen propia en lugar del mapache dibujado (opcional)
  if (C.imagen) {
    const old = $('teddy'), img = new Image();
    img.src = C.imagen; img.id = 'teddy'; img.className = 'teddy'; img.alt = 'Mapache';
    old.replaceWith(img);
  }

  // ---- ajustar escena a la pantalla
  function fit() {
    const s = Math.min(1, innerHeight / 660, innerWidth / 390);
    stage.style.transform = `scale(${s})`;
    fx.width = innerWidth; fx.height = innerHeight;
  }
  addEventListener('resize', fit); fit();

  // ---- fondo: corazones y destellos
  const bg = $('bg');
  const icons = ['💖', '💗', '💕', '🌸', '✨', '🎀'];
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span');
    s.textContent = icons[i % icons.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = 14 + Math.random() * 22 + 'px';
    s.style.animationDuration = 12 + Math.random() * 14 + 's';
    s.style.animationDelay = -Math.random() * 20 + 's';
    bg.appendChild(s);
  }
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('div');
    s.className = 'sp';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = Math.random() * 3 + 's';
    bg.appendChild(s);
  }

  // ---- confeti
  const colors = ['#ff3d81', '#ffc83d', '#7c4dff', '#2ec4b6', '#ff8fb4', '#fff', '#4fc3f7'];
  let parts = [], raf = null;
  function confetti(x, y, n = 120, spread = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 9) * spread;
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, r: Math.random() * 6,
        vr: (Math.random() - .5) * .4, c: colors[(Math.random() * colors.length) | 0],
        heart: Math.random() < .18, life: 0
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    ctx.clearRect(0, 0, fx.width, fx.height);
    parts = parts.filter(p => p.y < fx.height + 30 && p.life < 260);
    for (const p of parts) {
      p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.min(1, (260 - p.life) / 60);
      if (p.heart) { ctx.font = '18px serif'; ctx.fillText('💖', -9, 6); }
      else { ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : null;
    if (!raf) ctx.clearRect(0, 0, fx.width, fx.height);
  }
  const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // ---- globos
  const bcols = ['#ff5d97', '#ffc83d', '#7c4dff', '#2ec4b6', '#ff8a65', '#4fc3f7'];
  function balloon() {
    const b = document.createElement('div');
    b.className = 'balloon';
    const c = bcols[(Math.random() * bcols.length) | 0];
    b.style.background = `radial-gradient(circle at 35% 30%, #fff9 0, ${c} 45%, ${c} 100%)`;
    b.style.left = Math.random() * 92 + '%';
    const d = 7 + Math.random() * 5;
    b.style.animationDuration = d + 's';
    $('balloons').appendChild(b);
    setTimeout(() => b.remove(), d * 1000);
  }
  let balloonTimer;

  // ---- abrir el regalo
  let opened = false;
  $('gift').addEventListener('click', () => {
    if (opened) return; opened = true;
    $('stage').classList.add('opened');
    const [x, y] = center($('gift'));
    confetti(x, y - 60, 160, 1.2);
    setTimeout(() => confetti(innerWidth * .2, innerHeight * .4, 70), 500);
    setTimeout(() => confetti(innerWidth * .8, innerHeight * .4, 70), 700);
    for (let i = 0; i < 8; i++) setTimeout(balloon, i * 260);
    balloonTimer = setInterval(balloon, 2200);
    setTimeout(() => say(C.frases[0]), 1500);
  });

  // ---- osito habla
  let fi = 0, hideT;
  function say(t) {
    const bub = $('bubble');
    $('bubbleText').textContent = t;
    bub.classList.add('show');
    clearTimeout(hideT);
    hideT = setTimeout(() => bub.classList.remove('show'), 4200);
  }
  $('teddy').addEventListener('click', e => {
    if (!opened) return;
    fi = (fi + 1) % C.frases.length;
    say(C.frases[fi]);
    const t = $('teddy'); t.classList.remove('pop'); void t.getBoundingClientRect(); t.classList.add('pop');
    confetti(e.clientX, e.clientY, 22, .6);
  });

  // ---- overlays
  const open = id => $(id).classList.add('on');
  const closeAll = () => document.querySelectorAll('.overlay').forEach(o => o.classList.remove('on'));
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeAll));
  document.querySelectorAll('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) closeAll(); }));

  // carta
  function openCarta() {
    const box = $('cartaTxt'); box.innerHTML = '';
    C.carta.forEach(t => { const p = document.createElement('p'); p.textContent = t; box.appendChild(p); });
    const f = document.createElement('p'); f.className = 'firma'; f.textContent = C.firma; box.appendChild(f);
    open('cartaOv');
    [...box.children].forEach((p, i) => setTimeout(() => { p.classList.add("in"); p.scrollIntoView({behavior:"smooth",block:"nearest"}); }, 500 + i * 1100));
  }
  $('btnCarta').addEventListener('click', openCarta);

  // pastel
  let wishDone = false;
  $('btnPastel').addEventListener('click', () => {
    document.querySelectorAll('.c').forEach(c => c.classList.remove('off'));
    $('cakeHint').textContent = 'Pide un deseo y toca las velitas para apagarlas 🕯️';
    open('pastelOv');
  });
  document.querySelectorAll('.c').forEach(c => c.addEventListener('click', () => {
    c.classList.add('off');
    if (document.querySelectorAll('.c.off').length === 3) {
      $('cakeHint').textContent = C.deseo;
      confetti(innerWidth / 2, innerHeight / 2, 200, 1.3);
      if (!wishDone) {
        wishDone = true;
        setTimeout(() => {                       // 1) imagen "manifestando"
          closeAll();
          $('manifTxt').textContent = C.manifiesto;
          open('manifOv');
          confetti(innerWidth / 2, innerHeight * .35, 120, 1);
          setTimeout(() => {                     // 2) luego la carta
            closeAll();
            setTimeout(() => { openCarta(); $('btnCarta').hidden = false; }, 450);
          }, 5000);
        }, 1600);
      }
    }
  }));
})();
