/* Drawing tools shared by every other file: maths, shapes and the picture cache.
   Sizes are in world units. R is how many screen pixels one unit covers, so everything is painted at the screen's real resolution. */
const INK = "#101a36",
  TAU = Math.PI * 2,
  FONT = '"Baloo 2",system-ui,sans-serif';
let R = 1.5; // screen pixels per world unit
let T = 0; // game time in seconds

const rnd = k => {
  const x = Math.sin(k * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const wrap = (v, n) => ((v % n) + n) % n;
const easeOut = k => 1 - (1 - k) ** 3;
const backOut = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => {
  const A = rgb(a),
    B = rgb(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(lerp(v, B[i], k))
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
};

function paint(g, fill, stroke, lw) {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.lineWidth = lw;
    g.lineJoin = "round";
    g.strokeStyle = stroke;
    g.stroke();
  }
}
const box = (g, x, y, w, h, r, f, s, lw = 3.5) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  paint(g, f, s, lw);
};
const circ = (g, x, y, r, f, s, lw = 3.5) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  paint(g, f, s, lw);
};
const oval = (g, x, y, a, b, f, s, lw = 3.5, rot = 0) => {
  g.beginPath();
  g.ellipse(x, y, a, b, rot, 0, TAU);
  paint(g, f, s, lw);
};
const poly = (g, p, f, s, lw = 3.5) => {
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  paint(g, f, s, lw);
};
// smooth closed shape through quadratic curves: [x, y] starts it, [cx, cy, x, y] continues it
const curve = (g, p, f, s, lw = 3.5) => {
  g.beginPath();
  g.moveTo(...p[0]);
  for (const q of p.slice(1)) q.length === 4 ? g.quadraticCurveTo(...q) : g.lineTo(...q);
  g.closePath();
  paint(g, f, s, lw);
};
const grad = (g, x0, y0, x1, y1, ...stops) => {
  const v = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => v.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, c));
  return v;
};
const label = (g, t, x, y, size, f, s, lw = 7, align = "center") => {
  g.font = `800 ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = "middle";
  if (s) {
    g.lineJoin = "round";
    g.lineWidth = lw;
    g.strokeStyle = s;
    g.strokeText(t, x, y);
  }
  g.fillStyle = f;
  g.fillText(t, x, y);
};
const glow = (g, x, y, r, c, a = 1) => {
  const v = g.createRadialGradient(x, y, 0, x, y, r);
  v.addColorStop(0, c);
  v.addColorStop(0.4, c.slice(0, 7) + "66");
  v.addColorStop(1, c.slice(0, 7) + "00");
  const k = g.globalAlpha;
  g.globalAlpha = k * a;
  g.fillStyle = v;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = k;
};

/* Pictures that don't change are painted once, at full resolution, and reused. The ones not seen for a while are dropped, to save memory. */
const cache = new Map(),
  BLANK = document.createElement("canvas");
BLANK.width = BLANK.height = 1;
let budget = Infinity; // how many new pictures may be painted right now (see warmUp in render.js)
function layer(key, w, h, fn) {
  let L = cache.get(key);
  if (!L) {
    if (budget <= 0) return BLANK;
    budget--;
    const q = Math.min(R, 4000 / w, 4000 / h);
    L = document.createElement("canvas");
    L.width = Math.round(w * q);
    L.height = Math.round(h * q);
    const g = L.getContext("2d");
    g.scale(L.width / w, L.height / h);
    fn(g, w, h);
    cache.set(key, L);
  }
  L.seen = T;
  return L;
}
const tidyCache = () => {
  for (const [k, L] of cache)
    if (T - L.seen > 14 || L.seen > T) {
      L.width = 0;
      cache.delete(k);
    }
};

// draws a cached picture exactly on whole screen pixels, so it stays sharp
function stamp(g, L, x, y, w, h) {
  const m = g.getTransform(),
    a = Math.round(m.a * x + m.e),
    b = Math.round(m.d * y + m.f);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L, a, b, Math.round(m.a * (x + w) + m.e) - a, Math.round(m.d * (y + h) + m.f) - b);
  g.restore();
}

// draws one frame of a pixel-art strip with every art pixel covering a whole number of screen pixels
function sprite(g, im, cell, frame, x, y, scale, flip) {
  if (!im.naturalWidth) return;
  const k = Math.max(1, Math.round(scale * R)) / R,
    h = im.naturalHeight;
  g.save();
  g.translate(Math.round(x * R) / R, y);
  g.scale(flip ? -k : k, k);
  g.imageSmoothingEnabled = false;
  g.drawImage(im, frame * cell, 0, cell, h, -cell / 2, -h, cell, h);
  g.restore();
}
