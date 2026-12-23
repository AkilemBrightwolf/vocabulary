/**
 * Décor : forêt dans la brume, dessinée sur un canvas aux couleurs du thème clair ou sombre.
 */
import { $ } from "./dom.js";
import { seededRandom } from "./hasard.js";

function isDark() {
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

function withAlpha(c, a) {
  const m = String(c).match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(",").map((x) => parseFloat(x));
    return `rgba(${p[0]},${p[1]},${p[2]},${a})`;
  }
  if (/^#([0-9a-f]{6})$/i.test(c)) {
    const n = parseInt(c.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  return `rgba(0,0,0,${a})`;
}

function drawFir(g, x, y, h) {
  const w = h * 0.44;
  g.beginPath();
  g.rect(x - h * 0.025, y - h * 0.14, h * 0.05, h * 0.16);
  for (let t = 0; t < 4; t++) {
    const ty = y - h * 0.1 - t * h * 0.2,
      tw = w * (1 - t * 0.2);
    g.moveTo(x - tw / 2, ty);
    g.lineTo(x, ty - h * 0.36);
    g.lineTo(x + tw / 2, ty);
  }
  g.fill();
}

/** Dessine le paysage : ciel, étoiles la nuit, quatre plans de relief, sapins et brume. */
export function drawScene() {
  const c = $("#scene"),
    W = window.innerWidth,
    H = window.innerHeight,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(W * dpr);
  c.height = Math.round(H * dpr);
  const g = c.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cs = getComputedStyle(document.documentElement),
    v = (n) => cs.getPropertyValue(n).trim(),
    dark = isDark(),
    R = seededRandom(20261018);
  let gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, v("--sky-top"));
  gr.addColorStop(0.6, v("--sky-low"));
  gr.addColorStop(1, v("--sky-low"));
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (dark) {
    const n = Math.round((W * H) / 7000);
    for (let i = 0; i < n; i++) {
      const x = R() * W,
        y = R() * H * 0.46,
        s = R() < 0.08 ? 1.6 : 1;
      g.fillStyle = `rgba(225,238,236,${((0.12 + R() * 0.5) * (1 - y / (H * 0.5))).toFixed(3)})`;
      g.fillRect(x, y, s, s);
    }
  }
  const glow = v("--glow"),
    gx = dark ? W * 0.08 : W * 0.84,
    gy = dark ? H * 0.92 : H * 0.15,
    rg = g.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * 0.75);
  rg.addColorStop(0, glow);
  rg.addColorStop(1, withAlpha(glow, 0));
  g.fillStyle = rg;
  g.fillRect(0, 0, W, H);
  const fog = v("--fog"),
    sc = H / 820;
  [
    ["--r1", 0.55, 0.07, 0],
    ["--r2", 0.64, 0.07, 0],
    ["--r3", 0.745, 0.06, 1],
    ["--r4", 0.865, 0.05, 2],
  ].forEach(([tok, yb, am, tr], i) => {
    const base = H * yb,
      amp = H * am,
      p1 = R() * 6.28,
      p2 = R() * 6.28,
      p3 = R() * 6.28;
    const yAt = (x) =>
      base -
      amp *
        (0.55 * Math.sin((x / W) * 3.2 + p1) + 0.3 * Math.sin((x / W) * 7.7 + p2) + 0.15 * Math.sin((x / W) * 19 + p3));
    g.fillStyle = v(tok);
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, yAt(x));
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    if (tr) {
      const step = tr === 2 ? 12 : 18;
      for (let x = -10; x < W + 10; x += step * (0.55 + R() * 0.9)) {
        const h = (tr === 2 ? 44 + R() * 82 : 18 + R() * 34) * sc;
        drawFir(g, x, yAt(x) + 3, h);
      }
    }
    if (i < 3) {
      const top = base - amp * 0.5,
        bot = base + H * 0.1,
        fg = g.createLinearGradient(0, top, 0, bot);
      fg.addColorStop(0, withAlpha(fog, 0));
      fg.addColorStop(0.55, fog);
      fg.addColorStop(1, withAlpha(fog, 0));
      g.fillStyle = fg;
      g.fillRect(0, top, W, bot - top);
    }
  });
}

export function bindScene() {
  let rT;
  window.addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(drawScene, 150);
  });
  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => setTimeout(drawScene, 30));
  } catch (e) {}
}
