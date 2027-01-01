const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
document.documentElement.classList.add('js');
$('#theme').onclick = () => { const d = document.documentElement.classList.toggle('dark'); try { localStorage.theme = d ? 'dark' : 'light'; } catch (e) {} };
$('#menu').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
all('#nav a').forEach(a => a.onclick = () => { $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', false); });
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {threshold: 0});
all('.reveal').forEach(el => io.observe(el));
all('form[data-confirm]').forEach(f => f.onsubmit = () => confirm(f.dataset.confirm));

const picked = () => all('.chip[aria-pressed=true]');
all('.chip').forEach(c => c.onclick = () => {
  c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
  const names = [...new Set(picked().map(x => x.dataset.product))];
  $('#result').textContent = names.length ? 'Suggested for you: ' + names.join(' + ') : '';
  $('#use').hidden = !names.length || !$('#demo');
});
if ($('#use')) $('#use').onclick = () => {
  const names = [...new Set(picked().map(x => x.dataset.product))], sel = $('#demo [name=product]');
  sel.value = names.length === 1 ? names[0] : 'ERP and LMS / custom';
  $('#demo [name=message]').value = 'We need: ' + picked().map(x => x.textContent).join(', ');
  $('#contact').scrollIntoView(); $('#demo [name=name]').focus({preventScroll: true});
};
if ($('#demo')) $('#demo').onsubmit = async e => {
  e.preventDefault();
  if (e.target.dataset.mailto) {
    const d = new FormData(e.target), body = ['name', 'email', 'phone', 'product', 'message'].map(k => k + ': ' + d.get(k)).join('\n');
    location.href = 'mailto:' + e.target.dataset.mailto + '?subject=Demo%20request&body=' + encodeURIComponent(body);
    $('#status').textContent = 'Your email app should open. Press send there to reach us.';
    return;
  }
  const f = e.target, b = f.querySelector('button'), out = $('#status');
  b.disabled = true; out.textContent = 'Sending…';
  try {
    const r = await fetch(f.action, {method: 'POST', body: new FormData(f), headers: {'X-Requested-With': 'fetch'}});
    const j = await r.json(); out.textContent = j.message; if (j.ok) f.reset();
  } catch (err) { out.textContent = 'Could not send. Please reload the page and try again.'; }
  b.disabled = false;
};

// ---- effects ----
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = $('#progress');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, {passive: true});

if (!calm) {
  addEventListener('animationend', e => {
    if (e.animationName === 'up' && e.target.matches('.reveal .card')) {
      e.target.style.cssText = 'opacity:1;transform:none;animation:none';
      e.target.style.transform = '';
      e.target.classList.add('shown');
    }
  });
  all('.btn, .chip').forEach(b => b.addEventListener('pointerdown', e => {
    const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.style.position = 'relative'; b.style.overflow = 'hidden'; b.append(s); setTimeout(() => s.remove(), 600);
  }));
  if (matchMedia('(pointer: fine)').matches) all('.lift, .mock').forEach(c => {
    c.onpointermove = e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    };
    c.onpointerleave = () => c.style.transform = '';
  });
  const word = $('#rotate');
  if (word) {
    const words = word.dataset.words.split('|'); let i = 0;
    setInterval(() => { word.textContent = words[++i % words.length]; word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap'); }, 2200);
  }
  const cv = $('#fx');
  if (cv) {
    const ctx = cv.getContext('2d'), colors = ['#1a66d9', '#d93d32', '#f2ad00', '#1e9d60'];
    let dots = [], w, h, mx = -999, my = -999, visible = true;
    const size = () => {
      w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight;
      dots = Array.from({length: Math.min(90, w / 9 | 0)}, (_, i) => ({x: Math.random() * w, y: Math.random() * h, ox: 0, oy: 0, p: Math.random() * 6, r: 1.5 + Math.random() * 2, c: colors[i % 4]}));
    };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv);
    const draw = t => {
      requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      dots.forEach(d => {
        const dx = d.x - mx, dy = d.y - my, dist = Math.hypot(dx, dy) || 1, push = Math.max(0, 120 - dist) / 3;
        d.ox += (dx / dist * push - d.ox) * .1; d.oy += (dy / dist * push - d.oy) * .1;
        ctx.globalAlpha = .5; ctx.fillStyle = d.c; ctx.beginPath();
        ctx.arc(d.x + d.ox + Math.sin(t / 1400 + d.p) * 10, d.y + d.oy + Math.cos(t / 1700 + d.p) * 10, d.r, 0, 7); ctx.fill();
      });
    };
    requestAnimationFrame(draw);
  }
}
