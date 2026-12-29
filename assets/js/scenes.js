/* The five backgrounds. Things further away are hazier and move less, so the characters in front always stand out. */
const SKY = [
  ["#2f97e6", "#8fd3f7", "#fdf3dc"],
  ["#1f4fe0", "#6a3cf0", "#d65cf0"],
  ["#010b0a", "#06211e", "#123f38"],
  ["#050a1f", "#13224f", "#3d5799"],
  ["#4f5cc4", "#ee8f8a", "#ffd27a"],
];

// a repeating band of scenery. p = how much it moves with the camera (0 = not at all)
function band(key, P, h, p, fn, dy = 0, drift = 0) {
  const L = layer(key, P, h, fn),
    y = GY - h + dy - camY * p;
  for (let x = -wrap(cam * p + drift, P); x < W; x += P) stamp(c, L, x, y, P, h);
}
const mist = (h, col, a = 1) => {
  const v = c.createLinearGradient(0, GY - h, 0, GY);
  v.addColorStop(0, col + "00");
  v.addColorStop(
    1,
    col +
      Math.round(a * 255)
        .toString(16)
        .padStart(2, "0"),
  );
  c.fillStyle = v;
  c.fillRect(0, GY - h, W, h + 4);
};
const ridge = (g, W, H, n, base, amp, fill, seed) => {
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 6) {
    let y = 0;
    for (let k = 1; k <= n; k++) y += Math.sin((x / W) * TAU * k + seed * k * 1.7) / k;
    g.lineTo(x, H - base - y * amp);
  }
  g.lineTo(W, H);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  return x => {
    let y = 0;
    for (let k = 1; k <= n; k++) y += Math.sin((x / W) * TAU * k + seed * k * 1.7) / k;
    return H - base - y * amp;
  };
};
const rays = (x, y, r, n, col, turn) => {
  c.save();
  c.translate(x, y);
  c.rotate(calm ? 0 : turn);
  const v = c.createRadialGradient(0, 0, 0, 0, 0, r);
  v.addColorStop(0, col);
  v.addColorStop(1, col.slice(0, 7) + "00");
  c.fillStyle = v;
  for (let j = 0; j < n; j++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, (j * TAU) / n, ((j + 0.5) * TAU) / n);
    c.fill();
  }
  c.restore();
};

function clouds(tint, shade, n, y0, speed) {
  for (let i = 0; i < n; i++) {
    const s = 0.7 + rnd(i + 4) * 0.7,
      L = layer("cloud" + tint + (i % 3), 260, 120, g => {
        const B = [
          [52, 78, 26],
          [88, 58, 36],
          [132, 50, 42],
          [176, 64, 32],
          [208, 82, 22],
        ].map(([x, y, r], k) => [x + rnd(k + i) * 10 - 5, y + rnd(k + i + 7) * 8 - 4, r]);
        g.fillStyle = shade;
        g.beginPath();
        for (const [x, y, r] of B) {
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, TAU);
        }
        g.roundRect(30, 74, 196, 30, 15);
        g.fill();
        g.save();
        g.clip();
        g.fillStyle = tint;
        g.beginPath();
        for (const [x, y, r] of B) {
          g.moveTo(x + r, y - 9);
          g.arc(x - 3, y - 9, r, 0, TAU);
        }
        g.fill();
        g.restore();
      });
    const x = wrap(i * 337 + 90 - cam * (0.04 + i * 0.008) + (calm ? 0 : T * speed * (0.6 + rnd(i))), W + 320) - 280;
    stamp(c, L, x, y0 + rnd(i) * 150, 260 * s, 120 * s);
  }
}
function birds(n, y, col) {
  c.strokeStyle = col;
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = wrap(i * 190 + rnd(i) * 120 + T * (26 + rnd(i) * 14) - cam * 0.1, W + 200) - 100,
      h = y + rnd(i + 3) * 90 + Math.sin(T + i * 2) * 12,
      f = Math.sin(T * 7 + i * 2) * 5,
      s = 0.7 + rnd(i + 6) * 0.6;
    c.lineWidth = 2.6 * s;
    c.beginPath();
    c.moveTo(x - 13 * s, h - f * s);
    c.quadraticCurveTo(x - 5 * s, h - 6 * s, x, h);
    c.quadraticCurveTo(x + 5 * s, h - 6 * s, x + 13 * s, h - f * s);
    c.stroke();
  }
}

/* ---------- 0: a seaside village ---------- */
const PAINT = ["#fff1d6", "#ffcf7d", "#f4a58c", "#a9d3ee", "#fbfaf5", "#ef8f69", "#f7dfa0", "#c9dcb4"];
function house(g, x, w, h, i, haze, street) {
  const m = (col, k = haze) => mix(col, "#cfe9f7", k),
    b = -h,
    col = PAINT[i % PAINT.length];
  g.fillStyle = grad(g, x, 0, x + w, 0, m(mix(col, "#ffffff", 0.3)), m(col), m(mix(col, "#7a5570", 0.28)));
  g.fillRect(x, b, w, h);
  if (i % 4 === 0)
    for (let a = x + 1; a < x + w - 10; a += 12)
      for (let q = b + 6; q < -46; q += 12) {
        g.fillStyle = m((Math.round((a - x) / 12) + Math.round((q - b) / 12)) % 2 ? "#7fa5e0" : "#dbe7fa");
        g.fillRect(a, q, 11, 11);
      }
  g.fillStyle = m("#ffffff");
  g.fillRect(x, b, w, 6);
  g.fillStyle = "#1c2b5522";
  g.fillRect(x, b + 6, w, 6);
  g.fillRect(x + w - 5, b, 5, h);
  poly(
    g,
    [
      [x - 7, b + 1],
      [x + w + 7, b + 1],
      [x + w - 6, b - 25],
      [x + 6, b - 25],
    ],
    grad(g, 0, b - 25, 0, b, m("#ec8257"), m("#c4522f")),
  );
  g.strokeStyle = m("#a8421f");
  g.lineWidth = 1.3;
  for (let a = x + 4; a < x + w; a += 8) {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(lerp(x + w / 2, a, 0.88), b - 25);
    g.stroke();
  }
  g.fillStyle = m("#8f3517");
  g.fillRect(x - 7, b - 1, w + 14, 3.5);
  if (i % 3 === 1) {
    g.fillStyle = m("#f6ead2");
    g.fillRect(x + w * 0.68, b - 40, 13, 24);
    g.fillStyle = m("#c4522f");
    g.fillRect(x + w * 0.68 - 2, b - 43, 17, 5);
  }
  const cols = Math.max(1, Math.floor((w - 16) / 34)),
    gap = (w - cols * 20) / (cols + 1);
  for (let q = b + 22, r = 0; q < (street ? -96 : -34); q += 48, r++)
    for (let k = 0; k < cols; k++) {
      const a = x + gap + k * (20 + gap),
        j = rnd(i * 13 + r * 5 + k);
      g.fillStyle = m("#ffffff");
      g.fillRect(a - 3, q - 3, 26, 35);
      g.fillStyle = grad(g, a, q, a + 20, q + 29, m("#2f5f8f"), m("#7fb0d4"));
      g.fillRect(a, q, 20, 29);
      g.fillStyle = "#ffffff55";
      g.beginPath();
      g.moveTo(a + 3, q + 29);
      g.lineTo(a + 14, q);
      g.lineTo(a + 19, q);
      g.lineTo(a + 8, q + 29);
      g.fill();
      g.fillStyle = m("#ffffff");
      g.fillRect(a + 9, q, 2, 29);
      g.fillRect(a, q + 12, 20, 2);
      if (j < 0.34) {
        for (const s of [a - 11, a + 23]) {
          g.fillStyle = m(i % 2 ? "#2d7a5b" : "#2a5da8");
          g.fillRect(s, q - 2, 8, 33);
          g.fillStyle = "#ffffff30";
          for (let l = q + 2; l < q + 29; l += 5) g.fillRect(s + 1.5, l, 5, 1.4);
        }
      } else if (j > 0.72) {
        g.fillStyle = m("#26324f");
        g.fillRect(a - 7, q + 31, 34, 3);
        for (let l = a - 6; l < a + 27; l += 5) g.fillRect(l, q + 19, 1.6, 13);
        g.fillRect(a - 7, q + 18, 34, 2);
      } else if (j > 0.52) {
        g.fillStyle = m("#2f7d55");
        g.fillRect(a - 4, q + 27, 28, 6);
        for (let l = 0; l < 6; l++) circ(g, a - 1 + l * 4.4, q + 25 + (l % 2) * 2, 2.8, m(l % 2 ? "#ee4d6b" : "#ff8fa3"));
      }
    }
  if (street) {
    // ground floor: a door, and an awning over a shop window
    const d = x + w * 0.16;
    g.fillStyle = m("#ffffff");
    g.fillRect(d - 4, -64, 30, 64);
    g.fillStyle = m(["#1f5a8c", "#a83a2a", "#2d7a5b"][i % 3]);
    g.beginPath();
    g.roundRect(d, -60, 22, 60, [11, 11, 0, 0]);
    g.fill();
    circ(g, d + 17, -28, 1.8, m("#ffd76a"));
    if (w > 84) {
      const s = d + 34,
        sw = w - (s - x) - 9;
      g.fillStyle = m("#ffffff");
      g.fillRect(s, -56, sw, 42);
      g.fillStyle = grad(g, s, 0, s + sw, 0, m("#ffe9ae"), m("#ffc978"));
      g.fillRect(s + 3, -53, sw - 6, 36);
      const n = Math.max(3, Math.round(sw / 11));
      for (let l = 0; l < n; l++) {
        g.fillStyle = m(l % 2 ? "#ffffff" : ["#e4573f", "#1746a2", "#2d7a5b"][i % 3]);
        const p = s - 3 + (l * (sw + 6)) / n,
          q = (sw + 6) / n;
        g.beginPath();
        g.moveTo(p + 2, -66);
        g.lineTo(p + q - (l === n - 1 ? 2 : 0), -66);
        g.lineTo(p + q, -50);
        g.arc(p + q / 2, -50, q / 2, 0, Math.PI);
        g.fill();
      }
    }
  }
  g.fillStyle = m("#8d7a66", haze + 0.12);
  g.fillRect(x, -9, w, 9);
}
const row = (g, W, H, seed, lo, hi, minW, haze, street) => {
  g.save();
  g.translate(0, H);
  for (let x = 0, i = 0; x < W - 10; i++) {
    let w = minW + rnd(i + seed) * minW * 0.8;
    if (W - x - w < minW) w = W - x;
    house(g, x, w, lo + rnd(i * 3 + seed) * (hi - lo), i + seed, haze, street);
    x += w;
  }
  g.restore();
};
function seaside() {
  const sx = W * 0.82,
    sy = GY * 0.24;
  rays(sx, sy, 420, 12, "#fffbe04d", T * 0.03);
  glow(c, sx, sy, 170, "#fff3b8", 0.9);
  circ(c, sx, sy, 42, "#fffbe0");
  clouds("#ffffff", "#c4def0", 6, 40, 6);
  band(
    "bridge",
    1300,
    300,
    0.07,
    (g, W, H) => {
      const D = H - 176,
        m = k => mix(k, "#a9d8f2", 0.42);
      g.strokeStyle = m("#b83a28");
      g.lineWidth = 2;
      for (let x = 590; x < 1240; x += 13) {
        g.beginPath();
        g.moveTo(x, D);
        g.lineTo(x + 6.5, D + 8);
        g.lineTo(x + 13, D);
        g.stroke();
      }
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(570, D);
      g.lineTo(1255, D);
      g.moveTo(570, D + 9);
      g.lineTo(1255, D + 9);
      g.stroke();
      const cable = (x0, y0, x1, y1, cx, cy) => {
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(cx, cy, x1, y1);
        g.stroke();
        g.lineWidth = 1;
        for (let k = 0.05; k < 1; k += 0.05) {
          const x = (1 - k) ** 2 * x0 + 2 * k * (1 - k) * cx + k * k * x1,
            y = (1 - k) ** 2 * y0 + 2 * k * (1 - k) * cy + k * k * y1;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, D);
          g.stroke();
        }
      };
      cable(570, D, 730, D - 104, 670, D - 24);
      cable(730, D - 104, 1090, D - 104, 910, D + 84);
      cable(1090, D - 104, 1255, D, 1150, D - 24);
      for (const x of [730, 1090]) {
        g.fillStyle = m("#b83a28");
        for (const s of [-8, 5]) g.fillRect(x + s, D - 108, 4, 150);
        for (let y = D - 100; y < D + 40; y += 20) g.fillRect(x - 8, y, 17, 3);
      }
    },
    -30,
  );
  {
    const y = GY - 178,
      v = c.createLinearGradient(0, y, 0, GY);
    v.addColorStop(0, "#5fb4e2");
    v.addColorStop(1, "#a9def0");
    c.fillStyle = v;
    c.fillRect(0, y, W, 180);
    for (let i = 0; i < 70; i++) {
      const a = Math.sin(T * (1 + rnd(i)) + i * 3);
      if (a < 0) continue;
      c.globalAlpha *= a;
      c.fillStyle = "#ffffff";
      const x = wrap(rnd(i) * 1400 - cam * 0.09, W + 40) - 20;
      c.fillRect(x, y + 5 + rnd(i + 80) * 120, 8 + rnd(i + 5) * 26, 1.8);
      c.globalAlpha /= a;
    }
  }
  for (const [i, s] of [
    [0, 1],
    [1, 0.62],
    [2, 0.8],
  ]) {
    const x = wrap(i * 480 + 160 + T * 5 * s - cam * 0.12, W + 260) - 130,
      y = GY - 128 - (1 - s) * 60;
    c.save();
    c.translate(x, y + Math.sin(T * 1.2 + i) * 2);
    c.rotate(Math.sin(T * 0.9 + i) * 0.03);
    c.scale(s, s);
    poly(
      c,
      [
        [-2, -6],
        [-2, -76],
        [36, -6],
      ],
      "#ffffff",
    );
    poly(
      c,
      [
        [-7, -6],
        [-7, -58],
        [-32, -6],
      ],
      "#ffe9c0",
    );
    curve(
      c,
      [
        [-38, 0],
        [38, 0],
        [30, 16, 18, 16],
        [-22, 16],
        [-32, 14, -38, 0],
      ],
      "#f0715a",
    );
    c.fillStyle = "#ffffff";
    c.fillRect(-34, 3, 68, 3);
    c.restore();
  }
  band("hilltown", 1500, 330, 0.2, (g, W, H) => {
    const f = ridge(g, W, H, 3, 130, 34, grad(g, 0, H - 200, 0, H, "#a8d8b0", "#86c79a"), 2);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 26; i++) {
        const x = i * 58 + rnd(i + k * 30) * 34,
          y = f(Math.min(W, x)) + 26 + k * 34,
          w = 30 + rnd(i + k) * 22,
          h = 24 + rnd(i + 9 + k) * 22;
        if (rnd(i * 7 + k) < 0.2) {
          for (const [a, b] of [
            [0, 0],
            [12, 5],
            [-11, 6],
          ])
            circ(g, x + a, y - h * 0.5 + b, 13, "#7dbd8c");
          continue;
        }
        g.save();
        g.translate(0, y + 12);
        house(g, x, w, h + 12, i + k * 5, 0.52, false);
        g.restore();
      }
  });
  mist(210, "#e6f5fb", 0.55);
  band("street", 1660, 330, 0.42, (g, W, H) => row(g, W, H, 3, 150, 250, 78, 0.2, true));
  mist(120, "#fff8ea", 0.5);
  birds(5, 60, "#ffffff");
}

/* ---------- 1: the arena ---------- */
const FANS = ["#ff6b6b", "#ffd23f", "#4ade80", "#7ae0ff", "#ffffff", "#ff9f43"],
  FACES = ["#ffd9b8", "#c98d62", "#8d5a3b"],
  HAIRS = ["#3a2016", "#1d1a2b", "#c98a2e", "#8a3b1c"];
function arena() {
  rays(W / 2, GY - 150, W + VH, 14, "#ffffff33", T * 0.04);
  const wild = near === 1 || H.win > 0;
  band("towers", 1100, 470, 0.16, (g, W, H) => {
    for (const x of [160, 720]) {
      const m = "#3a2aa6";
      g.fillStyle = m;
      g.fillRect(x - 9, 60, 5, H);
      g.fillRect(x + 4, 60, 5, H);
      g.strokeStyle = m;
      g.lineWidth = 2;
      for (let y = 60; y < H; y += 22) {
        g.beginPath();
        g.moveTo(x - 7, y);
        g.lineTo(x + 7, y + 22);
        g.moveTo(x + 7, y);
        g.lineTo(x - 7, y + 22);
        g.stroke();
      }
      box(g, x - 66, 10, 132, 62, 10, "#2c1f8a", "#5a48d8", 3);
      for (let i = 0; i < 8; i++) {
        circ(g, x - 48 + (i % 4) * 32, 27 + (i >> 2) * 28, 11, "#fffbe0", "#ffe58a", 3);
      }
    }
  });
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) {
    const x = wrap([160, 720][i % 2] + (i >> 1) * 1100 - cam * 0.16, 2200) - 300,
      a = Math.sin(T * 0.6 + i * 1.9) * 0.5,
      y = GY - 430 - camY * 0.16;
    if (x < -300 || x > W + 300) continue;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const v = c.createLinearGradient(0, 0, 0, 480);
    v.addColorStop(0, "#fff3b84a");
    v.addColorStop(1, "#fff3b800");
    c.fillStyle = v;
    c.beginPath();
    c.moveTo(-26, 0);
    c.lineTo(26, 0);
    c.lineTo(110, 480);
    c.lineTo(-110, 480);
    c.fill();
    c.restore();
    glow(c, x, y, 110, "#fff3b8", 0.45);
  }
  c.restore();
  for (let r = 0; r < 5; r++) {
    // five rows of fans, each on its own beat
    const hz = 0.52 - r * 0.07,
      m = k => mix(k, "#6a45e6", hz),
      jump = calm ? 0 : -Math.abs(Math.sin(T * (wild ? 5.5 : 2.2) + r * 0.9)) * (wild ? 9 : 2.5);
    const y = GY - 262 + r * 50;
    c.fillStyle = ["#4a34cc", "#4c35c8", "#4d34c0", "#4c31b4", "#4a2ea6"][r];
    c.fillRect(0, y - camY * 0.28 + 8, W, 60);
    const L = layer("fans" + r, 960, 74, (g, W) => {
      for (let x = 15, i = 0; x < W; x += 30, i++) {
        const k = r * 99 + i;
        if (rnd(k) < 0.12) continue;
        const X = x + rnd(k + 3) * 6 - 3,
          col = FANS[Math.floor(rnd(k + 5) * 6)],
          sk = m(FACES[k % 3]),
          up = rnd(k + 8) > 0.62;
        g.lineCap = "round";
        g.lineWidth = 6;
        g.strokeStyle = m(mix(col, "#000000", 0.15));
        if (up)
          for (const s of [-1, 1]) {
            g.beginPath();
            g.moveTo(X + s * 9, 46);
            g.lineTo(X + s * 15, 26);
            g.stroke();
            circ(g, X + s * 15, 23, 3.4, sk);
          }
        box(g, X - 11, 38, 22, 40, 8, grad(g, 0, 38, 0, 72, m(col), m(mix(col, "#2a0f6b", 0.35))));
        circ(g, X, 28, 10.5, sk);
        g.fillStyle = m(HAIRS[k % 4]);
        g.beginPath();
        g.arc(X, 26, 11, Math.PI * 1.02, Math.PI * 1.98);
        g.fill();
        circ(g, X - 3.6, 29, 1.4, m(INK));
        circ(g, X + 3.6, 29, 1.4, m(INK));
        g.beginPath();
        g.arc(X, 31.5, 3, 0.2, Math.PI - 0.2);
        g.lineWidth = 1.6;
        g.strokeStyle = m("#5a1d2e");
        g.stroke();
      }
    });
    for (let x = -wrap(cam * 0.28 + r * 37, 960); x < W; x += 960) stamp(c, L, x, y - 40 + jump - camY * 0.28, 960, 74);
  }
  band("rail", 480, 300, 0.28, (g, W, H) => {
    box(g, -4, H - 32, W + 8, 40, 0, grad(g, 0, H - 32, 0, H, "#ffdb6b", "#e39a1f"));
    g.fillStyle = "#fff2bd";
    g.fillRect(0, H - 32, W, 3);
    g.fillStyle = "#7a4a0a55";
    g.fillRect(0, H - 4, W, 4);
    for (let x = 30; x < W; x += 80) {
      g.save();
      g.translate(x + 10, H - 15);
      g.scale(0.36, 0.36);
      ICON.bolt(g);
      g.restore();
    }
    for (let x = 0; x < W; x += 48) {
      const col = ["#ff5d73", "#ffd23f", "#4ec3ff"][((x / 48) % 3) | 0];
      poly(
        g,
        [
          [x + 4, 26 + Math.abs(24 - (x % 96)) * 0.2],
          [x + 44, 26],
          [x + 24, 66],
        ],
        grad(g, 0, 26, 0, 66, col, mix(col, "#2a0f6b", 0.35)),
      );
    }
    g.strokeStyle = "#fff";
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, 26);
    g.lineTo(W, 26);
    g.stroke();
  });
  mist(90, "#7a4af0", 0.35);
  const a = c.globalAlpha;
  for (let i = 0; i < 34; i++) {
    const q = (rnd(i) + T * (0.05 + rnd(i + 5) * 0.05)) % 1,
      x = wrap(rnd(i + 9) * 1500 - cam * 0.6 + Math.sin(T * 1.5 + i) * 24, W + 40) - 20;
    c.save();
    c.globalAlpha = a * Math.sin(q * Math.PI);
    c.translate(x, q * GY);
    c.rotate(T * 2 + i);
    c.scale(1, Math.cos(T * 4 + i * 2));
    c.fillStyle = FANS[i % 6];
    c.fillRect(-4, -2.5, 8, 5);
    c.restore();
  }
}

/* ---------- 2: the dragon's lair ---------- */
function lair() {
  const h = Math.ceil(GY / 60) * 60 + 60;
  band(
    "scales" + h,
    960,
    h,
    0.1,
    (g, W, H) => {
      const n = Math.ceil(H / 44) + 1;
      for (let r = n; r >= 0; r--)
        for (let q = -1; q < 13; q++) {
          const x = q * 80 + (r % 2) * 40 + 40,
            y = r * 44 - 10,
            j = rnd(r * 13 + ((q + 12) % 12)),
            k = r / n;
          g.beginPath();
          g.ellipse(x, y, 41, 49, 0, 0, Math.PI);
          g.lineTo(x - 41, y - 34);
          g.lineTo(x + 41, y - 34);
          g.closePath();
          g.fillStyle = grad(g, x - 30, y - 34, x + 18, y + 48, "#031514", mix(mix("#0d3b36", "#195f54", j), "#7a3a12", k * k * 0.55));
          g.fill();
          g.strokeStyle = "#010a09";
          g.lineWidth = 3;
          g.stroke();
          g.beginPath();
          g.ellipse(x, y - 2, 33, 41, 0, 0.45, 1.75);
          g.strokeStyle = mix("#2f8f7e", "#ff9d4a", k * k * 0.8) + "66";
          g.lineWidth = 2.4;
          g.stroke();
        }
    },
    0,
  );
  eye();
  glow(c, W / 2, GY + 30, W * 0.7, "#ff7a1f", 0.34 + Math.sin(T * 1.3) * 0.03);
  band("rocks", 1300, 460, 0.38, (g, W, H) => {
    for (let i = 0; i < 10; i++) {
      const x = 50 + i * 132 + rnd(i) * 40,
        h = 90 + rnd(i + 5) * 230,
        w = 44 + rnd(i + 9) * 34,
        a = [
          [x - w, H],
          [x - w * 0.42, H - h * 0.55],
          [x - w * 0.12, H - h * 0.8],
          [x, H - h],
          [x + w * 0.24, H - h * 0.62],
          [x + w * 0.62, H - h * 0.4],
          [x + w, H],
        ];
      poly(g, a, grad(g, 0, H - h, 0, H, "#07211e", "#0d3a33"));
      poly(
        g,
        [
          [x, H - h],
          [x + w * 0.24, H - h * 0.62],
          [x + w * 0.62, H - h * 0.4],
          [x + w, H],
          [x + w * 0.2, H],
        ],
        grad(g, 0, H - h, 0, H, "#0f3f38", "#3b3a22"),
      );
      g.strokeStyle = "#ff9d4a55";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, H - h);
      g.lineTo(x + w * 0.24, H - h * 0.62);
      g.lineTo(x + w * 0.62, H - h * 0.4);
      g.lineTo(x + w, H);
      g.stroke();
    }
  });
  {
    const L = layer("teeth", 1100, 170, (g, W) => {
      for (let i = 0; i < 15; i++) {
        const x = i * 74 + rnd(i) * 30,
          l = 50 + rnd(i + 2) * 110,
          w = 20 + rnd(i + 4) * 18;
        poly(
          g,
          [
            [x - w, -2],
            [x + w, -2],
            [x + w * 0.35, l * 0.5],
            [x + 3, l],
            [x - w * 0.3, l * 0.55],
          ],
          grad(g, 0, 0, 0, l, "#010d0c", "#0c3630"),
        );
        poly(
          g,
          [
            [x + w * 0.35, -2],
            [x + w, -2],
            [x + w * 0.35, l * 0.5],
            [x + 3, l],
          ],
          "#12483f88",
        );
      }
    });
    for (let x = -wrap(cam * 0.5, 1100); x < W; x += 1100) stamp(c, L, x, 0, 1100, 170);
  }
  mist(130, "#b8480f", 0.3);
  const a = c.globalAlpha;
  if (!calm)
    for (let i = 0; i < 40; i++) {
      const q = (rnd(i) + T * (0.06 + rnd(i + 5) * 0.08)) % 1,
        x = wrap(rnd(i + 9) * 1400 - cam * 0.7 + Math.sin(T * 1.4 + i) * 24, W + 40) - 20,
        r = 1.3 + rnd(i + 2) * 2.4;
      c.globalAlpha = a * Math.sin(q * Math.PI);
      circ(c, x, GY - q * 520, r * 2.6, "#ff8a1f2e");
      circ(c, x, GY - q * 520, r, i % 3 ? "#ffb04a" : "#fff0b0");
    }
  c.globalAlpha = a;
}
function eye() {
  // it follows the hero and blinks
  const ex = (3850 - cam - W / 2) * 0.45 + W / 2,
    ey = GY - 330,
    s = Math.min(1.15, W / 640 + 0.3);
  if (ex < -400 || ex > W + 400) return;
  const hx = clamp((H.x - cam - ex) / 420, -1, 1),
    hy = clamp((H.y - camY + GY - 50 - ey) / 400, -1, 1),
    blink = calm ? 0 : Math.max(0, 1 - Math.abs((T % 5.5) - 5.2) * 6),
    lid = lerp(100, 2, easeOut(blink));
  const shape = () => {
    c.beginPath();
    c.moveTo(-215, 18);
    c.quadraticCurveTo(-30, -lid * 1.5, 215, -14);
    c.quadraticCurveTo(40, lid * 1.4, -215, 18);
    c.closePath();
  };
  c.save();
  c.translate(ex, ey);
  c.scale(s, s);
  glow(c, 0, 0, 380, "#ff8a1f", 0.45);
  shape();
  c.save();
  c.clip();
  c.fillStyle = "#3a0a04";
  c.fillRect(-230, -170, 460, 340);
  const L = layer("iris", 260, 260, g => {
    circ(g, 130, 130, 124, "#ff9a1f");
    for (let i = 0; i < 420; i++) {
      const a = rnd(i) * TAU,
        r0 = 18 + rnd(i + 3) * 26,
        r1 = 66 + rnd(i + 7) * 58;
      g.beginPath();
      g.moveTo(130 + Math.cos(a) * r0, 130 + Math.sin(a) * r0);
      g.quadraticCurveTo(130 + Math.cos(a + 0.05) * 60, 130 + Math.sin(a + 0.05) * 60, 130 + Math.cos(a) * r1, 130 + Math.sin(a) * r1);
      g.lineWidth = 0.8 + rnd(i + 9) * 1.8;
      g.strokeStyle = ["#fff2a0b0", "#ffd14ab0", "#e2560fb0", "#a82f06a0"][i % 4];
      g.stroke();
    }
    const v = g.createRadialGradient(130, 130, 20, 130, 130, 125);
    v.addColorStop(0, "#fff6b088");
    v.addColorStop(0.35, "#ffd14a00");
    v.addColorStop(0.75, "#c03a0800");
    v.addColorStop(1, "#3a0a02f0");
    circ(g, 130, 130, 126, v);
  });
  stamp(c, L, hx * 46 - 132, hy * 18 - 132, 264, 264);
  oval(c, hx * 58, hy * 20, 15 + Math.sin(T * 0.8) * 1.5, 104, "#0c0301", null, 0, 0.06);
  oval(c, hx * 52 - 38, hy * 18 - 36, 19, 13, "#fffdf0", null, 0, -0.4);
  circ(c, hx * 52 + 32, hy * 18 + 30, 5, "#ffffff70");
  c.fillStyle = grad(c, 0, -100, 0, 10, "#000000b0", "#00000000");
  c.fillRect(-230, -150, 460, 150);
  c.restore();
  shape();
  c.lineJoin = "round";
  c.lineWidth = 17;
  c.strokeStyle = "#020d0c";
  c.stroke();
  c.lineWidth = 4.5;
  c.lineCap = "round";
  c.strokeStyle = "#3fb39d";
  c.beginPath();
  c.moveTo(-228, 13);
  c.quadraticCurveTo(-30, -lid * 1.5 - 23, 232, -21);
  c.stroke();
  c.strokeStyle = "#ff9d4a99";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-222, 28);
  c.quadraticCurveTo(40, lid * 1.4 + 20, 226, -8);
  c.stroke();
  c.restore();
}

/* ---------- 3: the long night ---------- */
function nightTown() {
  const h = Math.ceil(GY / 80) * 80;
  band(
    "stars" + h,
    1200,
    h,
    0.03,
    (g, W, H) => {
      for (let i = 0; i < 190; i++) {
        g.fillStyle = i % 9 ? "#cfdcff" : "#ffe3a8";
        const s = 2 + Math.floor(rnd(i + 3) * 2) * 2;
        g.globalAlpha = 0.3 + rnd(i + 8) * 0.7;
        g.fillRect(Math.round((rnd(i) * W) / 4) * 4, Math.round((rnd(i + 60) * H * 0.8) / 4) * 4, s, s);
      }
      g.globalAlpha = 1;
    },
    0,
  );
  const a = c.globalAlpha;
  for (let i = 0; i < 9; i++) {
    const k = Math.sin(T * (1.2 + rnd(i)) + i * 2);
    if (k > 0) {
      const x = wrap(rnd(i + 5) * 1500 - cam * 0.03, W),
        y = rnd(i + 15) * GY * 0.45;
      c.globalAlpha = a * k;
      twinkle(c, x, y, 9, a * k);
    }
  }
  c.globalAlpha = a;
  const mx = W * 0.76,
    my = GY * 0.24;
  glow(c, mx, my, 230, "#a9c0ff", 0.42);
  stamp(
    c,
    layer("moon", 120, 120, g => {
      circ(g, 60, 60, 50, grad(g, 20, 14, 96, 104, "#ffffff", "#dbe5ff", "#94a9dd"));
      for (const [x, y, r] of [
        [44, 42, 9],
        [72, 62, 12],
        [50, 78, 7],
        [80, 36, 5],
        [34, 62, 4],
      ]) {
        circ(g, x, y, r, "#a5b8e6");
        circ(g, x + 1.5, y + 1.5, r * 0.85, "#c4d2f5");
      }
    }),
    mx - 60,
    my - 60,
    120,
    120,
  );
  {
    const k = (T % 9) / 0.9;
    if (k < 1 && !calm) {
      const x = W * (0.2 + 0.5 * k),
        y = 40 + 90 * k;
      c.lineCap = "round";
      c.lineWidth = 3;
      c.strokeStyle = `rgba(230,240,255,${Math.sin(k * Math.PI) * 0.8})`;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 70, y - 24);
      c.stroke();
    }
  }
  band("far", 1300, 420, 0.12, (g, W, H) => ridge(g, W, H, 4, 190, 46, grad(g, 0, H - 260, 0, H, "#22356e", "#3d5596"), 4));
  mist(230, "#5470b8", 0.35);
  const village = (haze, seed, hh) => (g, W, H) => {
    const m = k => mix(k, "#3c5496", haze);
    ridge(g, W, H, 3, 74, 22, m("#0f1a3c"), seed);
    for (let i = 0; i < Math.floor(W / 104); i++) {
      const x = 28 + i * 104 + rnd(i + seed) * 34,
        y = H - 66 - rnd(i + 4 + seed) * hh,
        w = 52 + rnd(i + 2) * 30;
      g.fillStyle = grad(g, x, 0, x + w, 0, m("#1a2857"), m("#0c1533"));
      g.fillRect(x, y, w, H);
      poly(
        g,
        [
          [x - 10, y + 2],
          [x + w + 10, y + 2],
          [x + w * 0.56, y - 36],
          [x + w * 0.44, y - 36],
        ],
        grad(g, 0, y - 36, 0, y, m("#2b3b75"), m("#0d1638")),
      );
      g.fillStyle = m("#0d1638");
      g.fillRect(x + w * 0.72, y - 40, 9, 24);
      for (const [k, l] of [
        [13, 20],
        [w - 28, 20],
        [13, 54],
      ]) {
        const on = rnd(i * 5 + k + l + seed) > 0.55;
        if (on) glow(g, x + k + 7, y + l + 9, 34, "#ffb84f", 0.4);
        g.fillStyle = on ? "#ffc963" : m("#22336a");
        g.fillRect(x + k, y + l, 15, 18);
        g.fillStyle = m("#0c1533");
        g.fillRect(x + k + 6.5, y + l, 2, 18);
        g.fillRect(x + k, y + l + 8, 15, 2);
      }
    }
  };
  band("town1", 1300, 400, 0.22, village(0.5, 1, 70));
  mist(170, "#4a64ab", 0.35);
  band("town2", 1560, 380, 0.38, village(0.12, 6, 40));
  for (let i = 0; i < 3; i++) {
    const L = layer("fog", 900, 90, g => {
      for (let k = 0; k < 14; k++) {
        const x = 120 + rnd(k) * 660,
          r = 60 + rnd(k + 4) * 60;
        const v = g.createRadialGradient(x, 200, 0, x, 200, r * 1.6);
        g.save();
        g.scale(1, 0.225);
        v.addColorStop(0, "#9db6f016");
        v.addColorStop(1, "#9db6f000");
        g.fillStyle = v;
        g.fillRect(x - r * 1.6, 200 - r * 1.6, r * 3.2, r * 3.2);
        g.restore();
      }
    });
    for (let x = -wrap(cam * (0.4 + i * 0.1) + i * 300 - T * (8 + i * 6), 900); x < W; x += 900) stamp(c, L, x, GY - 80 + i * 12, 900, 90);
  }
}

/* ---------- 4: sunrise ---------- */
function sunrise() {
  const x = W * 0.56,
    y = GY - 165;
  rays(x, y, Math.max(W, 700), 16, "#fff0b04d", T * 0.025);
  glow(c, x, y, 420, "#fff0a8", 0.95);
  circ(c, x, y, 88, "#fffbe6");
  clouds("#ffe9d6", "#f0a3a0", 6, 50, 5);
  band("hill1", 1300, 420, 0.1, (g, W, H) => ridge(g, W, H, 4, 180, 40, grad(g, 0, H - 240, 0, H, "#f0a088", "#ffc79a"), 3));
  mist(240, "#ffdca6", 0.45);
  const wood = (seed, n, m, base) => (g, W, H) => {
    const f = ridge(g, W, H, 3, base, 30, grad(g, 0, H - base - 40, 0, H, m("#d9765a"), m("#e8a06a")), seed);
    for (let i = 0; i < n; i++) {
      const x = 30 + (i * (W - 60)) / n + rnd(i + seed) * 26,
        y = f(x) + 5,
        s = 0.7 + rnd(i + 3) * 0.6;
      if (i % 3) {
        curve(
          g,
          [
            [x, y - 74 * s],
            [x + 13 * s, y - 30 * s, x + 7 * s, y - 4],
            [x - 7 * s, y - 4],
            [x - 13 * s, y - 30 * s, x, y - 74 * s],
          ],
          grad(g, x - 10, 0, x + 10, 0, m("#b85a48"), m("#7d3638")),
        );
        g.fillStyle = m("#6b2f2f");
        g.fillRect(x - 1.5, y - 6, 3, 10);
      } else {
        g.fillStyle = m("#6b2f2f");
        g.fillRect(x - 2.5, y - 36 * s, 5, 40 * s);
        oval(g, x, y - 42 * s, 30 * s, 14 * s, m("#a04a42"));
        oval(g, x - 5 * s, y - 47 * s, 19 * s, 7 * s, m("#e08a66"));
      }
    }
  };
  band(
    "hill2",
    1300,
    400,
    0.2,
    wood(5, 26, k => mix(k, "#ffc79a", 0.45), 118),
  );
  mist(170, "#ffd9a0", 0.4);
  band(
    "hill3",
    1400,
    380,
    0.36,
    wood(9, 20, k => mix(k, "#ffb27a", 0.12), 66),
  );
  mist(90, "#ffe2a8", 0.35);
  birds(6, 90, "#7a3f55");
}
const SCENE = [seaside, arena, lair, nightTown, sunrise];

function backdrop() {
  const m = cam + W / 2,
    z = zoneAt(m);
  let o = z,
    k = 0; // near a border, the next zone's background fades in
  for (const i of [z - 1, z + 1])
    if (SCENE[i]) {
      const d = Math.abs(m - Z[Math.max(i, z)]);
      if (d < 150) {
        o = i;
        k = 0.5 * (1 - d / 150);
      }
    }
  const v = c.createLinearGradient(0, 0, 0, GY);
  SKY[z].forEach((s, i) => v.addColorStop(i / 2, mix(s, SKY[o][i], k)));
  c.fillStyle = v;
  c.fillRect(0, 0, W, VH);
  SCENE[z]();
  if (k) {
    c.globalAlpha = k;
    const u = c.createLinearGradient(0, 0, 0, GY);
    SKY[o].forEach((s, i) => u.addColorStop(i / 2, s));
    c.fillStyle = u;
    c.fillRect(0, 0, W, GY);
    SCENE[o]();
    c.globalAlpha = 1;
  }
}
