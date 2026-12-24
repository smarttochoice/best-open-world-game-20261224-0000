// The land itself: painted once onto an offscreen canvas — sea, river, roads,
// fields, forest floor and mountains — plus trees and terrain queries.
import { WORLD, ROADS, RIVER, LANDMARKS } from './config.js';
import { makeRng, clamp, dist, distToPolyline } from './random.js';

export const seaEdge = (y) => 360 + Math.sin(y * 0.004) * 70 + Math.sin(y * 0.011) * 26;
export const isSea = (x, y) => x < seaEdge(y);
export const riverDist = (x, y) => distToPolyline(x, y, RIVER);
export const roadDist = (x, y) => Math.min(...ROADS.map((r) => distToPolyline(x, y, r)));
export const onBridge = (x, y) => Math.abs(y - 1280) < 52 && x > 1860 && x < 2110;
export const isWater = (x, y) => !onBridge(x, y) && (isSea(x, y) || riverDist(x, y) < 58);

function strokeLine(g, line, width, style, dash) {
  g.strokeStyle = style; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
  g.setLineDash(dash || []);
  g.beginPath(); g.moveTo(line[0][0], line[0][1]);
  for (let i = 1; i < line.length; i++) {
    const [x, y] = line[i], [px, py] = line[i - 1];
    g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  }
  g.lineTo(line[line.length - 1][0], line[line.length - 1][1]);
  g.stroke(); g.setLineDash([]);
}

export function paintTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d');
  const rng = makeRng(7);

  // Meadow base with a warm south and cool north.
  const grad = g.createLinearGradient(0, 0, 0, WORLD.h);
  grad.addColorStop(0, '#7fae62'); grad.addColorStop(0.45, '#93bd68');
  grad.addColorStop(0.8, '#a8c46e'); grad.addColorStop(1, '#b7c977');
  g.fillStyle = grad; g.fillRect(0, 0, WORLD.w, WORLD.h);

  // Eastern ember flats and northern highland tint.
  g.fillStyle = 'rgba(214,164,92,0.55)';
  g.beginPath(); g.ellipse(3050, 1350, 620, 780, 0.3, 0, 7); g.fill();
  g.fillStyle = 'rgba(120,140,120,0.35)';
  g.beginPath(); g.ellipse(1700, 180, 1500, 420, 0, 0, 7); g.fill();

  // Patchwork fields around Market Cross and the port road.
  const fieldColors = ['#c9b458', '#a9bf5f', '#8fb85e', '#d9c06a', '#7fae62', '#b5c46a'];
  for (let i = 0; i < 46; i++) {
    const fx = 780 + rng() * 1250, fy = 1080 + rng() * 900;
    if (isWater(fx, fy) || roadDist(fx, fy) < 90) continue;
    g.save(); g.translate(fx, fy); g.rotate((rng() - 0.5) * 0.5);
    g.fillStyle = fieldColors[(rng() * fieldColors.length) | 0];
    const w = 130 + rng() * 190, h = 90 + rng() * 130;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = 'rgba(90,110,60,0.5)'; g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = 'rgba(255,255,230,0.18)'; g.lineWidth = 2;
    for (let r = -h / 2 + 12; r < h / 2; r += 16) { g.beginPath(); g.moveTo(-w / 2 + 6, r); g.lineTo(w / 2 - 6, r); g.stroke(); }
    g.restore();
  }

  // Grass speckle and wildflower drifts.
  for (let i = 0; i < 5200; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (isSea(x, y)) continue;
    g.fillStyle = rng() < 0.06 ? ['#f2d06b', '#e88ca0', '#ffffff'][(rng() * 3) | 0] : `rgba(60,100,50,${0.12 + rng() * 0.2})`;
    g.beginPath(); g.arc(x, y, 1.6 + rng() * 2.6, 0, 7); g.fill();
  }

  // The sea, with a sandy shore.
  g.fillStyle = '#e6d29a';
  g.beginPath(); g.moveTo(0, 0);
  for (let y = 0; y <= WORLD.h; y += 40) g.lineTo(seaEdge(y) + 46, y);
  g.lineTo(0, WORLD.h); g.closePath(); g.fill();
  const sea = g.createLinearGradient(0, 0, 460, 0);
  sea.addColorStop(0, '#1d5f78'); sea.addColorStop(0.8, '#2e86a3'); sea.addColorStop(1, '#57b3bd');
  g.fillStyle = sea;
  g.beginPath(); g.moveTo(0, 0);
  for (let y = 0; y <= WORLD.h; y += 40) g.lineTo(seaEdge(y), y);
  g.lineTo(0, WORLD.h); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3;
  for (let i = 0; i < 90; i++) {
    const y = rng() * WORLD.h, x = rng() * (seaEdge(y) - 30);
    g.beginPath(); g.arc(x, y, 12 + rng() * 22, 0.15 * Math.PI, 0.75 * Math.PI); g.stroke();
  }

  // River Liss: banks, water, sparkle.
  strokeLine(g, RIVER, 150, '#dcc491');
  strokeLine(g, RIVER, 122, '#3d93ad');
  strokeLine(g, RIVER, 84, '#57b3bd');
  strokeLine(g, RIVER, 30, 'rgba(255,255,255,0.35)', [26, 60]);

  // Roads: pale dirt with a darker worn centre and wheel ruts.
  for (const road of ROADS) {
    strokeLine(g, road, 64, 'rgba(120,95,60,0.35)');
    strokeLine(g, road, 52, '#e3cd9c');
    strokeLine(g, road, 34, '#ecd9ab');
    strokeLine(g, road, 3, 'rgba(150,120,75,0.55)', [4, 26]);
  }

  // Northern mountain range.
  for (let i = 0; i < 26; i++) {
    const x = 500 + i * 112 + rng() * 50, y = 90 + rng() * 130, s = 90 + rng() * 110;
    g.fillStyle = '#7d8b96';
    g.beginPath(); g.moveTo(x - s, y + s * 0.7); g.lineTo(x, y - s); g.lineTo(x + s, y + s * 0.7); g.closePath(); g.fill();
    g.fillStyle = '#93a5b1';
    g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y + s * 0.7); g.lineTo(x + s * 0.15, y + s * 0.7); g.closePath(); g.fill();
    g.fillStyle = '#f4f8fa';
    g.beginPath(); g.moveTo(x - s * 0.28, y - s * 0.52); g.lineTo(x, y - s); g.lineTo(x + s * 0.28, y - s * 0.52);
    g.lineTo(x + s * 0.1, y - s * 0.62); g.lineTo(x, y - s * 0.48); g.lineTo(x - s * 0.12, y - s * 0.64);
    g.closePath(); g.fill();
  }

  // Plaza discs under each landmark so places read as places.
  for (const lm of LANDMARKS) {
    g.fillStyle = 'rgba(227,205,156,0.9)';
    g.beginPath(); g.ellipse(lm.x, lm.y + 26, 150, 84, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(150,120,75,0.6)'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(lm.x, lm.y + 26, 150, 84, 0, 0, 7); g.stroke();
  }
  return c;
}

// Trees and rocks, placed away from roads, water and plazas.
export function scatterNature() {
  const rng = makeRng(99);
  const trees = [], rocks = [];
  let guard = 0;
  while (trees.length < 520 && guard++ < 9000) {
    const x = 420 + rng() * (WORLD.w - 480), y = 240 + rng() * (WORLD.h - 300);
    const pineBias = y < 950 || x < 950;
    if (isWater(x, y) || roadDist(x, y) < 74) continue;
    if (LANDMARKS.some((lm) => dist(x, y, lm.x, lm.y) < 185)) continue;
    trees.push({ x, y, s: 0.75 + rng() * 0.9, pine: pineBias ? rng() < 0.8 : rng() < 0.25, hue: rng() });
  }
  guard = 0;
  while (rocks.length < 90 && guard++ < 3000) {
    const x = 430 + rng() * (WORLD.w - 500), y = 260 + rng() * (WORLD.h - 320);
    if (isWater(x, y) || roadDist(x, y) < 60) continue;
    rocks.push({ x, y, s: 0.5 + rng() * 1.1, rot: rng() * 7 });
  }
  return { trees, rocks };
}

export const clampToWorld = (p, r = 30) => {
  p.x = clamp(p.x, 60, WORLD.w - 40);
  p.y = clamp(p.y, 150, WORLD.h - 40);
};
