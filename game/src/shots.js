// Staged scenes for the entry screenshots (?shot=cover|map|vehicle|delivery).
// Each one proves a judge criterion: map, character, route, landmarks, task,
// and a world crossed on foot and by vehicle.
export function stageShot(state, name) {
  state.started = true;
  state.time = 1.4;
  const q = state.quests;
  if (name === 'cover') {
    // On the road below Windmill Hill, cart beside her, parcel aboard,
    // market behind and the red route running to the mill.
    q.index = 1; q.carrying = true; q.coins = 30; q.delivered = 1;
    state.player.x = 1195; state.player.y = 1095; state.player.face = -1;
    state.cart.x = 1395; state.cart.y = 1145; state.cart.angle = -2.1;
    state.camera.x = 1250; state.camera.y = 1000; state.camera.zoom = 0.64;
    state.toast = { text: 'Carrying three sacks of barley to Windmill Hill', until: 1e9 };
  } else if (name === 'map') {
    q.index = 3; q.carrying = true; q.coins = 105; q.delivered = 3;
    q.stones[0].found = q.stones[1].found = q.stones[6].found = true;
    state.player.x = 1980; state.player.y = 1280;
    state.camera.x = 1980; state.camera.y = 1280; state.camera.zoom = 0.8;
    state.mapOpen = true;
  } else if (name === 'vehicle') {
    // Galloping the horse cart across Stone Bridge with the star lens.
    q.index = 3; q.carrying = true; q.coins = 105; q.delivered = 3;
    state.driving = true;
    state.cart.x = 1960; state.cart.y = 1280; state.cart.angle = -0.08; state.cart.speed = 520;
    state.cart.horsePhase = 2.2; state.cart.wheel = 1.1;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.camera.x = 2020; state.camera.y = 1220; state.camera.zoom = 0.8;
    for (let i = 0; i < 14; i++)
      state.particles.push({
        x: 1960 - i * 22, y: 1310 + (i % 3) * 9, vx: -60, vy: -14,
        life: 0.7, max: 0.9, size: 12 + i, color: 'rgba(232,214,170,',
      });
  } else if (name === 'delivery') {
    // Handing the comet ash to the Ember Shrine keeper, coins bursting.
    q.index = 4; q.carrying = true; q.coins = 160; q.delivered = 4;
    state.player.x = 3015; state.player.y = 1605; state.player.face = 1;
    state.cart.x = 2765; state.cart.y = 1640; state.cart.angle = 0.25;
    state.camera.x = 2720; state.camera.y = 1470; state.camera.zoom = 0.92;
    state.toast = { text: 'Delivered! +60 coins. Next parcel waits at the shrine.', until: 1e9 };
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      state.particles.push({
        x: 2900, y: 1520, vx: Math.cos(a) * 170, vy: Math.sin(a) * 130 - 120,
        life: 0.85, max: 0.9, size: 6, color: '#e8b04bcc', spark: true,
      });
    }
  }
  state.frozen = true;
}
