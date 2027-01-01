function hexCells(text, W, H, cw, ch, paint) {
  const bytes = Array.from(new TextEncoder().encode(text), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  const mask = document.createElement("canvas"),
    m = mask.getContext("2d", { willReadFrequently: true });
  mask.width = W;
  mask.height = H;
  paint(m);
  const px = m.getImageData(0, 0, W, H).data,
    cells = [];
  for (let y = 0; y < Math.ceil(H / ch); y++)
    for (let x = 0; x < Math.ceil(W / cw); x++) {
      let sum = 0,
        n = 0;
      for (let j = 1; j < ch; j += 2)
        for (let i = 1; i < cw; i += 2) {
          const a = (y * ch + j) * W + x * cw + i;
          if (x * cw + i < W && y * ch + j < H) {
            sum += px[a * 4 + 3];
            n++;
          }
        }
      if (n && sum / n > 90)
        cells.push({
          x: x * cw,
          y: y * ch,
          c: parseInt(bytes[(x + y * 7) % bytes.length], 16),
          power: sum / n / 255,
        });
    }
  return cells;
}
