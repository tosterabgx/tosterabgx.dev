const photo = document.querySelector('.photo'), title = photo.querySelector('h1');
const fullName = title.textContent.trim(), words = fullName.split(/\s+/), half = Math.ceil(words.length / 2);
function placeName() {
  const w = photo.clientWidth, h = photo.clientHeight, scale = Math.max(w / 2880, h / 1846);
  const stacked = matchMedia('(max-width: 760px), (max-width: 1000px) and (orientation: portrait)').matches;
  const lines = stacked && words.length > 1 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [fullName];
  title.replaceChildren(...lines.flatMap((text, i) => {
    const span = document.createElement('span');
    span.textContent = text;
    return i ? [' ', span] : [span];
  }));
  title.style.fontSize = '100px';
  const spans = [...title.children], wide = spans.map((p) => p.offsetWidth / 100);
  const size = Math.min(...wide.map((n) => w * (stacked ? 0.9 : 0.8) / n), h * (lines.length > 1 ? 0.12 : 0.24));
  const foot = (lines.length > 1 ? 640 : 626) * scale + (h - 1846 * scale) * 0.35;
  title.style.fontSize = size + 'px';
  spans.forEach((p, i) => {
    p.style.left = (w - wide[i] * size) / 2 + 'px';
    p.style.top = foot - size * (0.86 + 0.9 * (spans.length - 1 - i)) + 'px';
  });
  const line = document.querySelector('.intro');
  line.style.cssText = '';
  if (!stacked) {
    const start = (w - 2880 * scale) * 0.45 + 1630 * scale, end = (w + wide[0] * size) / 2 - size * 0.02;
    line.style.fontSize = '100px';
    const fit = (end - start) / line.offsetWidth * 100;
    line.style.cssText = 'font-size:' + fit + 'px;top:' + (foot + size * 0.07) + 'px;right:' + (w - end + size * 0.07) + 'px';
  }
}
placeName();
addEventListener('resize', placeName);
if (document.fonts) document.fonts.ready.then(placeName);

function playIntro() {
  const root = document.documentElement;
  const done = () => root.classList.remove('intro-on');
  if (!root.classList.contains('intro-on')) return;
  if (scrollY > 40) return done();
  const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), small = W <= 760;
  const cw = small ? 3 : 4, ch = small ? 4 : 6, cols = Math.ceil(W / cw), rows = Math.ceil(H / ch);
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.className = 'intro-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = W * dpr; canvas.height = H * dpr;
  const cover = '#020a07', hex = '0123456789abcdef';
  const bytes = Array.from(new TextEncoder().encode(fullName), (b) => b.toString(16).padStart(2, '0')).join('');

  const mask = document.createElement('canvas'), m = mask.getContext('2d', { willReadFrequently: true });
  mask.width = W; mask.height = H;
  const size = parseFloat(getComputedStyle(title).fontSize);
  m.font = '700 ' + size + 'px "Funnel Display", system-ui, sans-serif';
  const box = m.measureText('H'), range = document.createRange();
  let top = H, bottom = 0, left = W, right = 0;
  title.querySelectorAll('span').forEach((span) => {
    const text = span.firstChild, r = span.getBoundingClientRect();
    top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom);
    left = Math.min(left, r.left); right = Math.max(right, r.right);
    const base = r.top + r.height / 2 + (box.fontBoundingBoxAscent - box.fontBoundingBoxDescent) / 2;
    for (let i = 0; i < text.length; i++) {
      range.setStart(text, i); range.setEnd(text, i + 1);
      m.fillText(text.data[i], range.getBoundingClientRect().left, base);
    }
  });
  const px = m.getImageData(0, 0, W, H).data, lit = [];
  const midX = (left + right) / 2, midY = (top + bottom) / 2;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let sum = 0, n = 0;
    for (let j = 1; j < ch; j += 2) for (let i = 1; i < cw; i += 2) {
      const a = (y * ch + j) * W + x * cw + i;
      if (x * cw + i < W && y * ch + j < H) { sum += px[a * 4 + 3]; n++; }
    }
    if (n && sum / n > 90) lit.push({ x: x * cw, y: y * ch, c: hex.indexOf(bytes[(x + y * 7) % bytes.length]), at: 90 + (x / cols) * 620 + Math.random() * 620, power: sum / n / 255 });
  }

  const pad = small ? 5 : 7, sprite = (color, glow, blur) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), sw = cw + pad * 2, sh = ch + pad * 2;
    c.width = sw * 16 * dpr; c.height = sh * dpr;
    g.scale(dpr, dpr);
    g.font = '500 ' + (small ? 4.6 : 6.4) + 'px "Geist Mono", ui-monospace, monospace';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.shadowColor = glow; g.shadowBlur = blur * dpr;
    for (let i = 0; i < 16; i++) for (let k = 0; k < (blur ? 2 : 1); k++) g.fillText(hex[i], i * sw + sw / 2, sh / 2);
    return (code, x, y) => ctx.drawImage(c, code * sw * dpr, 0, sw * dpr, sh * dpr, x - pad, y - pad, sw, sh);
  };
  const fresh = sprite('#c9f7e2', '#2fd596', small ? 4 : 6), warm = sprite('#2cb27d', '#007a4f', small ? 3 : 5);

  const bw = small ? 15 : 20, bh = small ? 16 : 20, far = Math.hypot(W / 2, Math.max(midY, H - midY)), blocks = [];
  for (let y = 0; y < H; y += bh) for (let x = 0; x < W; x += bw) {
    const d = Math.hypot((x - midX) * 0.62, y - midY) / far;
    blocks.push({ x, y, at: d * 640 + Math.random() * 230 });
  }

  const fillEnd = 1380, revealAt = 1700, end = revealAt + 1080;
  let start = 0, stop = false;
  const finish = () => {
    if (stop) return;
    stop = true;
    canvas.remove(); done();
    ['keydown', 'wheel', 'touchmove'].forEach((n) => removeEventListener(n, skip));
  };
  const skip = () => { const t = performance.now() - start; if (t < revealAt) start -= revealAt - t; };
  canvas.addEventListener('click', skip);
  ['keydown', 'wheel', 'touchmove'].forEach((n) => addEventListener(n, skip, { passive: true }));
  addEventListener('resize', finish, { once: true });

  document.body.append(canvas);
  done();
  const frame = (now) => {
    if (stop) return;
    start = start || now;
    const t = now - start;
    if (t >= end) return finish();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = cover;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#00905d';
    const pulse = t > fillEnd ? 1 : 0.92;
    for (const p of lit) {
      const age = t - p.at;
      if (age < 0) continue;
      ctx.globalAlpha = Math.min(1, 0.35 + p.power) * pulse;
      if (age < 260) fresh((p.c + Math.floor(age / 45) * 5) % 16, p.x, p.y);
      else warm(p.c, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    if (t > revealAt) for (const b of blocks) {
      const age = t - revealAt - b.at;
      if (age < 0) continue;
      ctx.clearRect(b.x, b.y, bw, bh);
      if (age < 110) { ctx.globalAlpha = 0.55 * (1 - age / 110); ctx.fillRect(b.x, b.y, bw, bh); ctx.globalAlpha = 1; }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
(document.fonts ? Promise.race([Promise.all(['700 80px "Funnel Display"', '500 10px "Geist Mono"', '400 17px "Funnel Sans"'].map((f) => document.fonts.load(f))), new Promise((ok) => setTimeout(ok, 1500))]) : Promise.resolve())
  .then(() => { placeName(); playIntro(); })
  .catch(() => document.documentElement.classList.remove('intro-on'));

function sha256(text) {
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  const part = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  const K = [], H = [];
  for (let n = 2; K.length < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (!prime) continue;
    if (H.length < 8) H.push(part(Math.sqrt(n)));
    K.push(part(Math.cbrt(n)));
  }
  const b = Array.from(new TextEncoder().encode(text)), bits = b.length * 8;
  b.push(128);
  while (b.length % 64 !== 56) b.push(0);
  b.push(0, 0, 0, 0, (bits >>> 24) & 255, (bits >>> 16) & 255, (bits >>> 8) & 255, bits & 255);
  for (let i = 0; i < b.length; i += 64) {
    const w = [];
    for (let t = 0; t < 64; t++) {
      if (t < 16) { const j = i + t * 4; w[t] = (b[j] << 24) | (b[j + 1] << 16) | (b[j + 2] << 8) | b[j + 3]; continue; }
      const x = w[t - 15], y = w[t - 2];
      w[t] = (w[t - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + w[t - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0;
    }
    let [a, c, d, e, f, g, h, k] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (k + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + ((f & g) ^ (~f & h)) + K[t] + w[t]) | 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
      k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
    }
    [a, c, d, e, f, g, h, k].forEach((v, n) => { H[n] = (H[n] + v) | 0; });
  }
  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

const input = document.getElementById('hash-input'), swap = document.getElementById('hash-swap');
const original = sha256(fullName);
input.value = fullName;
function showHash() {
  let changed = 0;
  document.getElementById('hash').replaceChildren(...Array.from(sha256(input.value), (char, i) => {
    const cell = document.createElement('span');
    cell.textContent = char;
    if (char !== original[i]) { cell.className = 'new'; changed++; }
    return cell;
  }));
  const same = input.value === fullName;
  swap.textContent = same ? 'Change one letter' : 'Put my name back';
  document.getElementById('hash-result').textContent = same ? 'All 64 characters match the original.' : changed + ' of 64 characters changed.';
}
input.addEventListener('input', showHash);
swap.addEventListener('click', () => {
  input.value = input.value === fullName ? fullName.slice(0, -1) + (fullName.endsWith('a') ? 'e' : 'a') : fullName;
  showHash();
});
showHash();
