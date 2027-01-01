const digits = document.querySelector(".digits"),
  canvas = document.createElement("canvas"),
  ctx = canvas.getContext("2d");
const css = getComputedStyle(document.documentElement),
  settled = css.getPropertyValue("--mint"),
  fresh = css.getPropertyValue("--on-deep");
let cells, W, H, cw, ch, start;
canvas.setAttribute("aria-hidden", "true");

function layout() {
  const style = getComputedStyle(digits),
    size = parseFloat(style.fontSize),
    dpr = Math.min(2, devicePixelRatio || 1);
  const pad = Math.ceil(size * 0.2);
  W = digits.offsetWidth + pad * 2;
  H = digits.offsetHeight + pad * 2;
  cw = size < 300 ? 5 : 8;
  ch = size < 300 ? 7 : 11;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.cssText = `left:${-pad}px;top:${-pad}px;width:${W}px;height:${H}px`;

  cells = hexCells(location.pathname, W, H, cw, ch, (m) => {
    m.font = `700 ${size}px ${style.fontFamily}`;
    m.letterSpacing = style.letterSpacing;
    const box = m.measureText("404");
    m.fillText(
      "404",
      pad,
      H / 2 + (box.fontBoundingBoxAscent - box.fontBoundingBoxDescent) / 2,
    );
  });
  for (const p of cells) p.at = (p.x / W) * 500 + Math.random() * 400;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = `600 ${ch}px "Geist Mono", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  draw(Infinity);
}

function draw(t) {
  ctx.clearRect(0, 0, W, H);
  for (const { x, y, c, at } of cells) {
    ctx.fillStyle = t > at && t < at + 180 ? fresh : settled;
    ctx.fillText(c.toString(16), x + cw / 2, y + ch / 2);
  }
}

function sweep(now) {
  start ??= now;
  const t = now - start;
  draw(t);
  if (t < 1100) return requestAnimationFrame(sweep);
  start = undefined;
  setTimeout(() => requestAnimationFrame(sweep), 3000);
}

Promise.all([
  document.fonts.load('700 80px "Funnel Display"', "404"),
  document.fonts.load('600 11px "Geist Mono"', "0123456789abcdef"),
])
  .then(() => {
    layout();
    digits.append(canvas);
    digits.classList.add("drawn");
    addEventListener("resize", layout);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(sweep);
  })
  .catch(() => {
    canvas.remove();
    digits.classList.remove("drawn");
  });
