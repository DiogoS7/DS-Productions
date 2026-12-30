/* The camera, the drawing of each frame and the main loop. */
const cv = $("cv"),
  c = cv.getContext("2d", { alpha: false }),
  night = document.createElement("canvas"),
  ng = night.getContext("2d");
let W = 1000,
  VH = 640,
  GY = 520,
  sc = 1,
  cam = 0,
  camY = 0,
  quality = 1; // view size in units, ground line on screen, zoom, camera
const SHOW_BOXES = new URLSearchParams(location.search).has("hitboxes");

function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  if (!w || !h) return;
  sc = Math.min(h / 600, w / 430);
  if (h / w > 1.2) sc = w / 540;
  const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 3, Math.sqrt(9e6 / (w * h))) * quality); // the screen's own resolution, up to 9 million pixels
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  W = w / sc;
  VH = h / sc;
  const was = R;
  R = cv.width / W;
  if (Math.abs(R - was) > 0.001) {
    cache.clear();
    ready = -1;
  }
  GY = Math.round((VH - (VH > 780 ? VH * 0.3 : stage.classList.contains("touch") ? 135 : 110)) * R) / R;
  night.width = Math.ceil(W / 4);
  night.height = Math.ceil(VH / 4);
  cam = clamp(cam, 0, END - W);
  draw(1);
}
const camTarget = () => clamp(H.x + H.dir * 70 - W * 0.43, 0, END - W);
function moveCamera(dt) {
  cam += (camTarget() - cam) * (1 - Math.pow(0.02, dt));
  camY += (Math.min(0, H.y + 230) * 0.6 - camY) * (1 - Math.pow(0.05, dt));
}
function place(x) {
  H.x = H.px = H.safe = x;
  H.y = H.py = 0;
  H.vx = H.vy = 0;
  H.dir = 1;
  cam = camTarget();
}
function goTo(x) {
  if (wipe) return;
  if (calm) place(x);
  else wipe = { t: 0, x };
}

/* ---------- parts of the world ---------- */
const seen = (x, w = 0, pad = 90) => x < cam + W + pad && x + w > cam - pad;
function drawGround(s) {
  const a = Math.max(s.x, cam - 10),
    b = Math.min(s.x + s.w, cam + W + 10);
  if (b <= a) return;
  for (let z = 0; z < 5; z++) {
    const l = Math.max(a, z ? Z[z] : -9999),
      r = Math.min(b, z < 4 ? Z[z + 1] : 99999);
    if (r <= l) continue;
    const L = groundTile(z);
    c.save();
    c.beginPath();
    c.rect(l, -1, r - l, 900);
    c.clip();
    for (let x = Math.floor(l / 240) * 240; x < r; x += 240) stamp(c, L, x, 0, 240, GROUND_H);
    c.fillStyle = grad(c, 0, 60, 0, GROUND_H, "#0a122800", "#0a1228");
    c.fillRect(l, 60, r - l, GROUND_H - 59);
    c.fillStyle = "#0a1228";
    c.fillRect(l, GROUND_H, r - l, 600);
    c.restore();
  }
  for (const [x, d] of [
    [s.x, 1],
    [s.x + s.w, -1],
  ])
    if (seen(x)) {
      c.fillStyle = grad(c, x, 0, x + d * 34, 0, "#0a1228a0", "#0a122800");
      c.fillRect(Math.min(x, x + d * 34), 0, 34, 700);
      c.fillStyle = INK;
      c.fillRect(x - 2, 0, 4, 700);
    } // cliff edges
  c.fillStyle = INK;
  c.fillRect(a, -1.5, b - a, 3.2);
}
function drawGaps() {
  for (let i = 0; i < GROUND.length - 1; i++) {
    const a = GROUND[i][1],
      b = GROUND[i + 1][0];
    if (!seen(a, b - a)) continue;
    const lava = zoneAt(a) === 2,
      C = lava ? ["#fff0a0", "#ffa92a", "#c8330a", "#6b1204"] : ["#e9fbff", "#4fb6ea", "#1f74bd", "#0f3a78"];
    c.fillStyle = grad(c, 0, 0, 0, 90, ...(lava ? ["#0a1a17", "#5a1c08"] : ["#17386e", "#2f86c4"]));
    c.fillRect(a, 0, b - a, 700); // the far wall of the gap
    if (lava) glow(c, (a + b) / 2, 50, (b - a) * 0.9, "#ff7a1f", 0.75 + Math.sin(T * 2) * 0.08);
    for (const [o, col, sp] of [
      [-5, C[0], 2.2],
      [0, C[1], 2.2],
      [16, C[2], -1.6],
      [44, C[3], 1.1],
    ]) {
      c.beginPath();
      c.moveTo(a, 700);
      for (let x = a; x <= b; x += 5) c.lineTo(x, 58 + o + Math.sin(x * 0.055 + T * sp + o) * 5 + Math.sin(x * 0.021 - T * 1.3) * 3);
      c.lineTo(b, 700);
      c.fillStyle = col;
      c.fill();
    }
    for (let k = 0; k < 4; k++) {
      const q = (T * 0.5 + rnd(k + a)) % 1,
        x = lerp(a + 14, b - 14, rnd(k * 3 + a + Math.floor(T * 0.5 + rnd(k + a))));
      circ(c, x, 100 - q * 44, 3 + q * 4, null, lava ? "#ffe08a" : "#ffffff", 1.8);
    }
  }
}
function shadows() {
  for (const s of solids)
    if (s.t !== "ground" && s.y < -90 && seen(s.x, s.w)) {
      const under = solids.some(o => o !== s && o.t !== "ground" && o.x < s.x + s.w && o.x + o.w > s.x && o.y > s.y),
        g = GROUND.find(([a, b]) => s.x + 4 > a && s.x + s.w - 4 < b);
      if (g && !under) oval(c, s.x + s.w / 2, 5, s.w * 0.5, 5, "#0a0f2a33");
    }
}
function drawSolid(s) {
  if (s.t === "ground" || !seen(s.x, s.w)) return;
  const y = s.y - Math.sin(s.b * Math.PI) * 13 * s.b;
  if (s.t === "tile") {
    tile(c, s.x, y, s.gives === 0);
    if (s.gives) twinkle(c, s.x + 44, y + 14, 9, Math.max(0, Math.sin(T * 2.2 + s.x)) * 0.9);
  }
  if (s.t === "crate") crate(c, s.x, y);
  if (s.t === "life") lifeBlock(c, s.x, y, s.n, s.i);
  if (s.t === "plank") plank(c, s, y + s.sag);
  if (s.t === "emblem") emblem(c, s.cx, y + 46, s.icon, s.used);
}
function studioWall() {
  if (!seen(40, 700)) return;
  const x = 60,
    y = -392,
    w = 512,
    h = 192;
  for (const k of [x + 40, x + w - 60]) {
    box(c, k, y + h, 20, -y - h, 2, grad(c, k, 0, k + 20, 0, "#ffffff", "#efe3c8", "#b9a985"), INK);
    box(c, k - 6, -12, 32, 12, 3, "#e0d2b0", INK);
  }
  box(c, x - 10, y - 10, w + 20, h + 20, 13, grad(c, 0, y, 0, y + h, "#2f67cf", "#123a8a"), INK, 4.5);
  stamp(
    c,
    layer("wall", w, h, g => {
      for (let a = 0; a < w; a += 64) for (let b = 0; b < h; b += 64) azulejo(g, a, b, 64);
      g.strokeStyle = "#0d255940";
      g.lineWidth = 1.2;
      for (let a = 0; a <= w; a += 64) {
        g.beginPath();
        g.moveTo(a, 0);
        g.lineTo(a, h);
        g.stroke();
      }
      for (let b = 0; b <= h; b += 64) {
        g.beginPath();
        g.moveTo(0, b);
        g.lineTo(w, b);
        g.stroke();
      }
    }),
    x,
    y,
    w,
    h,
  );
  box(c, x + 34, y + 36, w - 68, h - 72, 13, "#fffef9", "#1746a2", 5);
  box(c, x + 42, y + 44, w - 84, h - 88, 8, null, "#ffc83a", 2);
  label(c, STUDIO.name, x + w / 2, y + 84, 58, "#1746a2");
  label(c, STUDIO.by, x + w / 2, y + 128, 24, "#c8432f");
  if (stage.classList.contains("touch")) label(c, "Use the buttons to run and jump", 316, -160, 23, "#fff", INK, 7);
  else {
    cap(c, 176, -172, "←");
    cap(c, 228, -172, "→");
    label(c, "run", 304, -152, 24, "#fff", INK, 7);
    cap(c, 352, -172, "space", 86);
    label(c, "jump", 474, -152, 24, "#fff", INK, 7);
  }
  box(c, 640, -70, 12, 70, 2, "#9c6238", INK);
  poly(
    c,
    [
      [590, -113],
      [690, -113],
      [717, -90],
      [690, -67],
      [590, -67],
    ],
    grad(c, 0, -113, 0, -67, "#ffdb6b", "#ffb52e"),
    INK,
  );
  label(c, "Games", 648, -89, 25, INK);
}
function signs() {
  if (seen(1470, 350)) {
    for (const x of [1500, 1764]) box(c, x, -330, 26, 330, 4, grad(c, x, 0, x + 26, 0, "#7a5af8", "#3a1fa8", "#22107a"), INK);
    box(c, 1474, -374, 342, 70, 17, grad(c, 0, -374, 0, -304, "#ffe888", "#ffb91f"), INK, 4.5);
    label(c, "World 1", 1645, -337, 40, "#3a1fa8");
  }
  for (const [x, y, text, top, low, ink] of [
    [3730, -330, "World 2", "#6b3a22", "#2b130a", "#ffd9a0"],
    [5640, -250, "World 3", "#4565b0", "#1d2f5e", "#e3ebff"],
  ])
    if (seen(x - 100, 200)) {
      // signs hanging on chains
      const a = calm ? 0 : Math.sin(T * 1.1 + x) * 0.025;
      c.save();
      c.translate(x, -900);
      c.rotate(a * 0.4);
      c.translate(0, 900 + y);
      for (const k of [-68, 68]) {
        c.lineWidth = 7;
        c.strokeStyle = INK;
        c.beginPath();
        c.moveTo(k, -600);
        c.lineTo(k, -30);
        c.stroke();
        c.lineWidth = 3;
        c.setLineDash([7, 5]);
        c.strokeStyle = "#a9b4d0";
        c.stroke();
        c.setLineDash([]);
      }
      box(c, -96, -34, 192, 62, 13, grad(c, 0, -34, 0, 28, top, low), INK, 4.5);
      box(c, -89, -27, 178, 48, 9, null, ink + "80", 2);
      label(c, text, 0, -1, 36, ink, INK, 6);
      c.restore();
    }
  if (!seen(8560, 900)) return;
  const x = 8630;
  for (const a of [0, 190]) box(c, x + a, -330, 16, 330, 2, grad(c, x + a, 0, x + a + 16, 0, "#c07a48", "#6b3519"), INK);
  for (const y of [-120, -230, -330]) box(c, x - 24, y, 254, 14, 4, grad(c, 0, y, 0, y + 14, "#eaa766", "#b06c34"), INK);
  c.lineCap = "round";
  for (const [w, k] of [
    [13, INK],
    [7, "#a8622f"],
  ]) {
    c.lineWidth = w;
    c.strokeStyle = k;
    c.beginPath();
    c.moveTo(x + 18, -104);
    c.lineTo(x + 188, -14);
    c.stroke();
  }
  box(c, x - 4, -312, 214, 76, 10, "#fffef9", INK, 4.5);
  label(c, "Next game", x + 103, -289, 33, "#c8432f");
  label(c, "in the workshop", x + 103, -257, 21, INK);
  box(c, x + 34, -166, 66, 46, 5, grad(c, 0, -166, 0, -120, "#3b74dc", "#1746a2"), INK);
  box(c, x + 112, -152, 42, 32, 5, "#ffc83a", INK);
  c.save();
  c.translate(x + 67, -143);
  c.scale(0.5, 0.5);
  ICON.bolt(c);
  c.restore();
  c.save();
  c.translate(x + 178, -138);
  c.rotate(-0.5 + Math.abs(Math.sin(T * 3)) * 0.5);
  box(c, -3, -4, 6, 24, 2, "#a8622f", INK, 3);
  box(c, -12, -14, 24, 12, 3, "#8d97b5", INK, 3);
  c.restore();
  label(c, "Thanks for playing!", 9170, -350, 46, "#fff", INK, 10);
}
function drawFoes() {
  if (seen(6540, 60)) {
    oval(c, 6606, 0, 24, 6, "#0a0f2a60");
    const im = IM.caio;
    if (im.naturalWidth) {
      c.save();
      c.translate(0, 42);
      sprite(c, im, 96, Math.floor(T * 4) % 4, 6606, 0, 2, false);
      c.restore();
    }
  }
  for (const f of FOES) {
    if (f.gone || f.fade > 1 || !seen(f.x - 100, 200)) continue;
    c.globalAlpha = 1 - f.fade;
    const q = f.stun > 0 ? 0.8 + Math.sin(f.t * 30) * 0.05 : 1;
    if (f.k === "robot") {
      oval(c, f.x, 1, 34, 6, "#0a0f2a50");
      robot(c, f.x, 0, f.t, f.d, f.dead ? Math.min(1, f.dead / 0.09) : 0);
    } else {
      oval(c, f.x, 1, f.hw, 5, "#0a0f2a60");
      c.save();
      c.translate(0, f.k === "walker" ? 46 : 2);
      c.scale(1, 1);
      if (q < 1) {
        c.translate(f.x, 0);
        c.scale(1.15, q);
        c.translate(-f.x, 0);
      }
      if (f.k === "walker") sprite(c, IM.walker, 144, Math.floor(f.t * 7) % 6, f.x, 0, 1.75, f.d > 0);
      if (f.k === "thrower") sprite(c, IM.thrower, 36, [0, 0, 1, 2, 2, 1][Math.floor(f.t * 3) % 6], f.x, 0, 2, H.x < f.x);
      if (f.k === "snuffer") sprite(c, IM.snuffer, 40, f.eating ? 6 + (Math.floor(T * 5) % 3) : Math.floor(T * 8) % 6, f.x, 0, 2, f.d < 0);
      c.restore();
    }
    c.globalAlpha = 1;
  }
}
const pose = heroPose("idle", 0, 0);
let bounce = 0,
  lastDraw = 0;
function drawHero(a, dt) {
  const x = lerp(H.px, H.x, a),
    y = lerp(H.py, H.y, a) + H.sag;
  let floor = null;
  for (const s of solids) if (x + FEET > s.x && x - FEET < s.x + s.w && s.y >= H.y - 2 && (floor === null || s.y < floor)) floor = s.y;
  if (floor !== null) {
    const k = clamp(1 - (floor - H.y) / 260, 0.25, 1);
    oval(c, x, floor + 2, 25 * k, 5.5 * k, `rgba(10,15,42,${0.38 * k})`);
  }
  if (H.hurt > 0 && H.hurt < 1.05 && Math.floor(H.hurt * 14) % 2 && !calm) return;
  const mode =
      H.hurt > 1.05
        ? "hurt"
        : !H.ground
          ? H.vy < 60
            ? "up"
            : "down"
          : H.skid > 0
            ? "skid"
            : Math.abs(H.vx) > 25
              ? "run"
              : H.win > 0
                ? "win"
                : H.still > 3.5 && !calm
                  ? "groove"
                  : "idle",
    goal = heroPose(mode, (H.run / 135) * TAU, T),
    k = 1 - Math.exp(-dt * (mode === "run" ? 34 : 20));
  goal.forEach((v, i) => {
    pose[i] += (v - pose[i]) * k;
  });
  bounce += (clamp(H.vy / 900, -0.7, 1) - bounce) * Math.min(1, dt * 12);
  if (mode === "groove" && Math.random() < dt * 1.3) pops.push({ x: H.x + 26, y: H.y - 86, t: 0.2, s: "♪", c: "#fff" });
  c.save();
  c.translate(x, y);
  c.scale(H.dir * (1 + H.squash) * 0.96, (1 - H.squash) * 0.96);
  hero(c, pose, { mode, bounce, blink: T % 3.4 > 3.27, look: near && mode === "idle" ? 0.8 : 0.3 });
  c.restore();
}
function drawNight(n, a) {
  // the dark of zone 3, with holes where there is light
  const k = 0.25,
    oy = GY - camY;
  ng.setTransform(1, 0, 0, 1, 0, 0);
  ng.globalCompositeOperation = "source-over";
  ng.clearRect(0, 0, night.width, night.height);
  ng.setTransform(k, 0, 0, k, 0, 0);
  ng.fillStyle = `rgba(5,8,30,${0.6 * n})`;
  ng.fillRect(0, 0, W + 8, VH + 8);
  ng.globalCompositeOperation = "destination-out";
  const hole = (x, y, r, s) => {
    if (x < -r || x > W + r) return;
    const v = ng.createRadialGradient(x, y, r * 0.2, x, y, r);
    v.addColorStop(0, `rgba(0,0,0,${s})`);
    v.addColorStop(0.6, `rgba(0,0,0,${s * 0.55})`);
    v.addColorStop(1, "rgba(0,0,0,0)");
    ng.fillStyle = v;
    ng.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const pow = l => l.on * (1 - l.eat * 0.3);
  for (const l of LAMPS) if (l.on) hole(l.x - cam, oy - 90, 440 * pow(l), 1);
  hole(lerp(H.px, H.x, a) - cam, oy + H.y - 50, 210, 0.9);
  for (const b of BOARDS) if (b.z === 3) hole(b.x + b.w / 2 - cam, oy + b.y + 80, 480, 1);
  hole(EMBLEMS[2].cx - cam, oy - 230, 180, 1);
  for (const q of COINS) if (!q.got) hole(q.x - cam, oy + q.y, 66, 0.95);
  c.drawImage(night, 0, 0, night.width * 4, night.height * 4);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const l of LAMPS)
    if (l.on && seen(l.x, 0, 300)) {
      const s = pow(l),
        f = calm ? 0 : Math.sin(T * 8 + l.x) * 0.03;
      glow(c, l.x - cam, oy - 104, 260 * s, "#ff9a3c", 0.4 + f);
      c.save();
      c.translate(l.x - cam, oy + 4);
      c.scale(1, 0.16);
      glow(c, 0, 0, 300 * s, "#ffb45c", 0.55 + f);
      c.restore();
    }
  if (!calm)
    for (let i = 0; i < 16; i++) {
      const x = wrap(rnd(i) * 1300 - cam * 0.9 + Math.sin(T * 0.7 + i * 2) * 40, W + 60) - 30,
        y = oy - 40 - rnd(i + 5) * 170 + Math.sin(T * 1.1 + i) * 16;
      glow(c, x, y, 11, "#ffe08a", Math.max(0, Math.sin(T * 1.7 + i * 1.3)) * 0.8 * n);
    }
  c.restore();
}
function drawParts() {
  for (const p of parts) {
    const k = p.t / p.life;
    c.globalAlpha = (1 - k) * (p.puff ? 0.75 : 1);
    const s = p.puff ? p.size * (0.6 + k) : p.size * (1 - k * 0.5);
    if (p.round) circ(c, p.x, p.y, s / 2, p.c);
    else {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r + p.t * 7);
      c.scale(1, Math.cos(p.t * 9 + p.r));
      c.fillStyle = p.c;
      c.fillRect(-s / 2, -s / 2, s, s);
      c.restore();
    }
  }
  for (const p of pops) {
    const k = p.t / 1.2;
    c.globalAlpha = 1 - k ** 3;
    const y = p.y - 74 * easeOut(k),
      s = backOut(Math.min(1, k * 5));
    if (p.coin) coin(c, p.x, y, 1.2 * s, Math.cos(p.t * 16));
    else label(c, p.s, p.x, y, 34 * s, p.c || "#ffdf57", INK, 8);
  }
  c.globalAlpha = 1;
}
function drawBoxes() {
  // ?hitboxes
  const b = ([x0, y0, x1, y1], col) => {
    c.lineWidth = 2;
    c.strokeStyle = col;
    c.strokeRect(x0, y0, x1 - x0, y1 - y0);
  };
  for (const s of solids) b([s.x, s.y, s.x + s.w, s.y + Math.min(s.h, 200)], s.one ? "#6cf" : "#fff");
  b([H.x - BODY, H.y - TALL, H.x + BODY, H.y], "#3f6");
  b([H.x - FEET, H.y - 6, H.x + FEET, H.y], "#ff0");
  b(hurtBox(), "#f33");
  for (const f of FOES) if (!f.gone) b(foeBox(f), f.k === "snuffer" ? "#6cf" : "#f33");
  for (const q of COINS) if (!q.got) circ(c, q.x, q.y, 17, null, "#ff0", 2);
}

/* ---------- one frame. a = how far between the last two steps, so movement is smooth on any screen ---------- */
function draw(a, dt = 1 / 60) {
  c.setTransform(R, 0, 0, R, 0, 0);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "low";
  backdrop();
  const jolt = calm ? 0 : shake * 26,
    sx = Math.round((cam + Math.sin(T * 90) * jolt) * R) / R,
    sy = Math.round((camY + Math.cos(T * 77) * jolt) * R) / R;
  c.save();
  c.translate(-sx, GY - sy);
  drawGaps();
  for (const [k, x] of PROPS)
    if (seen(x - 60, 170)) {
      if (k !== "boat" && k !== "grass") oval(c, x + (k === "bench" ? 50 : 0), 1, k === "tree" ? 40 : 20, 4, "#0a0f2a33");
      PROP[k](c, x, Math.round(x / 7));
    }
  studioWall();
  signs();
  FRIENDS.forEach(([n, x, h, left], i) => {
    if (!seen(x - 60, 120)) return;
    const d = Math.abs(H.x - x) < 420 && !calm,
      j = d ? Math.abs(Math.sin(T * 5 + i)) : 0;
    cutout(c, IM[n], x, h, left, -j * 13, d ? Math.sin(T * 5 + i) * 0.04 : 0);
  });
  for (const b of BOARDS)
    if (seen(b.x, b.w, 120)) {
      const k = calm ? 1 : b.in;
      c.save();
      c.globalAlpha = clamp(k * 4);
      c.translate(0, (1 - backOut(k)) * -90);
      board(c, b, b.two ? "Where it is going" : gameOf(b.z).name, b.two ? "Concept pictures" : STATUS[gameOf(b.z).status], b.close);
      c.restore();
    }
  for (const l of LAMPS) if (seen(l.x)) lamp(c, l.x, l.on && 1 - l.eat * 0.3, T);
  for (const s of solids) if (s.t === "ground") drawGround(s);
  shadows();
  solids.forEach(drawSolid);
  for (const q of COINS)
    if (!q.got && seen(q.x)) {
      coin(c, q.x, q.y + (calm ? 0 : Math.sin(T * 2.4 + q.x) * 2.5), 1.05, calm ? 1 : Math.cos(T * 3.2 + q.x * 0.01));
      twinkle(c, q.x + 9, q.y - 10, 7, Math.max(0, Math.sin(T * 2 + q.x * 0.3) - 0.6) * 2.4);
    }
  drawFoes();
  drawHero(a, dt);
  c.restore();
  const n = clamp((cam + W / 2 - Z[3] + 150) / 300) * clamp((Z[4] + 150 - cam - W / 2) / 300);
  if (n > 0) drawNight(n, a);
  c.save();
  c.translate(-sx, GY - sy);
  drawParts();
  if (SHOW_BOXES) drawBoxes();
  c.restore();
  for (const f of flying) {
    f.t += dt / 0.55;
    const k = f.t * f.t * (3 - 2 * f.t),
      hx = 34 / sc,
      hy = 36 / sc;
    coin(c, lerp(f.x, hx, k), lerp(f.y, hy, k) - Math.sin(k * Math.PI) * 60, lerp(1.05, 0.9 / sc, k), Math.cos(f.t * 14));
    if (f.t >= 1) {
      $("n").textContent = `${f.n}/${TOTAL}`;
      const b = $("score");
      b.classList.remove("got");
      void b.offsetWidth;
      b.classList.add("got");
    }
  }
  flying = flying.filter(f => f.t < 1);
  if (wipe) {
    const k = wipe.t < 1 ? 1 - wipe.t : wipe.t - 1,
      x = clamp(H.x - cam, 0, W),
      y = GY - 60,
      r = Math.hypot(W, VH) * easeOut(k);
    c.fillStyle = "#0d2559";
    c.beginPath();
    c.rect(0, 0, W, VH);
    c.arc(x, y, Math.max(0, r), 0, TAU, true);
    c.fill();
    c.lineWidth = 9;
    c.strokeStyle = "#ffc83a";
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
    c.stroke();
  }
}

// paints the next zone's pictures one per frame while he is still on his way there, so crossing over never stutters
let ready = -1;
function warmUp() {
  const m = cam + W / 2,
    z = zoneAt(m),
    near = [z + 1, z - 1].find(i => SCENE[i] && Math.abs(m - Z[Math.max(i, z)]) < 1100);
  if (near === undefined) {
    ready = -1;
    return;
  }
  if (near === ready) return;
  budget = 1;
  c.save();
  c.beginPath();
  c.rect(0, 0, 0, 0);
  c.clip();
  SCENE[near]();
  groundTile(near);
  c.restore();
  if (budget === 1) ready = near;
  budget = Infinity;
}

/* ---------- the bar at the top ---------- */
const map = $("map");
map.innerHTML = ZONES.map((n, i) => `<button data-z="${i}" aria-label="Go to ${n}">${n}</button>`).join("");
map.onclick = e => {
  const b = e.target.closest("button");
  if (b) {
    goTo(STOPS[+b.dataset.z]);
    b.blur();
    Sound.wake();
  }
};
const snd = $("snd");
snd.setAttribute("aria-pressed", Sound.on);
snd.onclick = () => {
  snd.setAttribute("aria-pressed", Sound.toggle());
  snd.blur();
};
$("open").onclick = openNear;
$("n").textContent = `0/${TOTAL}`;
{
  const g = $("coin").getContext("2d");
  g.scale(3, 3);
  coin(g, 18.7, 18.7, 1);
}
cv.addEventListener("click", e => {
  Sound.wake();
  const r = cv.getBoundingClientRect(),
    x = (e.clientX - r.left) / sc + cam,
    y = (e.clientY - r.top) / sc - GY + camY,
    b = BOARDS.find(b => x > b.x && x < b.x + b.w && y > b.y - 60 && y < b.y + b.h + 40);
  if (b) openCard(gameOf(b.z).id);
});

/* ---------- main loop ---------- */
let last = 0,
  acc = 0,
  zone = -1,
  slow = 0,
  frames = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const raw = (t - last) / 1000,
    dt = Math.min(0.05, raw);
  last = t;
  if (!playing()) {
    acc = 0;
    return;
  }
  gamepad();
  acc += dt;
  while (acc > STEP) {
    step(STEP);
    acc -= STEP;
  }
  warmUp();
  draw(acc / STEP, dt);
  const z = zoneAt(H.x);
  if (z !== zone) {
    zone = z;
    map.querySelectorAll("button").forEach((b, i) => (i === z ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    tidyCache();
  }
  if (raw < 0.2) {
    frames++;
    if (raw > 0.024) slow++;
  }
  if (frames === 150) {
    if (slow > 90 && quality > 0.55) {
      quality *= 0.82;
      resize();
    }
    frames = slow = 0;
  } // a slow device gets a slightly softer picture instead of a jerky one
}
new IntersectionObserver(
  e => {
    live = e[0].isIntersecting;
    letGo();
  },
  { threshold: 0.3 },
).observe(stage);
new ResizeObserver(resize).observe(stage);
resize();
document.fonts?.load('800 30px "Baloo 2"').then(() => cache.clear());
card.addEventListener("close", () => cv.focus({ preventScroll: true }));
requestAnimationFrame(frame);
