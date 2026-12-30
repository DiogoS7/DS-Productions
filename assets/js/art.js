/* The things in the world: ground, blocks, coins, boards, creatures and props. The ground's top is y = 0 and up is negative. */

/* ---------- blocks ---------- */
function azulejo(g, x, y, s, bevel) {
  g.save();
  g.translate(x, y);
  g.scale(s / 64, s / 64);
  g.beginPath();
  g.roundRect(0, 0, 64, 64, bevel ? 9 : 2);
  g.clip();
  g.fillStyle = grad(g, 0, 0, 64, 64, "#ffffff", "#f3f1e6");
  g.fillRect(0, 0, 64, 64);
  for (const [a, b] of [
    [0, 0],
    [64, 0],
    [0, 64],
    [64, 64],
  ]) {
    circ(g, a, b, 18, "#1746a2");
    circ(g, a, b, 11, "#4f86dc");
    circ(g, a, b, 5, "#ffc83a");
  }
  curve(
    g,
    [
      [32, 5],
      [36, 28, 59, 32],
      [36, 36, 32, 59],
      [28, 36, 5, 32],
      [28, 28, 32, 5],
    ],
    "#1746a2",
  );
  curve(
    g,
    [
      [32, 14],
      [34, 30, 50, 32],
      [34, 34, 32, 50],
      [30, 34, 14, 32],
      [30, 30, 32, 14],
    ],
    "#4f86dc",
  );
  circ(g, 32, 32, 6, "#ffc83a");
  circ(g, 30.5, 30.5, 2, "#fff3c4");
  if (bevel) {
    g.fillStyle = "#0d255933";
    g.fillRect(0, 55, 64, 9);
    g.fillRect(57, 0, 7, 55);
    g.fillStyle = "#ffffffb0";
    g.fillRect(0, 0, 64, 5);
    g.fillRect(0, 0, 5, 64);
  }
  g.restore();
}
const tile = (g, x, y, off) => {
  stamp(
    g,
    layer("az", 58, 58, q => {
      azulejo(q, 2, 2, 54, 1);
      box(q, 2, 2, 54, 54, 8, null, INK);
    }),
    x,
    y,
    58,
    58,
  );
  if (off) box(g, x + 4, y + 4, 50, 50, 6, "#0d255970");
};
const crate = (g, x, y) =>
  stamp(
    g,
    layer("crate", 64, 64, q => {
      box(q, 2, 2, 60, 60, 8, grad(q, 0, 0, 0, 64, "#f7a24a", "#d9741f"), INK);
      q.fillStyle = grad(q, 0, 12, 0, 52, "#a9541a", "#c96f24");
      q.fillRect(12, 12, 40, 40);
      q.save();
      q.beginPath();
      q.rect(12, 12, 40, 40);
      q.clip();
      q.lineCap = "square";
      q.lineWidth = 13;
      q.strokeStyle = "#7d3a10";
      q.beginPath();
      q.moveTo(12, 53);
      q.lineTo(52, 13);
      q.stroke();
      q.lineWidth = 9;
      q.strokeStyle = "#f3a652";
      q.stroke();
      q.lineWidth = 2;
      q.strokeStyle = "#ffd199";
      q.beginPath();
      q.moveTo(8, 53);
      q.lineTo(48, 13);
      q.stroke();
      q.restore();
      q.lineWidth = 2.5;
      q.strokeStyle = "#7d3a10";
      q.strokeRect(12, 12, 40, 40);
      q.fillStyle = "#ffd9a6";
      q.fillRect(7, 5, 50, 2.5);
      for (const a of [8, 56]) for (const b of [9, 56]) circ(q, a, b, 2, "#7d3a10");
    }),
    x,
    y,
    64,
    64,
  );
function lifeBlock(g, x, y, n, i) {
  const C = ["#b44cff", "#2f9bff", "#ff5a3c"][i];
  box(g, x + 2, y + 2, 54, 54, 12, grad(g, 0, y, 0, y + 58, mix(C, "#000000", 0.55), "#0d0605"), INK);
  box(g, x + 6, y + 6, 46, 46, 9, null, C, 3);
  g.fillStyle = "#ffffff26";
  g.beginPath();
  g.roundRect(x + 9, y + 9, 40, 14, 6);
  g.fill();
  label(g, n, x + 29, y + 32, 29, "#fff", mix(C, "#000000", 0.6), 5);
}
const PLANK = { 1: ["#ffe08a", "#f5a62b", "#a9541a"], 2: ["#4fc3ab", "#1d7565", "#0a332d"], 3: ["#a9c1ef", "#5472b3", "#263a6b"] };
function plank(g, s, y) {
  const [a, b, d] = PLANK[s.z];
  box(g, s.x + 1, y, s.w - 2, 22, 8, grad(g, 0, y, 0, y + 22, b, d), INK);
  box(g, s.x + 6, y + 3.5, s.w - 12, 5, 2.5, a);
  for (const k of [s.x + 13, s.x + s.w - 13]) circ(g, k, y + 14.5, 2.4, a);
}

/* ---------- ground ---------- */
const GROUND_H = 300;
const groundTile = z =>
  layer("ground" + z, 240, GROUND_H, (g, W, H) => {
    if (z === 0) {
      // Portuguese pavement: black and white stones in waves
      g.fillStyle = "#b9ab8b";
      g.fillRect(0, 0, W, H);
      for (let y = 0, i = 0; y < H; y += 15)
        for (let x = 0; x < W; x += 15, i++) {
          const wx = x + 7.5,
            wy = y + 7.5,
            dark = Math.abs(wrap(wy - 74 - Math.sin((wx / W) * TAU * 2) * 17, 90) - 45) < 14,
            j = rnd(i),
            c = dark ? mix("#262c44", "#474f6d", j) : mix("#e6dcc4", "#fffaf0", j);
          box(g, x + 0.9 + j * 0.6, y + 0.9 + rnd(i + 9) * 0.6, 12.6, 12.6, 3, c);
          g.fillStyle = dark ? "#ffffff1c" : "#ffffff90";
          g.fillRect(x + 3, y + 2.2, 8, 1.6);
        }
      g.fillStyle = grad(g, 0, 0, 0, 20, "#fffdf5", "#e9dfc8");
      g.fillRect(0, 0, W, 20);
      g.fillStyle = "#c9bb9b";
      for (let x = 0; x < W; x += 80) g.fillRect(x, 2, 2, 17);
      g.fillStyle = "#1018382e";
      g.fillRect(0, 20, W, 6);
    }
    if (z === 1) {
      // arena: warm bricks with a golden edge
      g.fillStyle = "#97380f";
      g.fillRect(0, 0, W, H);
      for (let r = 0; r < 6; r++)
        for (let q = -1; q < 4; q++) {
          const x = q * 80 + (r % 2) * 40,
            y = 34 + r * 46,
            j = rnd(r * 7 + ((q + 4) % 3));
          box(g, x + 2, y + 2, 76, 42, 7, grad(g, 0, y, 0, y + 44, mix("#ff9d50", "#ffab63", j), mix("#d9601f", "#e87029", j)));
          box(g, x + 7, y + 5.5, 66, 4, 2, "#ffc794");
          g.fillStyle = "#7a2b0a2b";
          g.fillRect(x + 18 + j * 24, y + 24, 15, 3);
        }
      g.fillStyle = grad(g, 0, 0, 0, 30, "#ffe28c", "#f3ad2c");
      g.fillRect(0, 0, W, 30);
      g.fillStyle = "#fff4c9";
      g.fillRect(0, 0, W, 5);
      for (let x = 0; x < W; x += 60)
        poly(
          g,
          [
            [x + 12, 10],
            [x + 32, 10],
            [x + 46, 25],
            [x + 26, 25],
          ],
          "#d98412",
        );
      g.fillStyle = "#5a1d0566";
      g.fillRect(0, 30, W, 7);
    }
    if (z === 2) {
      // dragon scales
      g.fillStyle = "#051a18";
      g.fillRect(0, 0, W, H);
      for (let r = 12; r >= 0; r--)
        for (let q = -1; q < 7; q++) {
          const x = q * 40 + (r % 2) * 20 + 20,
            y = r * 25 + 8,
            j = rnd(r * 9 + ((q + 6) % 6));
          g.beginPath();
          g.ellipse(x, y, 21, 27, 0, 0, Math.PI);
          g.lineTo(x - 21, y - 22);
          g.lineTo(x + 21, y - 22);
          g.closePath();
          g.fillStyle = grad(g, x - 14, y - 20, x + 10, y + 26, "#0a2f2c", mix("#1c7567", "#33a892", j));
          g.fill();
          g.strokeStyle = "#031110";
          g.lineWidth = 2;
          g.stroke();
          g.beginPath();
          g.ellipse(x, y - 1, 16, 22, 0, 0.5, 1.7);
          g.strokeStyle = "#8ff0d650";
          g.lineWidth = 2;
          g.stroke();
        }
      g.fillStyle = grad(g, 0, 0, 0, 10, "#7fe0c8", "#2f9582");
      g.fillRect(0, 0, W, 9);
      g.fillStyle = "#ff9d2e";
      g.fillRect(0, 9, W, 2.5);
      g.fillStyle = "#ff9d2e30";
      g.fillRect(0, 11.5, W, 8);
    }
    if (z === 3) {
      // blue night stones, in square art pixels
      const p = 4,
        px = (x, y, w, h, c) => {
          g.fillStyle = c;
          g.fillRect(x, y, w, h);
        };
      px(0, 0, W, H, "#141f42");
      for (let r = 0; r < 7; r++)
        for (let q = -1; q < 4; q++) {
          const x = q * 60 + (r % 2) * 32,
            y = r * 44 + 16,
            j = rnd(r * 5 + ((q + 4) % 4) + 2);
          for (const X of [x, x + W]) {
            px(X + p / 2, y + p / 2, 56, 40, mix("#34497e", "#425d99", j));
            px(X + p / 2, y + p / 2, 56, p, "#6a87c4");
            px(X + p / 2, y + 38, 56, p, "#283a69");
            px(X + 12 + Math.floor(j * 6) * p, y + 18, 16, p, "#2b3e70");
            if (j > 0.6) px(X + 28, y + 22, p, 8, "#2b3e70");
          }
        }
      px(0, 0, W, 12, "#8aa6dc");
      px(0, 0, W, 4, "#c0d3f7");
      for (let x = 0; x < W; x += 24) px(x + 12, 8, 8, 4, "#5f7cb9");
      px(0, 12, W, 4, "#1a284f");
    }
    if (z === 4) {
      // sunrise meadow
      g.fillStyle = grad(g, 0, 0, 0, H, "#b8602f", "#7a3a1c");
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 34; i++) {
        const x = rnd(i) * 205 + 16,
          y = 58 + rnd(i + 40) * 225,
          a = 7 + rnd(i + 7) * 10,
          b = a * 0.62;
        oval(g, x + 1, y + 2, a, b, "#5f2b1255");
        oval(g, x, y, a, b, i % 3 ? "#cf7c46" : "#94502c");
        oval(g, x - a * 0.2, y - b * 0.35, a * 0.55, b * 0.3, "#ffffff30");
      }
      const lip = d => {
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(W, 0);
        g.lineTo(W, 24 + d);
        for (let i = 15; i >= 0; i--) g.quadraticCurveTo(i * 16 + 8, 40 + d + (i % 2) * 7, i * 16, 24 + d);
      };
      lip(5);
      g.fillStyle = "#6b321577";
      g.fill();
      lip(0);
      g.fillStyle = grad(g, 0, 0, 0, 44, "#ffe27a", "#efa531");
      g.fill();
      g.fillStyle = "#fff3b8";
      g.fillRect(0, 0, W, 5);
    }
  });

/* ---------- coins and emblems ---------- */
const coinFace = () =>
  layer("coin", 40, 40, g => {
    circ(g, 20, 20, 16.5, grad(g, 6, 4, 34, 36, "#ffe681", "#ffb81a", "#c9780a"), INK, 3.2);
    circ(g, 20, 20, 11.8, grad(g, 10, 8, 30, 32, "#f0a31a", "#ffe07a"), "#b8690a", 1.6);
    curve(
      g,
      [
        [20, 10.5],
        [21.5, 18.5, 29.5, 20],
        [21.5, 21.5, 20, 29.5],
        [18.5, 21.5, 10.5, 20],
        [18.5, 18.5, 20, 10.5],
      ],
      "#a85c06",
    );
    curve(
      g,
      [
        [20.6, 12.5],
        [21.8, 19, 28.5, 20.5],
        [21.6, 21.2, 20.6, 28],
      ],
      "#ffefab66",
    );
    g.beginPath();
    g.arc(20, 20, 14, 3.5, 4.7);
    g.lineWidth = 2.2;
    g.lineCap = "round";
    g.strokeStyle = "#fffbe2";
    g.stroke();
  });
function coin(g, x, y, s, turn = 1) {
  // turn goes from -1 to 1 as it spins
  const k = Math.max(0.1, Math.abs(turn));
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (k < 0.94) {
    g.save();
    g.translate(turn > 0 ? 2.6 : -2.6, 0);
    g.scale(k, 1);
    circ(g, 0, 0, 16.5, "#a85c06", INK, 3.2);
    g.restore();
  }
  g.scale(k, 1);
  g.drawImage(coinFace(), -20, -20, 40, 40);
  g.restore();
}
const twinkle = (g, x, y, s, a) => {
  if (a <= 0) return;
  g.globalAlpha = a;
  curve(
    g,
    [
      [x, y - s],
      [x + s * 0.12, y - s * 0.12, x + s, y],
      [x + s * 0.12, y + s * 0.12, x, y + s],
      [x - s * 0.12, y + s * 0.12, x - s, y],
      [x - s * 0.12, y - s * 0.12, x, y - s],
    ],
    "#fff",
  );
  g.globalAlpha = 1;
};

const ICON = {
  bolt: g => {
    poly(
      g,
      [
        [4, -30],
        [-18, 4],
        [-3, 4],
        [-7, 30],
        [18, -8],
        [3, -8],
      ],
      grad(g, 0, -30, 0, 30, "#ffffff", "#ffe98f"),
      INK,
      4,
    );
  },
  eye: g => {
    curve(
      g,
      [
        [-30, 0],
        [0, -30, 30, 0],
        [0, 30, -30, 0],
      ],
      grad(g, 0, -16, 0, 16, "#ffd34d", "#ff7a18"),
      INK,
      4,
    );
    oval(g, 0, 0, 4.5, 14, "#160803");
    circ(g, -9, -5, 3.5, "#fff");
  },
  lamp: g => {
    poly(
      g,
      [
        [-16, -18],
        [16, -18],
        [22, -8],
        [-22, -8],
      ],
      "#8a4a2c",
      INK,
    );
    box(g, -14, -8, 28, 28, 3, "#ffc45c", INK);
    g.fillStyle = "#fff6d8";
    g.fillRect(-6, -2, 12, 18);
    box(g, -18, 20, 36, 7, 3, "#8a4a2c", INK);
  },
  mail: g => {
    box(g, -26, -17, 52, 36, 6, grad(g, 0, -17, 0, 19, "#ffffff", "#dfe6f5"), INK);
    g.beginPath();
    g.moveTo(-23, -13);
    g.lineTo(0, 7);
    g.lineTo(23, -13);
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.strokeStyle = "#1746a2";
    g.stroke();
  },
};
const EMBLEM = { bolt: ["#ffb01f", "#f2570f"], eye: ["#6b2a14", "#260d06"], lamp: ["#4565b0", "#17264f"], mail: ["#ff9f6b", "#d9452f"] };
function emblem(g, x, y, icon, used) {
  if (!used) glow(g, x, y, 118 + Math.sin(T * 3) * 6, "#ffe08a", 0.75);
  stamp(
    g,
    layer("em" + icon, 96, 96, q => {
      const [a, b] = EMBLEM[icon];
      box(q, 2, 2, 92, 92, 17, grad(q, 0, 0, 40, 96, "#fff0ad", "#ffcb3d", "#d48a14"), INK, 4);
      box(q, 12, 12, 72, 72, 11, grad(q, 0, 12, 0, 84, a, b), "#8a5608", 3);
      q.fillStyle = "#ffffff30";
      q.beginPath();
      q.roundRect(16, 16, 64, 22, 8);
      q.fill();
      q.save();
      q.translate(48, 49);
      ICON[icon](q);
      q.restore();
      for (const i of [8, 88])
        for (const j of [8, 88]) {
          circ(q, i, j, 2.8, "#8a5608");
          circ(q, i - 0.6, j - 0.6, 1, "#fff0ad");
        }
    }),
    x - 48,
    y - 48,
    96,
    96,
  );
  const k = (T * 0.45) % 1;
  if (!used && k < 0.35) {
    g.save();
    g.beginPath();
    g.roundRect(x - 42, y - 42, 84, 84, 13);
    g.clip();
    const s = x - 80 + (k / 0.35) * 170;
    poly(
      g,
      [
        [s, y - 48],
        [s + 16, y - 48],
        [s - 18, y + 48],
        [s - 34, y + 48],
      ],
      "#ffffff70",
    );
    g.restore();
  } // a shine passes over it
}

/* ---------- creatures ---------- */
function robot(g, x, y, t, dir, squash) {
  // a Cogling, Gearjaw's wind-up helper in Titan Clash: a cog for a head and a key on its back; squash = 0..1 after a stomp
  const step = Math.sin(t * 14),
    bob = -Math.abs(Math.cos(t * 14)) * 2;
  g.save();
  g.translate(x, y);
  g.scale(dir * (1 + squash * 0.35), 1 - squash * 0.72);
  g.lineCap = "round";
  for (const s of [-1, 1]) {
    const lift = Math.max(0, s * step) * 5;
    box(g, s * 9 - 8 + s * step * 4, -8 - lift, 18, 8, 3, "#a9581c", INK, 3);
  }
  g.save(); // the key turns while it walks
  g.translate(-19, -17 + bob);
  g.beginPath();
  g.moveTo(8, 0);
  g.lineTo(-4, 0);
  paint(g, null, INK, 8);
  paint(g, null, "#c3cde0", 3);
  g.translate(-7, 0);
  g.scale(1, Math.cos(t * 7));
  for (const s of [-1, 1]) circ(g, 0, s * 7, 5.5, "#ffd23f", INK, 3);
  g.restore();
  g.beginPath();
  g.moveTo(-11, -22 + bob);
  g.lineTo(11, -22 + bob);
  g.lineTo(15, -7 + bob);
  g.lineTo(-15, -7 + bob);
  g.closePath();
  paint(g, grad(g, 0, -22, 0, -6, "#c4643a", "#7a3318"), INK, 3.5);
  for (const s of [-1, 1]) {
    // arms swing against the legs
    const hx = s * 23 - step * 3,
      hy = -11 + s * step * 3;
    for (const [w, c] of [
      [8, INK],
      [3.5, "#8f8aa3"],
    ]) {
      g.beginPath();
      g.moveTo(s * 12, -18 + bob);
      g.lineTo(hx, hy);
      paint(g, null, c, w);
    }
    circ(g, hx, hy, 6, grad(g, 0, hy - 6, 0, hy + 6, "#ffc368", "#d47a1f"), INK, 3);
  }
  g.save();
  g.translate(1, -35 + bob);
  g.save();
  g.rotate(t * 1.6);
  g.beginPath();
  for (let i = 0; i < 8; i++)
    for (const [a, r] of [
      [-0.27, 16.5],
      [-0.17, 21.5],
      [0.17, 21.5],
      [0.27, 16.5],
    ])
      g.lineTo(Math.cos((i / 8) * TAU + a) * r, Math.sin((i / 8) * TAU + a) * r);
  g.closePath();
  paint(g, "#e2902f", INK, 4);
  g.restore();
  circ(g, 0, 0, 14, grad(g, 0, -14, 0, 14, "#ffc368", "#d9822a"), "#a9581c", 2.5);
  for (const k of [-3, 8]) {
    oval(g, k, -2, 4.4, 5.6, "#fff", INK, 2.5);
    circ(g, k + 1.4, -1.2, 2.1, INK);
  }
  g.beginPath();
  g.moveTo(-3, 8);
  g.lineTo(8, 8);
  paint(g, null, INK, 3);
  g.restore();
  g.restore();
}

/* ---------- boards ---------- */
const FRAME = {
  1: ["#6a45f5", "#3a1fc2", "#ffd23f", "#4326b8"],
  2: ["#4a2010", "#220d06", "#ff9d2e", "#5a2411"],
  3: ["#2f4782", "#182649", "#ffc06a", "#6b3a24"],
};
function board(g, b, title, status, close) {
  const { x, y, w, h, z } = b,
    F = FRAME[z];
  for (const k of [x + 44, x + w - 44]) {
    box(g, k - 10, y + h - 4, 20, -y - h + 6, 3, grad(g, k - 10, 0, k + 10, 0, mix(F[3], "#ffffff", 0.25), F[3], mix(F[3], "#000000", 0.35)), INK);
    box(g, k - 17, -10, 34, 11, 4, F[3], INK);
  }
  if (close > 0) glow(g, x + w / 2, y + h / 2, w * 0.85, F[2], close * 0.45);
  box(g, x - 15, y - 15, w + 30, h + 30, 19, grad(g, 0, y - 15, 0, y + h + 15, F[0], F[1]), INK, 4.5);
  box(g, x - 7, y - 7, w + 14, h + 14, 11, null, F[2], 4);
  for (const i of [x - 9, x + w + 9]) for (const j of [y - 9, y + h + 9]) circ(g, i, j, 2.6, F[2]);
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, 7);
  g.clip();
  g.fillStyle = "#0b0e18";
  g.fillRect(x, y, w, h);
  g.imageSmoothingQuality = "high";
  const n = b.pics.length,
    k = calm ? 0 : T / 3.6,
    now = Math.floor(k) % n,
    f = easeOut(clamp(((k % 1) - 0.86) / 0.14)); // the next picture slides in
  for (const [im, dx] of [
    [b.pics[now], -f * w],
    [b.pics[(now + 1) % n], (1 - f) * w],
  ])
    if (dx < w && im.naturalWidth) {
      const q = Math.max(w / im.naturalWidth, h / im.naturalHeight),
        a = im.naturalWidth * q,
        d = im.naturalHeight * q;
      g.save();
      g.beginPath();
      g.rect(x + dx, y, w, h);
      g.clip();
      g.drawImage(im, x + dx + (w - a) / 2, y + (h - d) / 2, a, d);
      g.restore();
    }
  poly(
    g,
    [
      [x + w * 0.62, y],
      [x + w * 0.8, y],
      [x + w * 0.52, y + h],
      [x + w * 0.34, y + h],
    ],
    "#ffffff0e",
  );
  g.lineWidth = 5;
  g.strokeStyle = "#0000004d";
  g.strokeRect(x, y, w, h);
  g.restore();
  g.font = `800 21px ${FONT}`;
  const tw = g.measureText(status).width + 36;
  box(g, x + w / 2 - tw / 2, y + h - 2, tw, 36, 11, grad(g, 0, y + h, 0, y + h + 34, mix(F[2], "#ffffff", 0.35), F[2]), INK);
  label(g, status, x + w / 2, y + h + 17, 21, "#1d1206");
  label(g, title, x + w / 2, y - 39, 41, "#fff", INK, 9);
}

/* ---------- props ---------- */
function flame(g, x, y, s, seed) {
  const f = i => Math.sin(T * (9 + i * 3) + seed * 7 + i) * 0.16;
  for (const [k, col] of [
    [1, "#ff6a1a"],
    [0.68, "#ffb52e"],
    [0.38, "#fff3b8"],
  ]) {
    const h = 34 * s * k * (1 + f(k)),
      w = 11 * s * k;
    curve(
      g,
      [
        [x, y],
        [x - w * 1.4, y - h * 0.25, x - w * 0.4 + f(2) * 14 * s, y - h * 0.65],
        [x + f(1) * 12 * s, y - h * 0.8, x + f(1) * 26 * s, y - h],
        [x + w * 1.5, y - h * 0.4, x, y],
      ],
      col,
    );
  }
}
const cap = (g, x, y, t, w = 46) => {
  box(g, x, y, w, 46, 11, "#b9c5e0", INK);
  box(g, x, y - 5, w, 43, 11, grad(g, 0, y - 5, 0, y + 38, "#ffffff", "#ebeff8"), INK);
  label(g, t, x + w / 2, y + 18, t.length > 2 ? 18 : 24, INK);
};
function lamp(g, x, on, t) {
  // a village lamp from Ten Years to Dawn
  box(g, x - 22, -10, 44, 11, 3, grad(g, 0, -10, 0, 0, "#8ea9dc", "#4a639e"), INK);
  box(g, x - 14, -21, 28, 12, 3, grad(g, 0, -21, 0, -9, "#7892c8", "#3f578f"), INK);
  box(g, x - 5, -84, 10, 64, 2, grad(g, x - 5, 0, x + 5, 0, "#8a5338", "#4d2a1b"), INK, 3);
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.beginPath();
  g.moveTo(x + 5, -66);
  g.lineTo(x + 17, -66);
  g.lineTo(x + 17, -60);
  g.stroke();
  circ(g, x + 17, -56 + (on ? Math.sin(t * 2 + x) * 1 : 0), 4.5, on ? "#ffc45c" : "#4a5b86", INK, 2.5);
  box(g, x - 18, -124, 36, 41, 3, on ? grad(g, 0, -124, 0, -84, "#ffe7a3", "#ffad3a") : grad(g, 0, -124, 0, -84, "#40527f", "#28365d"), INK);
  if (on) {
    g.globalAlpha = clamp(on);
    flame(g, x, -87, 0.92, x);
    g.globalAlpha = 1;
  } else {
    g.fillStyle = "#ffffff18";
    g.fillRect(x - 13, -120, 7, 32);
  }
  g.fillStyle = INK;
  g.fillRect(x - 1.2, -124, 2.4, 41);
  g.fillRect(x - 17, -105, 34, 2.2);
  poly(
    g,
    [
      [x - 28, -123],
      [x + 28, -123],
      [x + 17, -141],
      [x - 17, -141],
    ],
    grad(g, 0, -141, 0, -123, "#c56a3c", "#7a3a20"),
    INK,
  );
  box(g, x - 5, -148, 10, 8, 3, "#c56a3c", INK, 3);
}
const PROP = {
  pot(g, x, i) {
    const s = Math.sin(T * 1.3 + x) * 1.6;
    for (let k = 0; k < 9; k++) {
      const a = -1.25 + k * 0.31,
        r = 25 + rnd(k + i) * 12;
      g.lineWidth = 3;
      g.strokeStyle = "#2c7a4b";
      g.beginPath();
      g.moveTo(x, -28);
      g.quadraticCurveTo(x + Math.sin(a) * r * 0.5, -40, x + Math.sin(a) * r + s, -30 - Math.cos(a) * r);
      g.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const a = rnd(k * 3 + i) * TAU,
        r = 6 + rnd(k + i) * 22,
        fx = x + Math.cos(a) * r + s,
        fy = -50 + Math.sin(a) * r * 0.55;
      circ(g, fx, fy, 6, ["#e83f6f", "#ff6f91", "#d42a5b"][k % 3]);
      circ(g, fx - 1.5, fy - 1.5, 2, "#ffd1dd");
    }
    poly(
      g,
      [
        [x - 19, -30],
        [x + 19, -30],
        [x + 13, 0],
        [x - 13, 0],
      ],
      grad(g, x - 19, 0, x + 19, 0, "#f08a56", "#d8653f", "#9d3f20"),
      INK,
    );
    box(g, x - 22, -36, 44, 9, 3, "#e87a4a", INK);
  },
  bench(g, x) {
    for (const k of [x + 10, x + 90]) box(g, k - 4, -26, 8, 26, 2, "#3b4668", INK, 3);
    for (const y of [-34, -52, -64]) box(g, x, y, 100, 9, 3, grad(g, 0, y, 0, y + 9, "#d9935a", "#a8622f"), INK, 3);
  },
  post(g, x) {
    box(g, x - 4, -172, 8, 172, 2, grad(g, x - 4, 0, x + 4, 0, "#5a6a94", "#27314f"), INK, 3);
    box(g, x - 11, -12, 22, 12, 3, "#3b4668", INK, 3);
    box(g, x - 12, -204, 24, 30, 5, grad(g, 0, -204, 0, -174, "#fffbe8", "#ffe39a"), INK, 3);
    poly(
      g,
      [
        [x - 16, -203],
        [x + 16, -203],
        [x + 6, -216],
        [x - 6, -216],
      ],
      "#3b4668",
      INK,
      3,
    );
  },
  boat(g, x) {
    g.save();
    g.translate(x, -4);
    g.rotate(-0.06);
    curve(
      g,
      [
        [-74, -34],
        [-60, 0, -30, 2],
        [34, 2],
        [66, 0, 84, -46],
        [0, -26, -74, -34],
      ],
      grad(g, 0, -40, 0, 0, "#ff7257", "#c83a2a"),
      INK,
    );
    g.save();
    g.clip();
    g.fillStyle = "#fdfcf7";
    g.fillRect(-90, -24, 190, 7);
    g.fillStyle = "#1746a2";
    g.fillRect(-90, -17, 190, 5);
    g.restore();
    circ(g, 62, -30, 5.5, "#fff", INK, 2.5);
    circ(g, 63.5, -30, 2.4, INK);
    g.restore();
  },
  cone(g, x) {
    box(g, x - 15, -7, 30, 7, 2, "#e8622a", INK, 3);
    poly(
      g,
      [
        [x - 10, -7],
        [x + 10, -7],
        [x + 4, -36],
        [x - 4, -36],
      ],
      grad(g, x - 10, 0, x + 10, 0, "#ff9a4d", "#e8622a"),
      INK,
      3,
    );
    poly(
      g,
      [
        [x - 8, -15],
        [x + 8, -15],
        [x + 6, -23],
        [x - 6, -23],
      ],
      "#fff",
    );
  },
  flag(g, x, i) {
    box(g, x - 4, -236, 8, 236, 3, grad(g, x - 4, 0, x + 4, 0, "#ffffff", "#8d97b5"), INK, 3);
    circ(g, x, -240, 7, "#ffd23f", INK, 3);
    const a = T * 3.4 + i,
      C = ["#ff4f6b", "#2f9bff", "#ffd23f"][i % 3];
    g.beginPath();
    g.moveTo(x + 4, -230);
    for (let k = 0; k <= 12; k++) g.lineTo(x + 4 + k * 7, -230 + Math.sin(a - k * 0.55) * k * 0.75);
    for (let k = 12; k >= 0; k--) g.lineTo(x + 4 + k * 7, -178 + Math.sin(a - k * 0.55) * k * 0.75);
    g.closePath();
    paint(g, C, INK, 3.5);
    g.save();
    g.clip();
    for (let k = 0; k < 12; k++) {
      g.fillStyle = `rgba(0,0,30,${0.13 * (1 + Math.sin(a - k * 0.55 + 1.2)) * 0.8})`;
      g.fillRect(x + 4 + k * 7, -245, 7.5, 80);
    }
    g.translate(x + 45, -204 + Math.sin(a - 3.3) * 4);
    g.scale(0.55, 0.55);
    ICON.bolt(g);
    g.restore();
  },
  crystal(g, x) {
    const h = 60 + rnd(x) * 80,
      C = "#2fae98";
    glow(g, x, -h * 0.5, h * 0.9, "#38d6b8", 0.3);
    for (const [dx, k, w] of [
      [-17, 0.55, 12],
      [18, 0.62, 13],
      [0, 1, 17],
    ]) {
      const t = -h * k,
        X = x + dx;
      poly(
        g,
        [
          [X - w, 2],
          [X - w * 0.8, t * 0.72],
          [X, t],
          [X + w * 0.75, t * 0.66],
          [X + w, 2],
        ],
        "#176455",
        INK,
        3,
      );
      poly(
        g,
        [
          [X - w * 0.8, t * 0.72],
          [X, t],
          [X - w * 0.1, 2],
          [X - w, 2],
        ],
        mix(C, "#ffffff", 0.28),
      );
      poly(
        g,
        [
          [X, t],
          [X + w * 0.75, t * 0.66],
          [X + w * 0.3, 2],
          [X - w * 0.1, 2],
        ],
        C,
      );
    }
  },
  torch(g, x, i) {
    glow(g, x, -132, 130, "#ff8a2a", 0.5 + Math.sin(T * 9 + i) * 0.05);
    box(g, x - 5, -112, 10, 112, 3, grad(g, x - 5, 0, x + 5, 0, "#6b4a35", "#2a1a12"), INK, 3);
    box(g, x - 13, -122, 26, 13, 4, "#c98a2e", INK, 3);
    flame(g, x, -120, 1.35, i);
  },
  grass(g, x, i) {
    for (let k = 0; k < 7; k++) {
      const a = (k - 3) * 0.24 + Math.sin(T * 1.8 + x * 0.05 + k * 0.4) * 0.13,
        h = 17 + rnd(k + i * 3) * 15;
      g.beginPath();
      g.moveTo(x + k * 4 - 14, 1);
      g.quadraticCurveTo(x + k * 4 - 12 + a * 8, -h * 0.6, x + k * 4 - 12 + a * h, -h);
      g.lineWidth = 3.4;
      g.lineCap = "round";
      g.strokeStyle = k % 2 ? "#e8952c" : "#ffcf55";
      g.stroke();
    }
    if (i % 2) {
      const a = Math.sin(T * 1.8 + x * 0.05) * 3;
      g.lineWidth = 2.5;
      g.strokeStyle = "#a86a1e";
      g.beginPath();
      g.moveTo(x, 0);
      g.quadraticCurveTo(x, -20, x + a, -36);
      g.stroke();
      for (let k = 0; k < 6; k++) circ(g, x + a + Math.cos(k * 1.05) * 6, -38 + Math.sin(k * 1.05) * 6, 4.4, i % 4 === 1 ? "#ff7d8f" : "#fff6e6");
      circ(g, x + a, -38, 3.6, "#ffb01f");
    }
  },
  tree(g, x, i) {
    const s = Math.sin(T * 0.9 + x) * 2.5;
    box(g, x - 9, -120, 18, 122, 5, grad(g, x - 9, 0, x + 9, 0, "#a5653c", "#5c2f1a"), INK);
    for (const [dx, dy, r, c] of [
      [-46, -140, 38, "#d9722f"],
      [46, -146, 36, "#c65a26"],
      [0, -132, 40, "#e2843a"],
      [-18, -178, 40, "#f0a043"],
      [24, -180, 34, "#e89038"],
    ])
      circ(g, x + dx + s, dy, r + 3, INK);
    for (const [dx, dy, r, c] of [
      [-46, -140, 38, "#d9722f"],
      [46, -146, 36, "#c65a26"],
      [0, -132, 40, "#e2843a"],
      [-18, -178, 40, "#f0a043"],
      [24, -180, 34, "#f0a043"],
    ]) {
      circ(g, x + dx + s, dy, r, c);
      oval(g, x + dx + s - r * 0.25, dy - r * 0.4, r * 0.5, r * 0.28, "#ffe0a066");
    }
  },
};
const cutout = (g, im, x, h, flip, y, tilt = 0) => {
  if (!im.naturalWidth) return;
  const w = (im.naturalWidth * h) / im.naturalHeight;
  oval(g, x, 1, w * 0.42, 6, "#0a0f2a45");
  g.save();
  g.imageSmoothingQuality = "high";
  g.translate(x, y);
  g.rotate(tilt);
  if (flip) g.scale(-1, 1);
  g.drawImage(im, -w / 2, -h + 2, w, h);
  g.restore();
};
