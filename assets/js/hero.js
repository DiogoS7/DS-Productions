/* The hero: an original character, drawn limb by limb so he stays sharp at any size.
   Feet at 0,0, about 100 units tall, facing right. A pose is a list of angles (0 = straight down, + = forward);
   the game blends from pose to pose, so no movement ever snaps. */
const LOOK = {
  hood: ["#ffe06a", "#ffc02a", "#e08f0c"],
  back: "#d58a10",
  trousers: ["#fffaec", "#e9dcc0"],
  trousersBack: "#cdbf9f",
  shoe: ["#ff7a52", "#d93f1d"],
  skin: ["#ffdcb8", "#f0b58b"],
  hair: ["#dba75f", "#9c6632"], brow: "#7a4b24",
  band: "#1f56c4",
};

// [front thigh, shin, back thigh, shin, front arm, forearm, back arm, forearm, lean, height, head, arm length]
function heroPose(mode, phase, t) {
  const S = Math.sin,
    C = Math.cos;
  if (mode === "run") {
    const leg = o => {
        const a = S(phase + o) * 0.98 + 0.08;
        return [a, a - Math.max(0, C(phase + o)) * 1.5 - 0.1];
      },
      arm = o => {
        const a = -S(phase + o) * 1.1 - 0.1;
        return [a, a + 1.35];
      };
    return [...leg(0), ...leg(Math.PI), ...arm(0), ...arm(Math.PI), 0.15, -Math.abs(C(phase)) * 5.5, -0.07, 11];
  }
  if (mode === "skid") return [0.85, 0.55, 0.3, 0.05, -1.2, -0.5, 1.4, 1.9, -0.24, 1, 0.12, 11];
  if (mode === "up") return [1.2, -0.3, -0.55, -1.35, -1.15, -0.55, 1.95, 2.4, 0.08, 0, -0.12, 11];
  if (mode === "down") return [0.6, -0.15, -0.35, -0.85, -2.05, -2.4 + S(t * 16) * 0.12, 2.05, 2.4 - S(t * 16) * 0.12, 0.02, 0, 0.1, 11];
  if (mode === "hurt") return [0.7, 0.3, 0.2, -0.4, -1.8, -1.4, 1.7, 1.3, -0.35, 0, -0.2, 11];
  if (mode === "win") {
    const h = Math.abs(S(t * 7)),
      a = h > 0.3;
    return [
      a ? 0.6 : 0.15,
      a ? -0.2 : 0,
      a ? -0.6 : -0.15,
      a ? -0.2 : 0,
      -2 - S(t * 14) * 0.15,
      -2.65,
      2 + S(t * 14) * 0.15,
      2.65,
      0,
      -h * 15,
      0,
      17,
    ];
  }
  if (mode === "groove") {
    const b = S(t * 6.4),
      n = Math.abs(b);
    return [
      0.16,
      0.02,
      -0.14,
      -0.04 - n * 0.2,
      -0.35 - b * 0.12,
      0.75 + b * 0.35,
      0.2 + b * 0.12,
      0.95 - b * 0.35,
      b * 0.035,
      n * 2,
      0.07 + n * 0.13,
      11,
    ];
  } // he nods to his music
  const b = S(t * 2.4);
  return [0.13, 0.02, -0.13, -0.05, -0.28 - b * 0.03, 0.05, 0.12 + b * 0.03, 0.42, 0, b * 0.8, b * 0.015, 11];
}

function limb(g, x, y, a, b, la, lb, w, col) {
  const kx = x + Math.sin(a) * la,
    ky = y + Math.cos(a) * la,
    ex = kx + Math.sin(b) * lb,
    ey = ky + Math.cos(b) * lb;
  g.lineCap = g.lineJoin = "round";
  for (const [lw, c] of [
    [w + 5.6, INK],
    [w, col],
  ]) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(kx, ky);
    g.lineTo(ex, ey);
    g.lineWidth = lw;
    g.strokeStyle = c;
    g.stroke();
  }
  return [ex, ey];
}

function hero(g, p, o) {
  // p: pose; o: { mode, blink, bounce (hair), look }
  const [t0, s0, t1, s1, a0, f0, a1, f1, lean, dy, head, al] = p,
    win = o.mode === "win",
    lw = 3;
  const shoe = ([x, y], a, dark) => {
    g.save();
    g.translate(x, y);
    g.rotate(clamp(-a * 0.55, -0.7, 0.9));
    curve(
      g,
      [
        [-7.5, -5.5],
        [3, -6],
        [14.5, -3.5, 14.5, 5],
        [-7.5, 5],
      ],
      dark ? LOOK.shoe[1] : grad(g, 0, -6, 0, 5, ...LOOK.shoe),
      INK,
      lw,
    );
    g.fillStyle = "#fff";
    g.fillRect(-6.2, 2.2, 19.4, 2.6);
    g.fillStyle = "#ffffffc0";
    g.fillRect(1, -4, 5, 1.8);
    g.restore();
  };
  const hand = ([x, y]) => circ(g, x, y, 5.4, LOOK.skin[0], INK, lw);
  g.save();
  g.translate(0, dy);
  g.rotate(lean);
  hand(limb(g, win ? 4 : -3, -53, a1, f1, al, al, 9, win ? LOOK.hood[1] : LOOK.back));
  if (win) hand(limb(g, -4, -53, a0, f0, al, al, 9, LOOK.hood[1]));
  shoe(limb(g, -4, -31, t1, s1, 13, 13, 10, LOOK.trousersBack), s1, 1);
  shoe(limb(g, 4, -31, t0, s0, 13, 13, 10, grad(g, -4, 0, 12, 0, LOOK.trousers[1], LOOK.trousers[0])), s0);
  // hoodie
  curve(
    g,
    [
      [-12, -60],
      [-18.5, -40, -16.5, -27],
      [0, -21.5, 16.5, -27],
      [18.5, -42, 12, -60],
    ],
    grad(g, 14, -60, -14, -26, ...LOOK.hood),
    INK,
    lw,
  );
  g.save();
  g.beginPath();
  g.moveTo(-15, -33);
  g.quadraticCurveTo(0, -27.5, 15.5, -33);
  g.lineTo(15, -26);
  g.quadraticCurveTo(0, -21.5, -15, -26);
  g.closePath();
  g.fillStyle = "#b86f0866";
  g.fill();
  g.restore();
  g.lineWidth = 1.8;
  g.lineCap = "round";
  g.strokeStyle = "#fffdf0";
  for (const [x, l] of [
    [3, 8],
    [10, 7],
  ]) {
    g.beginPath();
    g.moveTo(x, -57);
    g.quadraticCurveTo(x + 1 - lean * 8, -53, x - lean * 14, -57 + l);
    g.stroke();
  }
  curve(
    g,
    [
      [7, -46],
      [7.8, -41, 12.5, -40],
      [7.8, -39, 7, -34],
      [6.2, -39, 1.5, -40],
      [6.2, -41, 7, -46],
    ],
    "#fffdf0",
  );
  oval(g, -7, -60 - o.bounce * 1.5, 14, 8, grad(g, 0, -68, 0, -52, LOOK.hood[1], LOOK.back), INK, lw, -0.25);
  // head
  g.save();
  g.translate(1, -58);
  g.rotate(head);
  g.translate(-1, 58);
  oval(g, 2, -78, 21, 19.5, grad(g, 14, -94, -10, -62, ...LOOK.skin), INK, lw);
  const b = o.bounce * 3;
  curve(
    g,
    [
      [-15, -64],
      [-27, -78, -19, -91],
      [-24, -100 - b, -13, -98 - b * 0.4],
      [-9, -108 - b, 0, -102 - b * 0.4],
      [9, -110 - b, 14, -100 - b * 0.3],
      [26, -102 - b, 23, -86],
      [17, -92, 12, -89],
      [8, -84, 1, -88],
      [-3, -80, -7, -80],
      [-8, -68, -15, -64],
    ],
    grad(g, 0, -106, -6, -66, ...LOOK.hair),
    INK,
    lw,
  );
  g.lineCap = "round";
  g.lineWidth = 2.4;
  g.strokeStyle = "#f6d79c";
  g.beginPath();
  g.moveTo(-1, -98 - b * 0.4);
  g.quadraticCurveTo(8, -101 - b * 0.5, 15, -95);
  g.stroke();
  // face
  const ex = o.look * 1.4,
    squint = o.mode === "hurt";
  for (const x of [7, 17]) {
    if (squint) {
      g.lineWidth = 2.6;
      g.strokeStyle = INK;
      g.beginPath();
      g.moveTo(x - 3, -80);
      g.lineTo(x + 2, -77);
      g.lineTo(x - 3, -74);
      g.stroke();
      continue;
    }
    oval(g, x + ex, -77, 3.1, o.blink ? 0.6 : 5.2, INK);
    if (!o.blink) {
      circ(g, x + ex + 1, -79, 1.35, "#fff");
      circ(g, x + ex - 0.8, -75, 0.7, "#ffffff90");
    }
  }
  g.lineWidth = 2;
  g.strokeStyle = LOOK.brow;
  g.beginPath();
  g.moveTo(4, -85);
  g.quadraticCurveTo(7, -87, 10, -85.5);
  g.moveTo(15, -85.5);
  g.quadraticCurveTo(18, -87, 20.5, -85);
  g.stroke();
  oval(g, 2, -69.5, 4, 2.5, "#f27d5e77");
  oval(g, 20, -69.5, 2.4, 2.2, "#f27d5e66");
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  if (win || o.mode === "up" || o.mode === "groove") {
    curve(
      g,
      [
        [8, -70.5],
        [13, -60, 17.5, -70.5],
      ],
      "#8c2f22",
      INK,
      2.2,
    );
    g.fillStyle = "#fff";
    g.fillRect(10, -70, 6, 1.8);
  } else if (o.mode === "down" || squint) oval(g, 13, -67, 2.6, 3.2, "#8c2f22", INK, 2.2);
  else {
    g.beginPath();
    g.moveTo(9, -69);
    g.quadraticCurveTo(13, -64.8, 17, -69);
    g.stroke();
  }
  // headphones
  g.beginPath();
  g.moveTo(-9, -85);
  g.quadraticCurveTo(-9, -105 - b * 0.4, 7, -104 - b * 0.4);
  g.lineWidth = 8.6;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 4;
  g.strokeStyle = LOOK.band;
  g.stroke();
  g.lineWidth = 1.2;
  g.strokeStyle = "#8fb8ff";
  g.stroke();
  box(g, -14.5, -86.5, 14, 20, 6.5, grad(g, -14, -86, 0, -66, "#ffffff", "#cfd9ee"), INK, lw);
  circ(g, -7.5, -76.5, 3.6, LOOK.band);
  circ(g, -8.4, -77.6, 1.1, "#a9c8ff");
  g.restore();
  if (!win) hand(limb(g, 2, -53, a0, f0, al, al, 9, LOOK.hood[1]));
  g.restore();
}
