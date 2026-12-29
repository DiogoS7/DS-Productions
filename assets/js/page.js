/* The list of games, the footer and the card that opens for each game. All words come from data.js. */
const $ = i => document.getElementById(i);
const SKIN = {
  // colours of each game's band and card: ground, text, badge, badge text
  1: "--a:#3b2bd6;--t:#fff;--b:#ffd23f;--bt:#241203",
  2: "--a:#1a0d08;--t:#ffeeda;--b:#ff9d2e;--bt:#231003",
  3: "--a:#18264d;--t:#eaf0ff;--b:#ffc06a;--bt:#23150a",
};
const news = g => (g.news ? `<p class="nw"><b>Latest</b> ${g.news}</p>` : "");
const linkBtn = g => (g.link ? `<a class="btn main" href="${g.link.url}" target="_blank" rel="noopener">${g.link.label}</a>` : "");
$("games").innerHTML = GAMES.map(
  g => `<article class="g" id="${g.id}" style="${SKIN[g.zone]}"><div>
  <div class="pics"><button class="pic" data-open="${g.id}" aria-label="See pictures of ${g.name}"><img src="${g.cover}" alt="" loading="lazy" width="1200" height="675"></button><div class="strip">${g.shots
    .map((s, i) => [s, i + 1])
    .filter(([s]) => s[0] !== g.cover)
    .slice(0, 4)
    .map(
      ([s, i]) =>
        `<button data-open="${g.id}" data-at="${i}" aria-label="${s[1]}"><img src="${s[0]}" alt="" loading="lazy" width="320" height="180"></button>`,
    )
    .join("")}</div></div>
  <div><span class="st">${STATUS[g.status]}</span><h2>${g.name}</h2><p class="k">${g.kind}</p><p>${g.text}</p>${news(g)}
  <div class="act">${linkBtn(g)}<button class="btn" data-open="${g.id}">Pictures and details</button></div></div></div></article>`,
).join("");
$("foot").innerHTML =
  `<div><div><h2>${STUDIO.name}</h2><p>${STUDIO.by}</p></div><div class="act">${STUDIO.links.map(l => `<a class="btn" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`).join("")}</div></div>`;
const card = $("card"),
  X = `<button class="x" data-x aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button>`;
function openCard(id, from) {
  const g = GAMES.find(x => x.id === id);
  if (!g || card.open) return;
  const S = g.shots.some(s => s[0] === g.cover) ? g.shots : [[g.cover, g.name], ...g.shots],
    own = S === g.shots;
  card.style.cssText = SKIN[g.zone];
  card.innerHTML =
    X +
    `<div class="cd"><div class="big"><figure><button class="pz" data-zoom aria-label="See the picture larger"><img id="bi" alt=""></button><figcaption id="bc" aria-live="polite"></figcaption></figure><div class="th">${S.map((s, i) => `<button data-s="${i}" aria-label="${s[1]}"><img src="${s[0]}" alt=""></button>`).join("")}</div></div>
  <div class="inf"><span class="st">${STATUS[g.status]}</span><h2 id="ct">${g.name}</h2><p class="k">${g.kind}</p><p>${g.text}</p><ul>${g.facts.map(f => `<li>${f}</li>`).join("")}</ul>${news(g)}<p class="mk">Made with ${g.made}</p><div class="act">${linkBtn(g)}</div></div></div>`;
  let at = 0;
  const show = i => {
    at = (i + S.length) % S.length;
    $("bi").src = S[at][0];
    $("bi").alt = S[at][1];
    $("bc").textContent = S[at][1];
    card.querySelectorAll("[data-s]").forEach((b, k) => {
      b.setAttribute("aria-pressed", k === at);
      if (k === at) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 90;
    });
  };
  card.onclick = e => {
    if (e.target === card || e.target.closest("[data-x]")) card.close();
    const b = e.target.closest("[data-s]");
    if (b) show(+b.dataset.s);
    if (e.target.closest("[data-zoom]")) {
      $("zoom").innerHTML = X + `<img src="${S[at][0]}" alt="${S[at][1]}">`;
      $("zoom").showModal();
    }
  };
  card.onkeydown = e => {
    if (e.key === "ArrowRight") show(at + 1);
    if (e.key === "ArrowLeft") show(at - 1);
  };
  let tx = null;
  const fig = card.querySelector("figure");
  fig.ontouchstart = e => (tx = e.touches[0].clientX);
  fig.ontouchend = e => {
    const d = e.changedTouches[0].clientX - tx;
    if (Math.abs(d) > 45) show(at + (d < 0 ? 1 : -1));
  };
  show(from ? from - (own ? 1 : 0) : own ? 0 : 1);
  card.showModal();
  card.scrollTop = 0;
}
$("zoom").onclick = () => $("zoom").close();
document.addEventListener("click", e => {
  const b = e.target.closest("[data-open]");
  if (b) openCard(b.dataset.open, +b.dataset.at || 0);
});
