// The delivery chain: pick up a parcel, follow the route, get paid, repeat.
// Waystones are the optional discovery layer for explorers.
import { DELIVERIES, LANDMARKS, WAYSTONES } from './config.js';
import { dist } from './random.js';

export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

export function makeQuests() {
  return { index: 0, carrying: false, coins: 0, delivered: 0, stones: WAYSTONES.map(([x, y]) => ({ x, y, found: false })) };
}

export function currentTarget(q) {
  if (q.index >= DELIVERIES.length) return null;
  const d = DELIVERIES[q.index];
  return { delivery: d, place: landmark(q.carrying ? d.to : d.from) };
}

export function taskText(q) {
  const t = currentTarget(q);
  if (!t) return { title: 'Route complete!', body: 'Every parcel delivered. The Saltmarsh is yours — find the 12 waystones.' };
  if (!q.carrying)
    return { title: `Collect at ${t.place.name}`, body: `Pick up ${t.delivery.item}.` };
  return { title: `Deliver to ${t.place.name}`, body: `Carrying ${t.delivery.item} · pays ${t.delivery.pay} coins.` };
}

// Returns an event string when something happens, for toasts and sound.
export function updateQuests(state) {
  const q = state.quests, p = state.player;
  const t = currentTarget(q);
  if (t && dist(p.x, p.y, t.place.x, t.place.y + 30) < 105) {
    if (!q.carrying) {
      q.carrying = true;
      return { kind: 'pickup', text: `Picked up ${t.delivery.item} — now to ${landmark(t.delivery.to).name}!` };
    }
    q.carrying = false; q.coins += t.delivery.pay; q.delivered++; q.index++;
    burst(state, p.x, p.y - 40, '#e8b04b', 26);
    const next = currentTarget(q);
    return {
      kind: 'deliver', pay: t.delivery.pay,
      text: next ? `Delivered! +${t.delivery.pay} coins. Next parcel waits at ${next.place.name}.`
                 : `Delivered! +${t.delivery.pay} coins. Route complete, Courier!`,
    };
  }
  for (const s of q.stones) {
    if (!s.found && dist(p.x, p.y, s.x, s.y) < 62) {
      s.found = true; q.coins += 15;
      burst(state, s.x, s.y - 50, '#9fd8c9', 18);
      const left = q.stones.filter((w) => !w.found).length;
      return { kind: 'stone', text: `Waystone found! +15 coins · ${left} still hidden.` };
    }
  }
  return null;
}

export function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 190;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130,
      life: 0.9, max: 0.9, size: 4 + Math.random() * 5, color: color + 'cc', spark: true,
    });
  }
}

export function updateParticles(state, dt) {
  for (const pt of state.particles) {
    pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    if (pt.spark) pt.vy += 330 * dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
}
