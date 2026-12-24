// Saltmarsh Courier — an open-world delivery adventure.
// Cross the Saltmarsh on foot or by horse cart, follow the red route on your
// map, and deliver eight parcels between its landmarks. Find 12 waystones.
import { paintTerrain, scatterNature } from './world.js';
import { makePlayer, makeCart, makeNpcs, makeSheep, makeBoats, updateNpcs, updatePlayer, updateCart } from './entities.js';
import { makeQuests, updateQuests, updateParticles, currentTarget } from './quests.js';
import { makeInput } from './input.js';
import { drawScene, drawHud, drawFullMap } from './render.js';
import { stageShot } from './shots.js';
import { chime } from './audio.js';
import { clamp, dist, lerp } from './random.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
let W = 1280, H = 720;
function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize); resize();

const state = {
  time: 0, started: false, mapOpen: false, driving: false, nearCart: false,
  wantMount: false, frozen: false, toast: null, particles: [],
  terrain: paintTerrain(), nature: scatterNature(),
  player: makePlayer(), cart: makeCart(), npcs: makeNpcs(),
  sheep: makeSheep(), boats: makeBoats(), quests: makeQuests(),
  camera: { x: 760, y: 1500, zoom: 0.92 },
};
state.input = makeInput(canvas, state);

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(state, shot);

function toast(text) {
  state.toast = { text, until: state.time + 4.2 };
  document.getElementById('status').textContent = text;
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    state.time += dt;
    state.input.poll();
    if (state.wantMount) {
      state.wantMount = false;
      if (state.driving) {
        state.driving = false;
        state.player.x = state.cart.x - 70; state.player.y = state.cart.y + 40;
        state.cart.speed = 0;
        toast('On foot again. The cart waits where you left it.');
      } else if (dist(state.player.x, state.player.y, state.cart.x, state.cart.y) < 130) {
        state.driving = true;
        chime('mount');
        toast('Driving the horse cart — W/S pace, A/D steer, roads are faster.');
      } else {
        toast('The cart is not here — follow the road back to it.');
      }
    }
    if (!state.mapOpen) {
      if (state.driving) updateCart(state, dt); else updatePlayer(state, dt);
      updateNpcs(state.npcs, dt);
      for (const b of state.boats) {
        b.t += b.dir * dt * 0.008;
        if (b.t > 0.97 || b.t < 0.03) b.dir *= -1;
      }
      const event = updateQuests(state);
      if (event) { toast(event.text); chime(event.kind); }
      updateParticles(state, dt);
    }
    state.nearCart = !state.driving && dist(state.player.x, state.player.y, state.cart.x, state.cart.y) < 130;
    // Camera: lead the courier, pull back at cart speed.
    const focus = state.driving ? state.cart : state.player;
    const lead = state.driving ? 130 : 40;
    const tx = focus.x + (state.driving ? Math.cos(state.cart.angle) * lead : state.player.face * lead);
    const ty = focus.y - 30;
    state.camera.x = lerp(state.camera.x, tx, 1 - Math.pow(0.0015, dt));
    state.camera.y = lerp(state.camera.y, ty, 1 - Math.pow(0.0015, dt));
    const targetZoom = state.driving && Math.abs(state.cart.speed) > 300 ? 0.74 : 0.92;
    state.camera.zoom = lerp(state.camera.zoom, targetZoom, 1 - Math.pow(0.01, dt));
    state.camera.zoom = clamp(state.camera.zoom, 0.6, 1.1);
  }
  drawScene(g, state, W, H);
  drawHud(g, state, W, H);
  if (state.mapOpen) drawFullMap(g, state, W, H);
  if (shot) window.__shotReady = true;
}
requestAnimationFrame(frame);

// Hooks for the local playtest harness.
window.__game = state;
window.__target = () => currentTarget(state.quests);
