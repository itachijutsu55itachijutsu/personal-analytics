// Each chart gets bar values and the axis maximum, and draws on a 100 x 100 canvas.
// To add a style, add one entry here. Its button appears automatically.
const x = (i, v) => (i + 0.5) * 100 / v.length;
const y = (n, max) => 100 - n / max * 100;
const curve = (v, max) => v.map((n, i) => {
  if (!i) return `M${x(0, v)},${y(n, max)}`;
  const mid = (x(i - 1, v) + x(i, v)) / 2;
  return `C${mid},${y(v[i - 1], max)} ${mid},${y(n, max)} ${x(i, v)},${y(n, max)}`;
}).join('');
const stroke = (d, color, width) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
const fill = (v, max, color) =>
  `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity=".05"/></linearGradient>` +
  `<path d="${curve(v, max)}L${x(v.length - 1, v)},100L${x(0, v)},100Z" fill="url(#g)"/>`;

const CHARTS = {
  Line: (v, max) => fill(v, max, '#1769ff') + stroke(curve(v, max), '#1769ff', 3) +
    v.map((n, i) => stroke(`M${x(i, v)},${y(n, max)}h0`, '#1769ff', 10)).join(''),
  Bars: (v, max) => v.map((n, i) =>
    `<rect x="${x(i, v) - 38 / v.length}" y="${y(n, max)}" width="${76 / v.length}" height="${n / max * 100}" fill="${i === v.length - 1 ? '#0057e7' : '#6aa8ff'}"/>`).join(''),
  Area: (v, max) => fill(v, max, '#10b366') + stroke(curve(v, max), '#10b366', 2),
  Spikes: (v, max) => v.map((n, i) => n ? stroke(`M${x(i, v)},100V${y(n, max)}`, '#8b5cf6', 6) : '').join('')
};
