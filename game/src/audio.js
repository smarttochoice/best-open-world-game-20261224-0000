// Tiny WebAudio chimes, created on first input so browsers stay happy.
let ctx = null;
export function chime(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { pickup: [523, 784], deliver: [659, 880, 1175], stone: [880, 1319], mount: [392, 523] }[kind] || [660];
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.11 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.11 + 0.34);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.11); o.stop(ctx.currentTime + i * 0.11 + 0.4);
    });
  } catch { /* sound is a garnish, never a blocker */ }
}
