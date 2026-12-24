// Keyboard and mouse: WASD/arrows move, Shift runs, F mounts the cart,
// M opens the map, click sets a walking waypoint (or a map pin).
export function makeInput(canvas, state) {
  const input = { keys: new Set(), axisX: 0, axisY: 0, run: false, waypoint: null };
  const down = (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (e.repeat) return;
    input.keys.add(k);
    if (k === 'm' || k === 'tab') { e.preventDefault(); state.mapOpen = !state.mapOpen; }
    if (k === 'f' || k === 'e') state.wantMount = true;
    if (k === 'escape') state.mapOpen = false;
    state.started = true;
  };
  const up = (e) => input.keys.delete(e.key.toLowerCase());
  addEventListener('keydown', down);
  addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    state.started = true;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    // Clicking the minimap opens the full map.
    if (!state.mapOpen && sx > rect.width - 252 && sy < 196) { state.mapOpen = true; return; }
    if (state.mapOpen) { state.mapOpen = false; return; }
    if (!state.driving) {
      input.waypoint = {
        x: state.camera.x + (sx - rect.width / 2) / state.camera.zoom,
        y: state.camera.y + (sy - rect.height / 2) / state.camera.zoom,
      };
    }
  });
  input.poll = () => {
    const k = input.keys;
    input.axisX = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
    input.axisY = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0);
    input.run = k.has('shift');
    if (input.axisX || input.axisY) input.waypoint = null;
  };
  return input;
}
