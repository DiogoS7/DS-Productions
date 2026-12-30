/* Controls, movement and hitboxes. The game always advances in steps of 1/120 s, so it plays the same on every screen.
   Add ?hitboxes to the address to see every hitbox. */
const stage = $("play"),
  calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const STEP = 1 / 120,
  SPEED = 345,
  JUMP = 960,
  GRAVITY = 2450;

/* The hero has four hitboxes, each as fair as it can be:
   body: what walls stop · feet: narrower, so he never stands on thin air · head: narrower, so he slips past corners
   hurt: well inside the drawing, so a near miss is a miss */
const BODY = 18,
  FEET = 12,
  HEAD = 14,
  TALL = 97,
  HURT = { w: 13, top: 82, foot: 5 };
const H = {
  x: 210,
  y: 0,
  px: 210,
  py: 0,
  vx: 0,
  vy: 0,
  dir: 1,
  ground: 1,
  coyote: 0,
  buffer: 0,
  run: 0,
  squash: 0,
  hurt: 0,
  safe: 210,
  win: 0,
  still: 0,
  sag: 0,
  skid: 0,
  on: null,
};
const K = { l: 0, r: 0, j: 0 };
let score = 0,
  streak = 0,
  streakT = 0,
  near = 0,
  wipe = null,
  pending = null,
  live = true,
  freeze = 0,
  shake = 0,
  done = 0;
let parts = [],
  pops = [],
  flying = [];

/* ---------- controls: keyboard, touch, gamepad ---------- */
const KEYS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", Space: "j", ArrowUp: "j", KeyW: "j" };
const press = (k, v) => {
  if (v && !K[k] && k === "j") H.buffer = 0.13;
  K[k] = v;
  if (v) Sound.wake();
};
const letGo = () => {
  K.l = K.r = K.j = 0;
};
const playing = () => live && !card.open;
const openNear = () => {
  if (near === 4) $("foot").scrollIntoView();
  else if (near) openCard(gameOf(near).id);
};
addEventListener("keydown", e => {
  if (!playing() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.("button,a,input") && (e.code === "Space" || e.code === "Enter")) return;
  const k = KEYS[e.code];
  if (k) {
    e.preventDefault();
    if (!e.repeat) press(k, 1);
  } else if ((e.code === "Enter" || e.code === "KeyE") && near) {
    e.preventDefault();
    openNear();
  } else if (e.code === "KeyM") $("snd").click();
});
addEventListener("keyup", e => {
  if (KEYS[e.code]) press(KEYS[e.code], 0);
});
addEventListener("blur", letGo);
const showPad = () => stage.classList.add("touch");
if (matchMedia("(hover:none) and (pointer:coarse)").matches) showPad();
addEventListener("touchstart", showPad, { once: true, passive: true });
document.querySelectorAll(".pad button").forEach(b => {
  const set = v => e => {
    e.preventDefault();
    press(b.dataset.k, v);
    b.classList.toggle("on", !!v);
  };
  b.onpointerdown = e => {
    b.setPointerCapture(e.pointerId);
    set(1)(e);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = set(0);
  b.oncontextmenu = e => e.preventDefault();
});
const padWas = {};
function gamepad() {
  const p = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  if (!p) return;
  const x = p.axes[0] || 0;
  const now = { l: x < -0.4 || p.buttons[14]?.pressed, r: x > 0.4 || p.buttons[15]?.pressed, j: p.buttons[0]?.pressed, open: p.buttons[2]?.pressed };
  for (const k of ["l", "r", "j"]) if (now[k] !== padWas[k]) press(k, now[k] ? 1 : 0);
  if (now.open && !padWas.open) openNear();
  Object.assign(padWas, now);
}

/* ---------- small effects ---------- */
function burst(x, y, n, colors, { v = 220, g = 700, life = 0.7, size = 7, up = 0.5, round = 0 } = {}) {
  if (calm) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      k = v * (0.3 + Math.random() * 0.7);
    parts.push({
      x,
      y,
      vx: Math.cos(a) * k,
      vy: Math.sin(a) * k - v * up,
      g,
      t: 0,
      life: life * (0.6 + Math.random() * 0.6),
      size: size * (0.5 + Math.random() * 0.8),
      c: colors[i % colors.length],
      r: Math.random() * 6,
      round,
    });
  }
}
function dust(x, y, n, dir = 0) {
  if (calm) return;
  const C = [["#f3e9d2"], ["#ffdf9e"], ["#5fae9e"], ["#8fa8dc"], ["#ffdf9a"]][zoneAt(x)];
  for (let i = 0; i < n; i++)
    parts.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 3,
      vx: dir * (30 + Math.random() * 70) + (Math.random() - 0.5) * 90,
      vy: -20 - Math.random() * 45,
      g: -30,
      t: 0,
      life: 0.32 + Math.random() * 0.25,
      size: 9 + Math.random() * 8,
      c: C[0],
      r: 0,
      round: 1,
      puff: 1,
    });
}
const CONFETTI = ["#ffdf57", "#ff5d73", "#4ade80", "#7ae0ff", "#ffffff"];
function party(text) {
  Sound.play.win();
  H.win = 2.6;
  burst(H.x, H.y - 130, 90, CONFETTI, { v: 520, life: 1.8, size: 9 });
  if (text) pops.push({ x: H.x, y: H.y - 150, t: 0, s: text });
}
function collect(x, y) {
  score++;
  streak = streakT > 0 ? streak + 1 : 0;
  streakT = 1.4;
  Sound.play.coin(streak);
  burst(x, y, 9, ["#ffdf57", "#ffffff", "#ffb01f"], { v: 160, g: 350, life: 0.5, size: 5, round: 1 });
  flying.push({ x: x - cam, y: y + GY - camY, t: 0, n: score });
  if (score === TOTAL) party("Every coin found!");
}

/* ---------- what happens when he hits a block from below, or gets hurt ---------- */
function bump(s) {
  s.b = 1;
  if (s.gives) {
    s.gives = 0;
    pops.push({ x: s.x + 29, y: s.y - 10, t: 0, coin: 1 });
    collect(s.x + 29, s.y - 20);
  } else if (s.t === "life") {
    s.n = s.n > 1 ? s.n - 1 : 40;
    Sound.play.bump();
    pops.push({ x: s.x + 29, y: s.y - 16, t: 0, s: "-1", c: "#ff7a66" });
    burst(s.x + 29, s.y + 58, 10, ["#ff9d2e", "#ff5a3c", "#ffe08a"], { v: 170, g: 500, life: 0.5, size: 5, round: 1 });
  } else if (s.t === "emblem") {
    s.used = 1;
    Sound.play.open();
    burst(s.cx, s.y + 46, 30, ["#ffe08a", "#ffffff", "#ffb01f"], { v: 340, g: 300, life: 0.8 });
    pending = { t: 0.42, z: s.z };
  } else {
    Sound.play.bump();
    dust(H.x, s.y + s.h + 8, 3);
  }
}
function ouch(dir) {
  if (H.hurt > 0) return;
  H.hurt = 1.3;
  H.vx = dir * 330;
  H.vy = -430;
  H.ground = 0;
  shake = 0.25;
  freeze = 0.05;
  Sound.play.hurt();
  burst(H.x, H.y - 50, 10, ["#ffffff", "#ffd23f"], { v: 260, life: 0.4, size: 6 });
}

/* ---------- moving the hero ---------- */
function moveX(dt, dir) {
  let nx = clamp(H.x + H.vx * dt, 30, END - 30);
  for (const s of solids) {
    if (s.one || nx + BODY <= s.x || nx - BODY >= s.x + s.w || H.y - 1 <= s.y || H.y - TALL >= s.y + s.h) continue;
    const left = H.x < s.x + s.w / 2;
    if (H.vy >= 0 && H.y - s.y < 14 && dir === (left ? 1 : -1)) {
      land(s, 0);
      continue;
    } // almost made the jump: help him up
    const edge = left ? s.x - BODY : s.x + s.w + BODY;
    nx += clamp(edge - nx, -4, 4);
    if (H.vx * (left ? 1 : -1) > 0) H.vx = 0;
  }
  H.x = nx;
}
function land(s, hard) {
  H.y = s.y;
  H.on = s;
  H.coyote = 0.1;
  H.ground = 1;
  if (hard) {
    H.squash = Math.min(0.26, H.vy / 3600);
    dust(H.x, s.y, H.vy > 700 ? 9 : 5);
    if (H.vy > 420) Sound.play.land();
    if (s.t === "plank") s.sag = Math.min(9, H.vy / 90);
  }
  H.vy = 0;
  if (s.t === "ground" && H.x > s.x + 60 && H.x < s.x + s.w - 60) H.safe = H.x;
}
function moveY(dt) {
  let ny = H.y + H.vy * dt;
  const was = H.ground;
  H.ground = 0;
  H.on = null;
  if (H.vy >= 0) {
    const late = s => (H.px + FEET > s.x && H.px - FEET < s.x + s.w ? 1 : 11); // reaching a ledge from the side a moment too low still counts
    let floor = null;
    for (const s of solids)
      if (H.x + FEET > s.x && H.x - FEET < s.x + s.w && H.y <= s.y + late(s) && ny >= s.y && (!floor || s.y < floor.y)) floor = s;
    if (floor) {
      land(floor, !was && H.vy > 260);
      return;
    }
    H.y = ny;
    if (was) H.coyote = Math.max(H.coyote, 0.09);
    return;
  }
  let hit = null,
    best = 1e9;
  for (const s of solids)
    if (!s.one && H.x + HEAD > s.x && H.x - HEAD < s.x + s.w && H.y - TALL >= s.y + s.h - 1 && ny - TALL < s.y + s.h) {
      const d = Math.abs(s.x + s.w / 2 - H.x);
      if (d < best) {
        best = d;
        hit = s;
      }
    }
  if (hit) {
    const a = H.x + HEAD - hit.x,
      b = hit.x + hit.w - (H.x - HEAD);
    if (Math.min(a, b) < 9)
      H.x += a < b ? -a : b; // only the corner touched: slide past it
    else {
      ny = hit.y + hit.h + TALL;
      H.vy = 60;
      bump(hit);
    }
  }
  H.y = ny;
}

/* ---------- creatures ---------- */
const hurtBox = () => [H.x - HURT.w, H.y - HURT.top, H.x + HURT.w, H.y - HURT.foot];
const foeBox = f => {
  const x = f.x + f.d * (f.lean || 0);
  return [x - f.hw, -f.top, x + f.hw, 0];
};
const meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const lit = f => LAMPS.some(l => l.on > 0.3 && Math.abs(l.x - f.x) < 290);
function snuffer(f, dt) {
  // runs to the nearest lit lamp and puts it out in 2 seconds, unless he touches it
  if (f.fade) {
    f.fade += dt * 2.2;
    if (f.fade > 4 + 8 * 2.2) {
      f.fade = 0;
      f.x = f.a;
    }
    return;
  }
  const goal = LAMPS.filter(l => l.on && l.x >= f.a && l.x <= f.b).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
  f.eating = 0;
  if (goal) {
    const gap = goal.x + (f.x < goal.x ? -46 : 46) - f.x;
    if (Math.abs(gap) > 4) {
      f.d = Math.sign(gap);
      f.x += f.d * f.speed * dt;
      goal.eat = 0;
    } else {
      f.d = Math.sign(goal.x - f.x);
      f.eating = 1;
      goal.eat += dt;
      if (goal.eat > 2) {
        goal.on = goal.eat = 0;
        Sound.play.out();
        burst(goal.x, -104, 12, ["#8a93b8", "#4a5478"], { v: 90, g: -60, life: 0.9, size: 10, round: 1 });
      }
    }
  } else {
    f.x += f.d * 40 * dt;
    if (f.x < f.a) f.d = 1;
    if (f.x > f.b) f.d = -1;
  }
  if (meet([H.x - BODY, H.y - TALL, H.x + BODY, H.y], foeBox(f))) {
    f.fade = 0.01;
    if (goal) goal.eat = 0;
    Sound.play.stomp();
    burst(f.x, -40, 24, ["#ffd98a", "#fff3cf", "#2a2f55"], { v: 240, g: 300 });
  }
}
function creatures(dt) {
  const fell = H.vy > 60;
  for (const f of FOES) {
    if (f.gone || Math.abs(f.x - H.x) > 1500) continue;
    f.t += dt;
    if (f.dead) {
      f.dead += dt;
      if (f.dead > 0.45) {
        f.gone = 1;
        burst(f.x, -14, 18, ["#ffb347", "#d8dde8", "#ffffff", "#f2832a"], { v: 300 });
      }
      continue;
    }
    if (f.k === "snuffer") {
      snuffer(f, dt);
      continue;
    }
    if (f.stun > 0) f.stun -= dt;
    else {
      f.x += f.d * f.speed * dt;
      if (f.x < f.a) f.d = 1;
      if (f.x > f.b) f.d = -1;
    }
    if (f.k !== "robot" && lit(f)) {
      if (!f.fade) burst(f.x, -50, 26, ["#3a4a80", "#8fa8dc", "#ffd98a"], { v: 120, g: -160, life: 1.1, size: 7 });
      f.fade += dt * 1.4;
      if (f.fade > 1) f.gone = 1;
    }
    if (f.fade > 0.15) continue;
    // coming down on top of it: the landing area is wider than the part that hurts
    if (fell && Math.abs(f.x - H.x) < f.hw + 18 && H.y > -f.top - 10 && H.y - H.vy * dt < -f.top + 24) {
      H.vy = K.j ? -820 : -540;
      H.squash = -0.18;
      shake = 0.16;
      freeze = 0.045;
      if (f.k === "robot") {
        f.dead = 0.01;
        Sound.play.stomp();
        burst(f.x, -36, 10, ["#ffffff", "#ffd23f"], { v: 260, life: 0.35, size: 6 });
      } else {
        f.stun = 0.9;
        Sound.play.spring();
        dust(f.x, -f.top, 6);
      }
    } else if (meet(hurtBox(), foeBox(f))) ouch(H.x < f.x ? -1 : 1);
  }
}

/* ---------- one step of the game ---------- */
function step(dt) {
  T += dt;
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  H.px = H.x;
  H.py = H.y;
  for (const k of ["hurt", "win", "buffer", "coyote", "skid"]) H[k] -= dt;
  streakT -= dt;
  shake = Math.max(0, shake - dt);
  H.squash *= Math.pow(0.0008, dt);
  if (pending && (pending.t -= dt) <= 0) {
    near = pending.z;
    pending = null;
    letGo();
    openNear();
  }
  if (wipe) {
    wipe.t += dt * 2.6;
    if (wipe.t >= 1 && !wipe.done) {
      wipe.done = 1;
      place(wipe.x);
    }
    if (wipe.t >= 2) wipe = null;
  }

  const dir = wipe ? 0 : K.r - K.l;
  if (dir) {
    if (H.ground && H.vx * dir < -110 && H.skid <= 0) {
      H.skid = 0.17;
      dust(H.x + dir * -14, H.y, 6, -dir);
    }
    H.dir = dir;
    H.win = 0;
    H.still = 0;
  } else H.still += dt;
  const want = dir * SPEED,
    rate = H.ground ? (H.vx * dir < 0 ? 3600 : dir ? 2300 : 2700) : 1750;
  H.vx += clamp(want - H.vx, -rate * dt, rate * dt);
  if (H.buffer > 0 && H.coyote > 0) {
    H.vy = -JUMP;
    H.ground = 0;
    H.coyote = H.buffer = 0;
    H.squash = -0.22;
    H.still = 0;
    Sound.play.jump();
    dust(H.x, H.y, 5);
  }
  if (!K.j && H.vy < -380 && H.hurt < 0.9) H.vy = -380; // letting go early makes a smaller jump
  H.vy = Math.min(H.vy + GRAVITY * (Math.abs(H.vy) < 90 && K.j ? 0.72 : 1) * dt, 1000); // a little lighter at the top of a held jump
  moveX(dt, dir);
  moveY(dt);

  const stride = Math.floor(H.run / 67.5);
  H.run += Math.abs(H.vx) * dt;
  if (H.ground && Math.abs(H.vx) > 200 && Math.floor(H.run / 67.5) !== stride) {
    dust(H.x - H.dir * 8, H.y, 1, -H.dir);
    Sound.play.step();
  }
  if (H.y > 420) {
    Sound.play.hurt();
    burst(H.x, 60, 22, zoneAt(H.x) === 2 ? ["#ffb52e", "#ff6a1a"] : ["#ffffff", "#8fd3f7"], { v: 420, up: 1 });
    H.x = H.px = H.safe;
    H.y = H.py = -220;
    H.vx = H.vy = 0;
    H.hurt = 1.2;
  }
  for (const s of solids) {
    s.b = Math.max(0, s.b - dt * 4.5);
    if (s.one) s.sag += ((H.on === s ? 3.5 : 0) - s.sag) * Math.min(1, dt * 12);
  }
  H.sag = H.on?.sag || 0;

  for (const q of COINS) {
    if (q.got) continue;
    const dx = clamp(q.x, H.x - BODY, H.x + BODY) - q.x,
      dy = clamp(q.y, H.y - TALL, H.y) - q.y,
      d = Math.hypot(dx, dy);
    if (d < 17) {
      q.got = 1;
      collect(q.x, q.y);
    } else if (d < 62) {
      const v = (300 * dt) / d;
      q.x += dx * v;
      q.y += dy * v;
    } // close coins come to him
  }
  for (const l of LAMPS) {
    if (!l.on && Math.abs(l.x - H.x) < 60 && H.y > -150 && !FOES.some(f => f.eating && Math.abs(f.x - l.x) < 60)) {
      l.on = 0.01;
      Sound.play.lamp();
      burst(l.x, -104, 18, ["#ffe3a0", "#ffb84f", "#ffffff"], { v: 170, g: 60, life: 0.9, size: 5, round: 1 });
    }
    if (l.on) l.on = Math.min(1, l.on + dt * 1.8);
  }
  creatures(dt);
  for (const p of parts) {
    p.t += dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  parts = parts.filter(p => p.t < p.life);
  for (const p of pops) p.t += dt;
  pops = pops.filter(p => p.t < 1.2);
  if (H.x > 9320 && !done) {
    done = 1;
    party();
  }

  let n = 0;
  for (const b of BOARDS) {
    const at = H.x > b.x - 60 && H.x < b.x + b.w + 60;
    if (at) n = b.z;
    b.close += ((at ? 1 : 0) - b.close) * Math.min(1, dt * 7);
    if (b.x < cam + W - 60 && b.x + b.w > cam) b.in = Math.min(1, b.in + dt * 1.7);
  }
  for (const e of EMBLEMS) if (Math.abs(e.cx - H.x) < 130) n = e.z;
  if (n !== near) {
    near = n;
    const o = $("open");
    o.hidden = !n;
    if (n) o.innerHTML = (n === 4 ? "Say hello" : `Open ${gameOf(n).name}`) + " <small>E</small>";
  }
  moveCamera(dt);
}
