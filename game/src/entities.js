// Living things: the courier, her horse cart, townsfolk, sheep and river boats.
import { LANDMARKS } from './config.js';
import { makeRng, dist } from './random.js';
import { isWater, roadDist, clampToWorld } from './world.js';

export function makePlayer() {
  return { x: 700, y: 1580, vx: 0, vy: 0, face: 1, walkPhase: 0, stamina: 1, swimming: false, moving: false };
}
export function makeCart() {
  return { x: 790, y: 1610, angle: -0.4, speed: 0, wheel: 0, horsePhase: 0 };
}

const NPC_HOME = ['port', 'market', 'market', 'windmill', 'port', 'pinewatch', 'shrine', 'observatory', 'market', 'bridge'];
const NPC_COLORS = ['#d96c47', '#4d7fa8', '#7fae6d', '#b0578d', '#e8b04b', '#5d8a7a', '#c94f42', '#6a6fb0', '#a87c4f', '#4f9a94'];
export function makeNpcs() {
  const rng = makeRng(41);
  return NPC_HOME.map((home, i) => {
    const lm = LANDMARKS.find((l) => l.id === home);
    return {
      home: lm, x: lm.x + (rng() - 0.5) * 220, y: lm.y + 40 + (rng() - 0.5) * 130,
      tx: 0, ty: 0, wait: rng() * 3, color: NPC_COLORS[i], phase: rng() * 7, face: 1,
    };
  });
}
export function updateNpcs(npcs, dt) {
  for (const n of npcs) {
    if (n.wait > 0) { n.wait -= dt; continue; }
    if (!n.tx || dist(n.x, n.y, n.tx, n.ty) < 12) {
      n.tx = n.home.x + (Math.random() - 0.5) * 300;
      n.ty = n.home.y + 50 + (Math.random() - 0.5) * 170;
      n.wait = 1 + Math.random() * 3;
      continue;
    }
    const d = dist(n.x, n.y, n.tx, n.ty), sp = 46;
    n.face = n.tx >= n.x ? 1 : -1;
    n.x += ((n.tx - n.x) / d) * sp * dt;
    n.y += ((n.ty - n.y) / d) * sp * dt;
    n.phase += dt * 7;
  }
}

export function makeSheep() {
  const rng = makeRng(23);
  const flock = [];
  for (const [cx, cy] of [[1050, 1250], [1700, 1050], [2450, 1650]]) {
    for (let i = 0; i < 7; i++)
      flock.push({ x: cx + (rng() - 0.5) * 260, y: cy + (rng() - 0.5) * 170, phase: rng() * 7, graze: rng() });
  }
  return flock;
}

export function makeBoats() {
  return [
    { t: 0.15, dir: 1, color: '#c94f42' },
    { t: 0.55, dir: -1, color: '#4d7fa8' },
    { t: 0.85, dir: 1, color: '#e8b04b' },
  ];
}

// Move the courier: WASD/arrows or a clicked waypoint, Shift to run.
export function updatePlayer(state, dt) {
  const p = state.player, input = state.input;
  let mx = input.axisX, my = input.axisY;
  if ((mx === 0 && my === 0) && input.waypoint) {
    const d = dist(p.x, p.y, input.waypoint.x, input.waypoint.y);
    if (d < 16) input.waypoint = null;
    else { mx = (input.waypoint.x - p.x) / d; my = (input.waypoint.y - p.y) / d; }
  }
  const len = Math.hypot(mx, my);
  p.moving = len > 0.1;
  p.swimming = isWater(p.x, p.y);
  const wantRun = input.run && p.stamina > 0.02 && !p.swimming;
  const speed = p.swimming ? 78 : wantRun ? 335 : 205;
  if (p.moving) {
    mx /= len; my /= len;
    p.x += mx * speed * dt; p.y += my * speed * dt;
    p.face = mx < -0.1 ? -1 : mx > 0.1 ? 1 : p.face;
    p.walkPhase += dt * (wantRun ? 13 : 9);
    if (wantRun) p.stamina = Math.max(0, p.stamina - dt * 0.16);
  }
  if (!wantRun) p.stamina = Math.min(1, p.stamina + dt * 0.11);
  clampToWorld(p);
}

// Drive the cart: steer with A/D or arrows, W/S for pace; roads are faster.
export function updateCart(state, dt) {
  const cart = state.cart, input = state.input;
  const onRoad = roadDist(cart.x, cart.y) < 46;
  const top = onRoad ? 560 : 330;
  const accel = input.axisY < 0 ? 420 : input.axisY > 0 ? -520 : 0;
  cart.speed += accel * dt;
  cart.speed -= cart.speed * (accel === 0 ? 0.55 : 0.12) * dt;
  cart.speed = Math.max(-130, Math.min(top, cart.speed));
  if (Math.abs(cart.speed) < 4 && accel === 0) cart.speed = 0;
  cart.angle += input.axisX * dt * 1.55 * Math.sign(cart.speed || 1) * Math.min(1, Math.abs(cart.speed) / 160 + 0.15);
  const nx = cart.x + Math.cos(cart.angle) * cart.speed * dt;
  const ny = cart.y + Math.sin(cart.angle) * cart.speed * dt;
  if (!isWater(nx, ny)) { cart.x = nx; cart.y = ny; }
  else cart.speed *= 0.4;
  clampToWorld(cart, 50);
  cart.wheel += (cart.speed * dt) / 26;
  cart.horsePhase += Math.abs(cart.speed) * dt * 0.045;
  state.player.x = cart.x; state.player.y = cart.y;
  state.dustTimer = (state.dustTimer || 0) - dt;
  if (Math.abs(cart.speed) > 240 && state.dustTimer <= 0) {
    state.dustTimer = 0.07;
    state.particles.push({
      x: cart.x - Math.cos(cart.angle) * 60, y: cart.y - Math.sin(cart.angle) * 60 + 18,
      vx: (Math.random() - 0.5) * 40, vy: -18 - Math.random() * 26,
      life: 0.8, max: 0.8, size: 9 + Math.random() * 12, color: 'rgba(232,214,170,',
    });
  }
}
