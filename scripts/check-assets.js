// Fails if index.html, the styles or data.js point at a local file that isn't in the repo, or if a game is missing something the site needs.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const refs = new Set();

for (const m of read("index.html").matchAll(/(?:src|href)=["']([^"'#]+)["']/g)) if (!/^(https?:|mailto:|data:)/.test(m[1])) refs.add(m[1].split("?")[0]);
for (const m of read("assets/css/styles.css").matchAll(/url\("(\.\.\/[^"]+)"\)/g)) refs.add(path.posix.join("assets/css", m[1]));
for (const m of read("assets/js/data.js").matchAll(/"(assets\/img\/[^"]+\.\w+)"/g)) refs.add(m[1].split("?")[0]);
for (const m of read("assets/js/level.js").matchAll(/"([\w-]+\.(?:png|webp))"/g)) refs.add("assets/img/sprites/" + m[1]);

const missing = [...refs].filter(ref => !fs.existsSync(path.join(root, ref)));
if (missing.length) {
  console.error("Missing files:\n  " + missing.join("\n  "));
  process.exit(1);
}

const { GAMES, STATUS } = vm.runInNewContext(read("assets/js/data.js") + "\n;({ GAMES, STATUS })");
for (const g of GAMES) {
  for (const key of ["id", "zone", "name", "status", "kind", "text", "facts", "made", "cover", "news", "shots", "board"]) if (!g[key]) throw new Error(`${g.name || g.id}: "${key}" is missing`);
  if (!STATUS[g.status]) throw new Error(`${g.name}: unknown status "${g.status}"`);
  for (const [src, caption] of g.shots) if (!src || !caption) throw new Error(`${g.name}: every picture needs a caption`);
}
console.log(`All ${refs.size} local files found, ${GAMES.length} games complete.`);
