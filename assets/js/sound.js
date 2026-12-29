/* Every sound is made in code. The choice of on or off is remembered in this browser. */
const Sound = (() => {
  let ac = null,
    on = true;
  try {
    on = localStorage.getItem("ds-sound") !== "0";
  } catch (e) {
    /* storage is blocked: start with sound on */
  }
  const wake = () => {
    if (!ac && on)
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        /* no audio here */
      }
    if (ac && ac.state === "suspended") ac.resume();
  };
  const tone = (from, to, len, type, vol, at = 0) => {
    if (!ac || !on) return;
    const t = ac.currentTime + at,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + len);
  };
  const tune = (notes, gap, len, vol) => notes.forEach((f, i) => tone(f, f, len, "triangle", vol, i * gap));
  const play = {
    jump: () => tone(260, 560, 0.16, "triangle", 0.1),
    land: () => tone(150, 70, 0.08, "sine", 0.09),
    step: () => tone(210, 140, 0.03, "sine", 0.02),
    coin: n => {
      const k = 1 + Math.min(n, 8) * 0.06;
      tone(740 * k, 740 * k, 0.07, "triangle", 0.1);
      tone(1110 * k, 1110 * k, 0.16, "triangle", 0.1, 0.07);
    },
    bump: () => tone(170, 90, 0.12, "square", 0.04),
    open: () => tune([523, 659, 784, 1047], 0.07, 0.2, 0.09),
    stomp: () => {
      tone(420, 110, 0.16, "square", 0.05);
      tone(90, 50, 0.18, "sine", 0.12);
    },
    spring: () => tone(300, 620, 0.14, "sine", 0.1),
    hurt: () => tone(220, 80, 0.3, "sawtooth", 0.05),
    lamp: () => {
      tone(330, 660, 0.3, "sine", 0.1);
      tone(990, 990, 0.35, "sine", 0.04, 0.1);
    },
    out: () => tone(400, 90, 0.4, "sine", 0.08),
    win: () => tune([523, 659, 784, 1047, 1319, 1568], 0.1, 0.3, 0.1),
  };
  return {
    play,
    wake,
    get on() {
      return on;
    },
    toggle() {
      on = !on;
      wake();
      try {
        localStorage.setItem("ds-sound", on ? "1" : "0");
      } catch (e) {
        /* not saved */
      }
      return on;
    },
  };
})();
