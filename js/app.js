(() => {
const q = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, quiet = root.classList.contains('quiet');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mobile = () => innerWidth <= 900;
const smooth = t => t * t * (3 - 2 * t);
const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight || 1)); };

/* menü, animasyon */
const head = q('#head'), menu = q('.menu'), motion = q('.motion');
const setMenu = o => { head.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
menu.onclick = () => setMenu(!head.classList.contains('open'));
all('#nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
if (quiet) motion.textContent = 'Animasyonu aç';
motion.onclick = () => { try { localStorage.setItem('noxx:motion', quiet ? 'animated' : 'quiet'); } catch {} location.reload(); };

/* görünür olunca yüksel */
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { threshold: .12 });
all('.rise').forEach(el => rise.observe(el));
/* görünen filmler sessiz oynar */
const seen = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting && !quiet ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .35 });
all('video.auto').forEach(v => seen.observe(v));

/* film penceresi */
const lb = q('.lb'), lbBody = q('.lbBody', lb);
const openFilm = b => {
  const { v, yt } = b.dataset;
  lbBody.innerHTML = v ? `<video src="${v}" controls autoplay playsinline></video>`
    : `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0" title="Film" allow="autoplay; fullscreen; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p>Film açılmazsa <a href="https://www.youtube.com/watch?v=${yt}" target="_blank" rel="noopener">YouTube’da izleyin</a>.</p>`;
  lb.showModal();
};
document.addEventListener('click', e => { const b = e.target.closest('[data-v],[data-yt]'); if (b) openFilm(b); });
q('.lbX').onclick = () => lb.close();
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('close', () => { lbBody.innerHTML = ''; });
const player = q('.player');
new IntersectionObserver(([e]) => { if (!e.isIntersecting) player.pause(); }).observe(player);

/* rakamlar */
if (!quiet) { const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const n = +e.target.dataset.n, t0 = performance.now();
  const step = t => { const k = clamp((t - t0) / 1400); e.target.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .6 }); all('[data-n]').forEach(el => io.observe(el)); }

/* hizmet silindiri */
const drum = q('.drum'), cards = all('.svc'), step = 360 / cards.length;
let turn = 0;
const radius = () => mobile() ? 320 : 440;
const place = () => { cards.forEach((c, i) => { c.style.transform = quiet ? '' : `rotateY(${i * step}deg) translateZ(${radius()}px)`; }); spin(); };
const spin = () => {
  if (quiet) return;
  drum.style.transform = `translateZ(${-radius()}px) rotateY(${-turn * step}deg)`;
  const front = ((turn % cards.length) + cards.length) % cards.length;
  cards.forEach((c, i) => { c.tabIndex = i === front ? 0 : -1; const d = Math.min(Math.abs(i - front), cards.length - Math.abs(i - front)); c.style.opacity = d > 2 ? .15 : 1 - d * .28; });
};
all('[data-turn]').forEach(b => b.onclick = () => { turn += +b.dataset.turn; spin(); });
let downX = null, dragged = false;
const wrap = q('.drumWrap');
wrap.addEventListener('pointerdown', e => { downX = e.clientX; dragged = false; });
addEventListener('pointerup', e => { if (downX === null) return; const d = e.clientX - downX; downX = null; if (Math.abs(d) > 40) { dragged = true; turn += d < 0 ? 1 : -1; spin(); } });
wrap.addEventListener('dragstart', e => e.preventDefault());
cards.forEach((c, i) => c.addEventListener('click', e => {
  if (quiet) return;
  const front = ((turn % cards.length) + cards.length) % cards.length;
  if (dragged || i !== front) { e.preventDefault(); if (!dragged) { let d = i - front; if (d > 4) d -= 8; if (d < -4) d += 8; turn += d; spin(); } }
}));
addEventListener('resize', place); place();

/* işler: animasyonlu görünüm ya da süzülebilir liste */
const folio = q('#isler'), works = all('.work'), filters = all('[data-filter]'), views = all('[data-view]'), count = q('.count'), N = works.length, D = 950;
const isTunnel = () => folio.classList.contains('tunnel');
const cur = new Map();
let at = 0, skipUntil = 0;
const jump = top => { skipUntil = performance.now() + 250; scrollTo({ top, behavior: 'instant' }); };
const draw = pos => {
  works.forEach((w, i) => {
    const rel = (pos - i) * D, far = clamp(-rel / D), side = i % 2 ? 1 : -1;
    const o = rel > 0 ? clamp(1 - rel / 620) : clamp(1 - (-rel - D * .8) / D);
    const x = side * innerWidth * (mobile() ? .5 : .4) * far - side * Math.max(rel, 0) * .9;
    w.style.transform = `translate3d(${x}px,0,${rel}px) rotateY(${-side * 28 * far}deg)`;
    w.style.opacity = o; w.style.visibility = o < .01 ? 'hidden' : 'visible'; w.style.zIndex = N - i;
    q('.info', w).style.opacity = clamp(1 - Math.abs(rel) / 420);
    const on = Math.abs(rel) < 300;
    if (on !== w.classList.contains('on')) { w.classList.toggle('on', on); const v = q('video', w); if (v) on ? v.play().catch(() => {}) : v.pause(); }
  });
  count.textContent = `${Math.round(pos) + 1} / ${N}`;
};
/* yukarı dönerken tünel tek ekrana iner: geriye doğru oynamaz, görüntü yerinden oynamaz */
const setFlat = flat => {
  if (folio.classList.contains('flat') === flat) return;
  const r = folio.getBoundingClientRect(), y = scrollY;
  folio.classList.toggle('flat', flat);
  if (flat) draw(Math.round(at)); else cur.delete(folio);
  if (r.top < 0) jump(flat && r.bottom > innerHeight ? y + r.top : y - (r.height - folio.offsetHeight));
};
let lastY = scrollY, up = 0;
addEventListener('scroll', () => {
  const dy = scrollY - lastY; lastY = scrollY;
  if (!isTunnel() || performance.now() < skipUntil) { up = 0; return; }
  up = dy < 0 ? up - dy : 0;
  const top = folio.getBoundingClientRect().top;
  if (up > 24 && top < -4) { setFlat(true); lastY = scrollY; up = 0; }
  else if (top >= innerHeight || (dy > 0 && top > innerHeight * .6)) setFlat(false);
}, { passive: true });

const setFilter = f => {
  filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === f));
  works.forEach(w => { w.hidden = f !== 'tumu' && !w.dataset.cat.split(' ').includes(f); });
};
const setView = v => {
  folio.classList.remove('flat'); cur.delete(folio);
  folio.classList.toggle('tunnel', v === 'sahne' && !quiet);
  views.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
  works.forEach(w => { w.removeAttribute('style'); w.classList.remove('on'); q('.info', w).removeAttribute('style'); q('video', w)?.pause(); });
  setFilter('tumu');
};
filters.forEach(b => b.onclick = () => setFilter(b.dataset.filter));
let saved; try { saved = localStorage.getItem('noxx:view'); } catch {}
setView(quiet || saved === 'liste' ? 'liste' : 'sahne');
views.forEach(b => b.onclick = () => { try { localStorage.setItem('noxx:view', b.dataset.view); } catch {} setView(b.dataset.view); jump(folio.offsetTop - (isTunnel() ? 0 : 68)); });

const goTo = i => {
  if (!isTunnel()) { setFilter('tumu'); return works[i].scrollIntoView({ behavior: 'instant' }); }
  setFlat(false); jump(folio.offsetTop + (folio.offsetHeight - innerHeight) * i / (N - 1));
};
const fromHash = () => { const i = works.findIndex(w => '#' + w.id === location.hash); if (i >= 0) goTo(i); };
addEventListener('hashchange', fromHash); addEventListener('load', fromHash);
works.forEach((w, i) => w.addEventListener('focusin', () => { if (isTunnel() && !w.classList.contains('on')) goTo(i); }));
/* menü bağlantıları: tünel, kaydırma başlamadan doğru boya getirilir */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || !isTunnel()) return;
  const t = q(a.getAttribute('href')); if (!t) return;
  if (t === folio) { e.preventDefault(); setFlat(false); jump(folio.offsetTop); history.pushState(null, '', '#isler'); }
  else if (folio.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_PRECEDING) { if (folio.getBoundingClientRect().top < 0) setFlat(true); }
  else setFlat(false);
}, true);

/* liste: fareyle üstüne gelince; dokunmatik ekranda ekrana girince oynar */
if (!quiet) {
  const hover = matchMedia('(hover: hover)').matches;
  const inView = new IntersectionObserver(es => es.forEach(e => { if (isTunnel()) return; e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .75 });
  works.forEach(w => {
    const v = q('video', w); if (!v) return;
    if (!hover) return inView.observe(v);
    const b = v.closest('button');
    ['pointerenter', 'focus'].forEach(t => b.addEventListener(t, () => { if (!isTunnel()) v.play().catch(() => {}); }));
    ['pointerleave', 'blur'].forEach(t => b.addEventListener(t, () => { if (!isTunnel()) v.pause(); }));
  });
}

/* paylaşım ve e-posta konusu */
all('.share').forEach(b => b.onclick = async () => {
  const url = location.href.split('#')[0] + '#' + b.dataset.share;
  try { await navigator.clipboard.writeText(url); b.textContent = 'Bağlantı kopyalandı'; } catch { b.textContent = url; }
  setTimeout(() => { b.textContent = 'Bağlantıyı kopyala'; }, 2500);
});
const mail = q('.mail'), note = q('.close .note');
document.addEventListener('click', e => { const a = e.target.closest('[data-brief]'); if (a && !e.defaultPrevented) mail.href = mail.href.replace(/subject=[^&]*/, 'subject=' + encodeURIComponent('Hayalimizdeki proje: ' + a.dataset.brief)); });
/* e-posta uygulaması olmayan bilgisayarlar için adres panoya da kopyalanır */
mail.addEventListener('click', () => { navigator.clipboard?.writeText(mail.textContent).then(() => { note.textContent = 'E-posta uygulamanız açılmadıysa adres kopyalandı.'; }, () => {}); });

if (quiet) return;

/* açılışta 3D ışık tozu */
const hero = q('.hero'), bg = q('.heroBg'), canvas = q('#dust'), ctx = canvas.getContext('2d');
let W = 0, H = 0, px = 0, py = 0, heroOn = true;
const size = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
addEventListener('resize', size); size();
addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; });
new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; }).observe(hero);
const dust = t => {
  ctx.clearRect(0, 0, W, H);
  const cols = mobile() ? 34 : 70, rows = 26, f = 520;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c - cols / 2) * 46 + px * -220, z = 160 + r * 62;
    const y = 250 + Math.sin(c * .28 + t * .0009) * 34 + Math.cos(r * .42 + t * .0012) * 34 + py * -90;
    const s = f / (f + z), X = W / 2 + x * s * 1.5, Y = H * .46 + y * s * 1.25;
    if (X < 0 || X > W || Y > H) continue;
    ctx.fillStyle = `rgba(190,208,255,${clamp(s * 1.3 - .12, 0, .85)})`;
    const d = s * 3.2; ctx.fillRect(X, Y, d, d);
  }
};

const ease = el => { const p = progress(el), c = cur.has(el) ? cur.get(el) : p, n = c + (p - c) * .12; cur.set(el, Math.abs(p - n) < .0005 ? p : n); return cur.get(el); };
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; };

const frame = t => {
  if (heroOn) {
    dust(t);
    bg.style.setProperty('--mx', `${px * -22}px`); bg.style.setProperty('--my', `${py * -16}px`);
    bg.style.setProperty('--s', 1.03 + clamp(scrollY / innerHeight) * .18);
  }
  if (isTunnel() && !folio.classList.contains('flat') && near(folio)) {
    const f = ease(folio) * (N - 1), i0 = Math.floor(f);
    at = i0 + smooth(clamp((f - i0 - .18) / .64));
    draw(at);
  }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
})();
