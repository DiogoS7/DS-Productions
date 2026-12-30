/* The level: where everything stands. x grows to the right, the ground is y = 0 and up is negative. */
const gameOf = z => GAMES.find(g => g.zone === z);
const loadImg = src => {
  const i = new Image();
  i.src = src;
  return i;
};
const IM = Object.fromEntries(
  [
    "caio.png",
    "walker.png",
    "snuffer.png",
    "thrower.png",
    "goncalo.webp",
    "espadinha.webp",
    "matilde.webp",
    "bruno.webp",
    "rodrigo.webp",
    "rafael.webp",
  ].map(f => [f.split(".")[0], loadImg("assets/img/sprites/" + f)]),
);

const Z = [0, 1500, 3500, 5500, 8300],
  END = 9600; // where each zone starts
const ZONES = ["Start", ...[1, 2, 3].map(z => gameOf(z).name), "Next"];
const STOPS = [210, 2060, 4680, 6210, 8600]; // where the map at the top takes you
const zoneAt = x => {
  let i = 4;
  while (i && x < Z[i]) i--;
  return i;
};

/* ---------- solid things: b = bump animation, one = can be jumped through from below ---------- */
const GROUND = [
  [-600, 1190],
  [1310, 3400],
  [3500, 4020],
  [4300, 5400],
  [5500, 10400],
]; // with gaps between
const solids = GROUND.map(([a, b]) => ({ t: "ground", x: a, y: 0, w: b - a, h: 900, b: 0 }));
const add = (t, x, y, w, h, o) => solids.push({ t, x, y, w, h, b: 0, ...o });
const coinBlock = x => add("tile", x, -226, 58, 58, { gives: 1 });
const wall = (x, n) => {
  for (let i = 1; i <= n; i++) add("tile", x, -58 * i, 58, 58);
};
const crates = (x, n) => {
  for (let i = 1; i <= n; i++) add("crate", x, -64 * i, 64, 64);
};
const shelf = (x, y, w, z) => add("plank", x, y, w, 20, { one: 1, z, sag: 0 });
[760, 818, 876, 8440, 8498].forEach(coinBlock);
wall(1010, 1);
wall(1068, 2);
wall(8880, 1);
crates(1660, 1);
crates(2700, 1);
crates(2764, 2);
[3640, 3700, 3760].forEach((x, i) => add("life", x, -226, 58, 58, { n: 40, i }));
[
  [2890, -210, 170, 1],
  [4060, -70, 84, 2],
  [4185, -120, 84, 2],
  [5920, -150, 150, 3],
  [7625, -150, 130, 3],
  [7880, -140, 130, 3],
  [8030, -240, 130, 3],
].forEach(a => shelf(...a));
const EMBLEMS = [
  [1, 2560, "bolt"],
  [2, 5130, "eye"],
  [3, 6790, "lamp"],
  [4, 9170, "mail"],
].map(([z, cx, icon]) => ({ z, cx, icon }));
for (const e of EMBLEMS) add("emblem", e.cx - 46, -276, 92, 92, e);

/* ---------- boards, lamps, coins ---------- */
const BOARDS = [
  [1, 1980, -362, 430, 226],
  [2, 4530, -360, 500, 229],
  [3, 6130, -362, 430, 226],
  [3, 7060, -362, 430, 226, 1],
].map(([z, x, y, w, h, two]) => ({ z, x, y, w, h, two, in: 0, close: 0, pics: (two ? gameOf(z).concept : gameOf(z).board).map(loadImg) }));
const LAMPS = [5640, 6090, 6660, 7010, 7580, 7820, 8220].map(x => ({ x, on: 0, eat: 0 }));
const COINS = [
  [505, -60],
  [560, -60],
  [1250, -190],
  [1692, -130],
  [2796, -200],
  [2930, -260],
  [2975, -260],
  [3020, -260],
  [3450, -170],
  [4102, -130],
  [4227, -180],
  [5960, -200],
  [6030, -200],
  [7200, -60],
  [7260, -60],
  [7660, -200],
  [7720, -200],
  [7945, -190],
  [8095, -290],
  [8360, -60],
  [8909, -130],
  [9440, -60],
  [9500, -60],
].map(([x, y]) => ({ x, y }));
const TOTAL = COINS.length + solids.filter(s => s.gives).length;

/* ---------- creatures. hw = half width and top = height of the part that hurts, measured from the drawings ---------- */
const KIND = {
  robot: { speed: 62, hw: 29, top: 42 }, // the key and the tips of the cog don't count
  walker: { speed: 44, hw: 38, top: 76, lean: 7 }, // lean: its body hangs forward
  thrower: { speed: 0, hw: 19, top: 74 },
  snuffer: { speed: 105, hw: 40, top: 80 }, // harmless: touching it is how you save a lamp, so its area is generous
};
const FOES = [
  ["robot", 2980, 2860, 3330],
  ["robot", 3240, 2860, 3330],
  ["walker", 5850, 5760, 6000],
  ["walker", 8030, 7930, 8130],
  ["thrower", 6420, 6420, 6420],
  ["thrower", 7690, 7690, 7690],
  ["snuffer", 7300, 6900, 8000],
].map(([k, x, a, b]) => ({ k, x, a, b, d: -1, t: rnd(x) * 3, dead: 0, stun: 0, fade: 0, ...KIND[k] }));

/* ---------- decoration ---------- */
const PROPS = [
  ["post", 40],
  ["pot", 690],
  ["bench", 720],
  ["pot", 838],
  ["post", 980],
  ["boat", 1400],
  ["pot", 1176],
  ["flag", 1880],
  ["cone", 1580],
  ["cone", 1612],
  ["flag", 2520],
  ["cone", 2470],
  ["flag", 3090],
  ["cone", 3375],
  ["crystal", 3545],
  ["torch", 3600],
  ["torch", 3860],
  ["crystal", 3985],
  ["crystal", 4335],
  ["torch", 4420],
  ["crystal", 5075],
  ["torch", 5240],
  ["crystal", 5320],
  ["crystal", 5372],
  ["tree", 8400],
  ["tree", 8980],
  ["tree", 9390],
  ...Array.from({ length: 22 }, (_, i) => ["grass", 8325 + i * 61 + rnd(i) * 26]),
];
const FRIENDS = [
  ["goncalo", 1840, 104, 0],
  ["rafael", 2470, 104, 1],
  ["espadinha", 2650, 122, 1],
  ["matilde", 3180, 104, 1],
  ["bruno", 3368, 124, 1],
]; // name, x, height, faces left
