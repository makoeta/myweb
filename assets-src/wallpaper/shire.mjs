// Draws the desktop wallpaper: a sunny, hobbit-ish landscape as 480×270 pixel
// art. No dependencies, deterministic output.
//
//   node assets-src/wallpaper/shire.mjs [out.png] [scale]
//
// Default output is public/wallpaper-shire.png at scale 1 (the CSS scales it).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";

const W = 480;
const H = 270;
const buf = new Int32Array(W * H);

// ── helpers ────────────────────────────────────────────────────────────────
const hex = (s) => parseInt(s, 16);
const ramp = (s) => s.split(" ").map(hex);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

let seed = 1937; // the year The Hobbit came out
const rnd = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const range = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const hash = (x, y) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
};
// smooth value noise
const noise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(x - xi), v = s(y - yi);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(hash(xi, yi), hash(xi + 1, yi), u),
    l(hash(xi, yi + 1), hash(xi + 1, yi + 1), u),
    v
  );
};

const px = (x, y, c) => {
  x = Math.round(x);
  y = Math.round(y);
  if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c;
};
const rect = (x, y, w, h, c) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
};
const line = (x0, y0, x1, y1, c) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
};

// ordered dithering between neighbouring ramp colours
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const shade = (colors, t, x, y, strength = 1) => {
  const v = clamp(t) * (colors.length - 1);
  const d = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * strength + 0.5;
  return colors[clamp(Math.floor(v + d), 0, colors.length - 1)];
};

// light comes from the sun, upper right
const LIGHT = [0.5, -0.68, 0.54];
const lit = (nx, ny) =>
  nx * LIGHT[0] + ny * LIGHT[1] + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * LIGHT[2];

// ── palettes (dark → light) ────────────────────────────────────────────────
const SKY = ramp("4fa9e6 6bbcee 8bcef3 aadef5 c8ebf3 e4f4e6 fbf3cd");
const CLOUD = ramp("a9c9e6 c4dcf0 dfeef7 f5fafa ffffff");
const PEAK = ramp("86acd0 9dc0dc b4d2e6 cbe2ee");
const HAZE = ramp("7fb5b0 93c6b2 a9d6b4 c0e3b8");
const FAR = ramp("5d9f74 74b577 8fc97c aedb85 cbe996");
const MID = ramp("3f8750 539d50 6cb453 8bc95a aedb68 cfea82");
const NEAR = ramp("2b6b3f 3a8143 4f9a46 69b24b 8ac853 b0db64");
const FRONT = ramp("1f5535 2b6b3a 3b823f 529a44 70b34b 95ca58");
const LEAF = ramp("1f4f35 2d6a3c 3f8542 5aa148 7dbb50 a8d55f");
const WATER = ramp("3f8fc4 58a8d6 7cc2e4 a6dcef d8f3f5");
const PATH = ramp("b98d55 d1a868 e4c485 f2dca4");
const STONE = ramp("6f6a68 8f8a84 aca79d c9c4b6 e2decf");
const WOOD = ramp("4a2e20 6b4429 8c5d35 ae7c48");
const INK = hex("2b2420");

// ── scenery primitives ─────────────────────────────────────────────────────
// a hill: the visible top of an ellipsoid, shaded like a ball of grass
function mound(cx, cy, rx, ry, colors, { grass = 0.16, scale = 9, rim = true } = {}) {
  for (let x = Math.max(0, Math.ceil(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) {
    const nx = (x - cx) / rx;
    const top = Math.round(cy - ry * Math.sqrt(1 - nx * nx) + (noise(x / 3, cy) - 0.5) * 1.6 * (grass > 0.1));
    for (let y = Math.max(0, top); y < H; y++) {
      const ny = clamp((y - cy) / ry, -1, 0.15);
      let t = 0.3 + 0.62 * lit(nx * 0.9, ny * 0.9);
      t += (noise(x / scale, y / (scale * 0.45)) - 0.5) * grass * 2;
      if (rim && y - top < 1) t += 0.2;
      px(x, y, shade(colors, t, x, y, 0.8));
    }
  }
}

const tuft = (x, y, dark, light) => {
  px(x, y, dark);
  px(x - 1, y - 1, light);
  px(x + 1, y - 1, light);
  px(x, y - 1, dark);
};

// a puff of foliage or cloud made of shaded balls
function blobs(list, colors, { speckle = 0, flat = Infinity, bias = 0 } = {}) {
  const minX = Math.floor(Math.min(...list.map((b) => b[0] - b[2])));
  const maxX = Math.ceil(Math.max(...list.map((b) => b[0] + b[2])));
  const minY = Math.floor(Math.min(...list.map((b) => b[1] - b[2])));
  const maxY = Math.ceil(Math.max(...list.map((b) => b[1] + b[2])));
  const midY = (minY + maxY) / 2;
  for (let y = minY; y <= Math.min(maxY, flat); y++)
    for (let x = minX; x <= maxX; x++) {
      let best = -1, t = 0;
      for (const [bx, by, r] of list) {
        const nx = (x - bx) / r, ny = (y - by) / r;
        const z = 1 - nx * nx - ny * ny;
        if (z <= 0) continue;
        const depth = Math.sqrt(z) * r + by * 0.25;
        if (depth > best) {
          best = depth;
          t = 0.36 + 0.5 * lit(nx, ny) - ((y - midY) / (maxY - minY)) * 0.45;
        }
      }
      if (best < 0) continue;
      t += bias + (hash(x, y) - 0.5) * speckle;
      px(x, y, shade(colors, t, x, y, 0.7));
    }
}

const cloud = (x, y, s) =>
  blobs(
    [[-22, 1, 6], [-14, -3, 9], [-3, -8, 12], [9, -5, 10], [19, -1, 7], [27, 2, 5], [2, 0, 10]]
      .map(([a, b, r]) => [x + a * s, y + b * s, r * s]),
    CLOUD,
    { flat: Math.round(y + 4 * s), bias: 0.16 }
  );

function tree(x, y, s, colors = LEAF) {
  const h = Math.max(2, Math.round(4 * s));
  rect(x - Math.floor(s / 2), y - h, Math.max(1, Math.round(1.4 * s)), h + 1, WOOD[1]);
  blobs(
    [[-3.2, -6, 3], [3, -6, 3.2], [0, -9, 3.8], [0, -5.5, 3.4]].map(([a, b, r]) => [x + a * s, y + b * s, r * s]),
    colors,
    { speckle: 0.22 }
  );
}

const bush = (x, y, r, colors = LEAF) =>
  blobs([[x - r, y, r * 0.8], [x, y - r * 0.4, r], [x + r, y, r * 0.8]], colors, { speckle: 0.25, flat: y + 1, bias: 0.14 });

const FLOWERS = ramp("ffffff ffe14d ff8fb1 f2545b b98cf0 ffb347");
const flower = (x, y, c = pick(FLOWERS)) => {
  px(x, y + 1, LEAF[1]);
  px(x, y, c);
};
// a bigger one for the foreground
const daisy = (x, y, c) => {
  line(x, y + 2, x, y + 5, LEAF[1]);
  px(x + 1, y + 4, LEAF[4]);
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + a, y + b, c);
  px(x, y, c === FLOWERS[1] ? FLOWERS[5] : FLOWERS[1]);
};

// winding ribbon through [x, y, halfWidth] points, filled row by row
function ribbon(points, paint) {
  for (let i = 0; i < points.length - 1; i++) {
    const p = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    const cr = (k, t) =>
      0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t +
        (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t +
        (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t ** 3);
    for (let t = 0; t <= 1; t += 0.01) {
      const y = Math.round(cr(1, t)), w = cr(2, t), x0 = cr(0, t);
      for (let x = Math.round(x0 - w); x <= Math.round(x0 + w); x++) paint(x, y, (x - x0) / Math.max(w, 1));
    }
  }
}
const pathPaint = (x, y, u) => {
  if (Math.abs(u) > 0.8 && hash(x, y) > 0.6) return;
  px(x, y, shade(PATH, 0.62 + u * 0.3 + (hash(x >> 1, y) - 0.5) * 0.5, x, y, 0.6));
};

function smoke(x, y, n) {
  for (let i = 0; i < n; i++) {
    const r = 1 + i * 0.42;
    blobs([[x + Math.sin(i * 0.9) * 1.6 - i * 1.5, y - i * 3.6, r]], CLOUD, { bias: 0.12 });
  }
}

function chimney(x, y, h = 9) {
  rect(x, y - h, 5, h, STONE[2]);
  rect(x + 3, y - h, 2, h, STONE[3]);
  rect(x, y - h, 1, h, STONE[1]);
  for (let j = 2; j < h; j += 3) px(x + 1 + (j % 2), y - h + j, STONE[1]);
  rect(x - 1, y - h, 7, 2, hex("a4553c"));
  rect(x - 1, y - h, 7, 1, hex("c8724e"));
}

const PANE = ramp("f2b84b ffd970 fff0a8");
function roundWindow(cx, cy, r) {
  for (let y = -r - 1; y <= r + 1; y++)
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 1.2) continue;
      if (d > r) px(cx + x, cy + y, WOOD[y < 0 ? 3 : 1]);
      else if (x === 0 || y === 0) px(cx + x, cy + y, WOOD[1]);
      else px(cx + x, cy + y, PANE[x - y > 1 ? 2 : x - y < -1 ? 0 : 1]);
    }
}

// a hobbit hole: stone front let into the hill, turf brow, round door
function hobbitHole(cx, base, r, door, { windows = [[-1, 0]], width = 2.6 } = {}) {
  const DOOR = ramp(door);
  const hw = Math.round(r * width), hh = Math.round(r * 2.35);
  const PLASTER = ramp("cdb383 e2cd9c f1e2b8 fbf2d2");
  const archY = (x) => base - hh * Math.pow(1 - Math.pow(Math.abs(x) / (hw + 0.5), 2.6), 0.5);
  for (let x = -hw; x <= hw; x++) {
    const top = Math.round(archY(x));
    for (let y = top; y <= base; y++) {
      const t = 0.62 + (x / hw) * 0.22 - (y - top < 3 ? 0.5 : 0) + (hash(cx + x, y) - 0.5) * 0.16;
      px(cx + x, y, shade(PLASTER, t, x & 3, y, 0.7));
    }
    // fieldstone footing
    for (let y = Math.max(top, base - 3); y <= base; y++)
      px(cx + x, y, STONE[(x + (y & 2) * 2 + 64) % 5 === 0 ? 1 : 2 + (hash(x >> 2, y >> 1) > 0.5)]);
    // turf brow hanging over the front
    const drip = Math.round(hash(cx + x, 7) * 2);
    for (let k = -3; k <= drip; k++) px(cx + x, top + k, LEAF[clamp(4 - k - (x < 0), 1, 5)]);
  }
  for (const [side, dy] of windows)
    roundWindow(cx + Math.round(side * r * 1.75), base - Math.round(r * 0.95) + dy, Math.max(2, Math.round(r * 0.36)));

  // door, with a brick ring around it
  const cy = base - r;
  for (let y = -r - 2; y <= r; y++)
    for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 1.9) continue;
      let c;
      if (d > r - 0.2) {
        const a = Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * r * 4);
        c = a % 2 ? hex("b5653f") : hex("d58a58");
      } else if (d > r - 1.3) c = WOOD[0];
      else c = (x + 64) % 3 === 0 ? DOOR[0] : DOOR[x + -y > r * 0.35 ? 2 : 1];
      px(cx + x, cy + y, c);
    }
  // the brass knob sits in the exact middle, as it should
  px(cx, cy, hex("ffe58a"));
  px(cx + 1, cy, hex("e0a52e"));
  px(cx, cy + 1, hex("e0a52e"));
  rect(cx - r + 1, base + 1, r * 2 - 1, 1, STONE[4]);
  rect(cx - r, base + 2, r * 2 + 1, 1, STONE[2]);
}

function fence(x0, y0, x1, y1) {
  const n = x1 - x0;
  const yAt = (x) => Math.round(y0 + ((y1 - y0) * (x - x0)) / n + Math.sin((x - x0) / 14) * 1.5);
  for (let x = x0; x <= x1; x++) {
    const y = yAt(x);
    px(x, y - 4, hex("e9dcc0"));
    px(x, y - 2, hex("c9b48c"));
    if ((x - x0) % 4 === 0) {
      rect(x, y - 6, 1, 7, hex("fff8e4"));
      px(x + 1, y, FRONT[0]);
    }
  }
}

// ── the picture, back to front ─────────────────────────────────────────────
// sky
for (let y = 0; y < 170; y++)
  for (let x = 0; x < W; x++) {
    const glow = clamp(1 - Math.hypot(x - 398, (y - 44) * 1.1) / 120) ** 2 * 0.55;
    px(x, y, shade(SKY, y / 150 + glow, x, y));
  }
// sun
for (let y = -15; y <= 15; y++)
  for (let x = -15; x <= 15; x++) {
    const d = Math.hypot(x, y);
    if (d < 11.5) px(398 + x, 44 + y, hex(d < 9.5 ? "fffbe0" : "ffe98a"));
    else if (d < 15 && (x + y) % 2 === 0) px(398 + x, 44 + y, hex("ffeea6"));
  }

cloud(64, 40, 1.15);
cloud(212, 26, 0.8);
cloud(300, 66, 1);
cloud(448, 82, 0.8);
cloud(158, 78, 0.55);
cloud(12, 88, 0.6);
cloud(354, 22, 0.4);

// hazy mountains, a bit of snow on top
// [summit x, summit y, half width, snow depth]; sunlit right face, shaded left
for (const [mx, my, w, snow] of [
  [196, 118, 46, 0], [384, 119, 52, 0], [228, 108, 40, 7], [346, 110, 46, 6],
  [306, 102, 44, 10], [268, 92, 50, 15], [246, 121, 30, 0], [326, 123, 32, 0], [160, 130, 36, 0],
]) {
  for (let y = my; y < 160; y++) {
    const d = y - my;
    const half = (d * w) / 42;
    const jag = (k) => (noise(y / 3, mx + k) - 0.5) * Math.min(6, d * 0.7);
    const ridge = mx + Math.sin(d / 6 + mx) * Math.min(4, d * 0.25) + jag(5);
    const left = Math.round(mx - half + jag(1)), right = Math.round(mx + half + jag(2));
    for (let x = left; x <= right; x++) {
      const sunny = x >= ridge;
      const gully = noise((x - mx) / 5 + (sunny ? -d : d) / 7, d / 14 + mx) > 0.64;
      const white = d < snow + (noise(x / 2.5, mx) - 0.5) * 9;
      const t = (sunny ? 0.72 : 0.18) + (gully ? (sunny ? -0.3 : 0.25) : 0) + d / 110;
      px(x, y, white ? CLOUD[sunny ? 4 : 1] : shade(PEAK, t, x, y, 0.7));
    }
  }
}

// far downs
mound(60, 196, 190, 66, HAZE, { grass: 0.05 });
mound(250, 200, 150, 58, HAZE, { grass: 0.05 });
mound(440, 196, 150, 66, HAZE, { grass: 0.05 });
for (let i = 0; i < 26; i++) {
  const x = range(190, 478);
  px(x, 146 + noise(x / 20, 1) * 5, HAZE[0]);
  px(x + 1, 146 + noise(x / 20, 1) * 5, HAZE[0]);
}
mound(330, 206, 120, 58, FAR, { grass: 0.08 });
mound(480, 212, 130, 72, FAR, { grass: 0.08 });
mound(205, 214, 130, 62, FAR, { grass: 0.08 });

// patchwork fields on the far hills, following the slope
const field = (x0, y0, w, h, slope, colors) => {
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      const yy = Math.round(y0 + y + x * slope);
      px(x0 + x + Math.round(y * 0.5), yy, colors[(x + y) % 3 === 0 ? 0 : 1]);
    }
  for (let x = -1; x <= w; x++) px(x0 + x, Math.round(y0 - 1 + x * slope), FAR[0]);
  for (let y = 0; y < h; y++) px(x0 + w + Math.round(y * 0.5), Math.round(y0 + y + w * slope), FAR[0]);
};
const WHEAT = ramp("e3c25c f3dc83"), YOUNG = ramp("9fd06b b9e07c"), RAPE = ramp("f0d63e fbe96a");
field(300, 156, 24, 8, -0.1, WHEAT);
field(327, 153, 20, 8, 0.05, YOUNG);
field(350, 155, 18, 9, 0.2, RAPE);
field(432, 152, 20, 9, -0.2, YOUNG);
field(455, 147, 24, 9, -0.1, WHEAT);
for (const [x, y, s] of [[292, 160, 0.7], [322, 152, 0.6], [372, 160, 0.7], [380, 163, 0.8], [425, 160, 0.8], [448, 149, 0.6], [273, 163, 0.8]])
  tree(x, y, s, FAR.slice(0, 4).map((c, i) => [hex("3f7f5c"), hex("529468"), hex("6bab6f"), hex("8bc37a")][i] ?? c));

// the water meadow
mound(380, 260, 260, 90, MID, { grass: 0.1, scale: 14 });
mound(490, 250, 92, 78, MID, { grass: 0.12 });

// the river
const RIVER = [[338, 171, 1], [352, 176, 3], [341, 184, 5], [324, 193, 8], [322, 205, 15], [331, 220, 25], [346, 238, 26], [352, 256, 29], [348, 274, 34]];
ribbon(RIVER.map(([x, y, w]) => [x, y, w + 1.5]), (x, y, u) => px(x, y, Math.abs(u) > 0.2 ? (u < 0 ? MID[0] : PATH[1]) : MID[0]));
ribbon(RIVER, (x, y, u) => {
  const ripple = noise(x / 9, y * 0.9) > 0.68 ? 0.4 : 0;
  px(x, y, shade(WATER, 0.28 + u * 0.18 + ripple + (y < 190 ? 0.2 : 0), x, y, 0.7));
});

// mill on the right bank
{
  const x = 392, y = 206;
  rect(x, y - 21, 27, 22, hex("efe0b8"));
  rect(x, y - 21, 6, 22, hex("d6c08f"));
  for (let i = 0; i < 27; i += 5) line(x + i, y - 8, x + i + 1, y - 8, hex("d6c08f"));
  rect(x, y - 4, 27, 5, STONE[2]);
  for (let i = 1; i < 27; i += 4) px(x + i, y - 2 - (i & 1), STONE[1]);
  for (const bx of [0, 13, 26]) rect(x + bx, y - 21, 1, 18, WOOD[2]);
  rect(x, y - 13, 27, 1, WOOD[2]);
  // thatched roof
  const THATCH = ramp("8f6a35 b08742 cfa757 e6c777");
  for (let j = 0; j < 15; j++)
    for (let i = -4 + j * 0.75; i <= 30 - j * 0.75; i++)
      px(x + i, y - 21 - j, shade(THATCH, 0.3 + i / 50 + (hash(i | 0, j >> 1) - 0.5) * 0.4, Math.round(i), j, 0.7));
  rect(x - 4, y - 20, 35, 1, WOOD[1]);
  roundWindow(x + 20, y - 9, 2);
  roundWindow(x + 13, y - 27, 2);
  chimney(x + 21, y - 30, 9);
  // water wheel
  for (let a = 0; a < 360; a += 3) {
    const r = (a * Math.PI) / 180;
    px(x - 4 + Math.cos(r) * 11, y - 4 + Math.sin(r) * 11, WOOD[1]);
    px(x - 4 + Math.cos(r) * 9, y - 4 + Math.sin(r) * 9, WOOD[2]);
  }
  for (let a = 0; a < 8; a++) {
    const r = (a * Math.PI) / 4 + 0.2;
    line(x - 4, y - 4, x - 4 + Math.cos(r) * 11, y - 4 + Math.sin(r) * 11, WOOD[2]);
    rect(Math.round(x - 5 + Math.cos(r) * 11), Math.round(y - 5 + Math.sin(r) * 11), 3, 3, WOOD[0]);
  }
  rect(x - 5, y - 5, 3, 3, WOOD[3]);
  // mill race, joining the river
  for (let j = 0; j < 7; j++)
    for (let i = -42 + j * 2; i < 10; i++)
      px(x - 8 + i, y + 5 + j, shade(WATER, 0.35 + (i > -6 ? 0.4 * hash(i, j) : 0) + (noise(i / 5, j) > 0.7 ? 0.4 : 0), x + i, j, 0.7));
  smoke(x + 23, y - 43, 6);
}

// the Hill, with a smaller shoulder on either side
mound(232, 262, 78, 76, MID, { grass: 0.14 });
mound(-6, 250, 96, 90, MID, { grass: 0.14 });
for (const [x, y, s] of [[258, 190, 1], [268, 192, 1.2], [232, 188, 0.9], [8, 164, 1.1], [20, 166, 0.9], [34, 170, 1.2]]) tree(x, y, s);
mound(122, 262, 128, 136, NEAR, { grass: 0.16 });

// the great tree on top of it
{
  const x = 128, y = 130;
  for (let j = 0; j < 26; j++) {
    const w = 3 + (j < 6 ? (6 - j) * 0.9 : 0) + (j > 18 ? (j - 18) * 0.5 : 0);
    for (let i = -w; i <= w; i++) px(x + i, y - j, WOOD[clamp(Math.round(1 + (i / w) * 1.3 + (hash(Math.round(i), j >> 2) - 0.5)), 0, 3)]);
  }
  line(x - 2, y - 18, x - 14, y - 29, WOOD[1]);
  line(x - 1, y - 18, x - 13, y - 29, WOOD[1]);
  line(x + 2, y - 18, x + 15, y - 28, WOOD[2]);
  line(x + 2, y - 17, x + 16, y - 27, WOOD[1]);
  blobs(
    [[-25, -29, 9], [-15, -36, 12], [-2, -43, 14], [13, -38, 13], [25, -30, 10], [-8, -28, 10], [8, -28, 11], [-31, -25, 6], [32, -26, 6], [0, -33, 12]]
      .map(([a, b, r]) => [x + a, y + b, r]),
    LEAF,
    { speckle: 0.3 }
  );
  // party lanterns and a swing
  for (const [lx, ly, c] of [[-24, -18, 3], [-12, -16, 1], [13, -15, 5], [25, -19, 4]]) {
    line(x + lx, y + ly - 2, x + lx, y + ly, INK);
    rect(x + lx - 1, y + ly + 1, 3, 3, FLOWERS[c]);
    px(x + lx, y + ly + 1, 0xffffff);
  }
  line(x + 17, y - 19, x + 17, y - 5, hex("e9dcc0"));
  line(x + 22, y - 19, x + 22, y - 5, hex("e9dcc0"));
  rect(x + 16, y - 5, 8, 1, WOOD[1]);
}

// lane up the Hill
ribbon([[196, 274, 13], [182, 258, 10], [150, 247, 7], [120, 238, 5], [100, 228, 4], [92, 219, 4]], pathPaint);
ribbon([[120, 238, 3], [150, 224, 3], [172, 208, 2], [164, 194, 2], [146, 185, 2], [140, 178, 2]], pathPaint);

// two holes in the Hill: the grand one with the green door, one further up
chimney(66, 178, 10);
smoke(68, 164, 8);
hobbitHole(92, 216, 12, "1f6b3c 2f8f4c 4db45f", { windows: [[-1, 0], [1, 0]], width: 2.7 });
chimney(158, 157, 7);
smoke(160, 147, 5);
hobbitHole(140, 175, 7, "a8741a e0a82a f6cf52", { windows: [[-1, 0], [1, 0]], width: 2.7 });

// gardens
for (const [x, y, r] of [[50, 218, 5], [61, 220, 4], [123, 220, 4], [134, 218, 5], [117, 177, 3], [163, 177, 3]]) {
  bush(x, y, r);
  for (let i = 0; i < r * 2; i++) px(x + range(-r * 1.4, r * 1.4), y - range(0, r), pick(FLOWERS));
}
for (let i = 0; i < 46; i++) flower(range(50, 80), range(222, 230));
for (let i = 0; i < 36; i++) flower(range(106, 140), range(222, 229));
fence(34, 232, 86, 234);
fence(130, 234, 164, 230);

// grass tufts and wild flowers on the slopes (never on paths or buildings)
const GREENS = new Set([...MID, ...NEAR, ...FRONT]);
const onGrass = (x, y) => [-2, -1, 0, 1, 2].every((d) => GREENS.has(buf[(y | 0) * W + (x | 0) + d]) && GREENS.has(buf[((y | 0) - 1) * W + (x | 0) + d]));
for (let i = 0; i < 420; i++) {
  const x = range(3, W - 3) | 0, y = range(150, 262) | 0;
  if (!onGrass(x, y)) continue;
  if (rnd() < 0.68) tuft(x, y, NEAR[1], NEAR[4]);
  else flower(x, y);
}

// stone bridge over the river
{
  const x0 = 290, x1 = 372, base = 222;
  const deck = (x) => Math.round(base - 10 - 11 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI));
  const arch = (x, c, r) => Math.abs(x - c) < r ? base + 2 - Math.sqrt(1 - ((x - c) / r) ** 2) * r * 0.95 : Infinity;
  for (let x = x0; x <= x1; x++) {
    const hole = Math.min(arch(x, 317, 11), arch(x, 345, 11));
    for (let y = deck(x); y <= base + 2; y++) {
      if (y >= hole) continue;
      const joint = (y - base) % 4 === 0 || (x + ((y >> 2) & 1) * 3) % 7 === 0;
      let t = 0.55 + hash((x + ((y >> 2) & 1) * 3) / 7 | 0, y >> 2) * 0.3 - (joint ? 0.3 : 0);
      if (hole - y < 2) t = 0.95;
      px(x, y, shade(STONE, t, x, y, 0.3));
    }
    px(x, deck(x) - 1, STONE[4]);
    px(x, deck(x), STONE[3]);
    px(x, deck(x) + 1, STONE[1]);
  }
  // a traveller with a pointy hat, a grey cloak and a staff is never late
  const tx = 333, ty = deck(333) - 2;
  const CLOAK = ramp("4a5160 737b8a a3abb8");
  rect(tx - 2, ty - 5, 5, 6, CLOAK[1]);
  rect(tx - 1, ty - 8, 3, 3, CLOAK[1]);
  line(tx + 2, ty - 5, tx + 2, ty, CLOAK[2]);
  line(tx - 2, ty - 3, tx - 2, ty, CLOAK[0]);
  rect(tx - 1, ty - 9, 2, 2, hex("f0c9a0"));
  rect(tx - 2, ty - 8, 2, 4, hex("f2f2ee"));
  rect(tx - 3, ty - 10, 7, 1, CLOAK[0]);
  rect(tx - 1, ty - 12, 3, 2, CLOAK[0]);
  rect(tx, ty - 14, 2, 2, CLOAK[0]);
  px(tx + 2, ty - 15, CLOAK[0]);
  line(tx - 5, ty - 11, tx - 5, ty, WOOD[1]);
  px(tx - 4, ty - 4, CLOAK[1]);
  px(tx - 3, ty - 4, CLOAK[1]);
}
ribbon([[196, 262, 5], [224, 248, 5], [254, 236, 4], [276, 221, 4], [290, 214, 3]], pathPaint);
ribbon([[372, 214, 3], [392, 219, 3], [424, 218, 3], [452, 226, 3], [486, 226, 4]], pathPaint);

// foreground right: one more hole with a red door, orchard behind it
for (const [x, y, s] of [[432, 208, 1.3], [474, 206, 1.4]]) {
  tree(x, y, s);
  for (let i = 0; i < 6; i++) px(x + range(-4, 4) * s, y - range(4, 10) * s, FLOWERS[3]);
}
mound(446, 290, 78, 74, NEAR, { grass: 0.16 });
chimney(470, 226, 9);
smoke(472, 214, 5);
ribbon([[440, 256, 5], [432, 264, 7], [420, 274, 9]], pathPaint);
hobbitHole(440, 251, 9, "8f2430 c23a3f e2645a", { windows: [[-1, 0], [1, 0]], width: 2.7 });
for (const [x, y, r] of [[411, 253, 4], [469, 253, 5]]) {
  bush(x, y, r);
  for (let i = 0; i < 7; i++) px(x + range(-r, r), y - range(0, r), pick(FLOWERS));
}

// foreground banks: dark grass, big flowers, reeds
mound(50, 306, 120, 56, FRONT, { grass: 0.2, scale: 6 });
mound(272, 312, 70, 54, FRONT, { grass: 0.2, scale: 6 });
for (let i = 0; i < 90; i++) {
  const x = range(2, 160) | 0, y = range(252, 268) | 0;
  if (onGrass(x, y)) tuft(x, y, FRONT[0], FRONT[4]);
}
for (const [x, y] of [[8, 247], [17, 251], [24, 246], [37, 250], [49, 247], [58, 252], [71, 249], [84, 252], [97, 250], [110, 256], [128, 259], [12, 258], [42, 259], [66, 261], [240, 260], [249, 257], [262, 256], [273, 259], [284, 257], [296, 261]])
  daisy(x, y, pick([FLOWERS[0], FLOWERS[0], FLOWERS[1], FLOWERS[2], FLOWERS[3], FLOWERS[4]]));
for (const [x, y] of [[312, 262], [316, 264], [320, 261], [400, 240], [396, 242], [393, 239]]) {
  line(x, y, x + 1, y - 9, LEAF[2]);
  line(x + 2, y, x + 4, y - 6, LEAF[3]);
  rect(x + 1, y - 12, 1, 4, WOOD[1]);
}

// birds
for (const [x, y] of [[236, 54], [246, 49], [254, 57], [372, 92], [380, 89]]) {
  for (const [a, b] of [[-3, -1], [-2, -2], [-1, -1], [0, 0], [1, -1], [2, -2], [3, -1]]) px(x + a, y + b, hex("4a6c8c"));
}

// ── PNG (palette mode) ─────────────────────────────────────────────────────
const out = process.argv[2] ?? fileURLToPath(new URL("../../public/wallpaper-shire.png", import.meta.url));
const scale = Number(process.argv[3] ?? 1);
const palette = [...new Set(buf)];
if (palette.length > 256) throw new Error(`too many colours: ${palette.length}`);
const index = new Map(palette.map((c, i) => [c, i]));
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const b = Buffer.alloc(body.length + 8);
  b.writeUInt32BE(data.length, 0);
  body.copy(b, 4);
  b.writeUInt32BE(crc32(body), body.length + 4);
  return b;
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W * scale, 0);
ihdr.writeUInt32BE(H * scale, 4);
ihdr.set([8, 3, 0, 0, 0], 8);
const raw = Buffer.alloc((W * scale + 1) * H * scale);
for (let y = 0; y < H * scale; y++)
  for (let x = 0; x < W * scale; x++)
    raw[y * (W * scale + 1) + 1 + x] = index.get(buf[Math.floor(y / scale) * W + Math.floor(x / scale)]);
writeFileSync(out, Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("PLTE", Buffer.from(palette.flatMap((c) => [c >> 16, (c >> 8) & 255, c & 255]))),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]));
console.log(`${out}: ${W * scale}×${H * scale}, ${palette.length} colours`);
