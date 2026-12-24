// All drawing: the world scene, landmarks, courier and cart, HUD task card,
// minimap with the delivery route, and the full parchment map.
import { WORLD, LANDMARKS, ROADS, RIVER, TITLE, COLORS } from './config.js';
import { clamp, dist } from './random.js';
import { seaEdge } from './world.js';
import { currentTarget, taskText } from './quests.js';

const shadow = (g, x, y, rx, ry) => {
  g.fillStyle = 'rgba(40,60,40,0.28)';
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
};

export function drawTree(g, t, time) {
  shadow(g, t.x + 14 * t.s, t.y + 6, 30 * t.s, 10 * t.s);
  g.fillStyle = '#6d4c2f';
  g.fillRect(t.x - 4 * t.s, t.y - 26 * t.s, 8 * t.s, 28 * t.s);
  if (t.pine) {
    const greens = ['#2e5d3a', '#356b42', '#2a5434'];
    for (let i = 0; i < 3; i++) {
      g.fillStyle = greens[i];
      const w = (52 - i * 13) * t.s, y = t.y - (30 + i * 30) * t.s;
      g.beginPath(); g.moveTo(t.x - w / 2, y); g.lineTo(t.x, y - 44 * t.s); g.lineTo(t.x + w / 2, y); g.closePath(); g.fill();
    }
  } else {
    const sway = Math.sin(time * 0.9 + t.x * 0.01) * 2;
    const greens = ['#4d8a44', '#5da050', '#6fb45a'];
    for (let i = 0; i < 3; i++) {
      g.fillStyle = greens[i];
      g.beginPath();
      g.arc(t.x + sway + (i - 1) * 20 * t.s, t.y - (52 + (i === 1 ? 16 : 0)) * t.s, (30 - i * 3) * t.s, 0, 7);
      g.fill();
    }
    g.fillStyle = 'rgba(255,240,180,0.5)';
    g.beginPath(); g.arc(t.x - 12 * t.s + sway, t.y - 72 * t.s, 11 * t.s, 0, 7); g.fill();
  }
}

function house(g, x, y, w, h, wall, roof) {
  shadow(g, x + 10, y + 8, w * 0.62, 14);
  g.fillStyle = wall; g.fillRect(x - w / 2, y - h, w, h);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - w / 2 - 10, y - h); g.lineTo(x, y - h - w * 0.42); g.lineTo(x + w / 2 + 10, y - h);
  g.closePath(); g.fill();
  g.fillStyle = '#5d4030'; g.fillRect(x - 9, y - 34, 18, 34);
  g.fillStyle = '#ffe9a8';
  g.fillRect(x - w / 2 + 12, y - h + 16, 15, 15); g.fillRect(x + w / 2 - 27, y - h + 16, 15, 15);
  g.strokeStyle = 'rgba(90,60,40,0.7)'; g.lineWidth = 2;
  g.strokeRect(x - w / 2 + 12, y - h + 16, 15, 15); g.strokeRect(x + w / 2 - 27, y - h + 16, 15, 15);
}

export function drawLandmark(g, lm, time) {
  const { x, y } = lm;
  if (lm.kind === 'port') {
    house(g, x - 90, y + 30, 96, 74, '#f2e3c6', '#b0573f');
    house(g, x + 30, y + 46, 110, 84, '#e8d8b8', '#8a5a44');
    house(g, x + 130, y + 16, 80, 64, '#f6ecd2', '#4d7fa8');
    // Lighthouse on the point, beam sweeping the sea.
    shadow(g, x - 205, y - 60, 44, 13);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? '#c94f42' : '#f6f0e2';
      const w = 52 - i * 5;
      g.fillRect(x - 205 - w / 2, y - 70 - i * 34, w, 34);
    }
    g.fillStyle = '#33414e'; g.fillRect(x - 205 - 17, y - 262, 34, 26);
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x - 205, y - 249, 10, 0, 7); g.fill();
    const beam = Math.sin(time * 0.45) * 0.5 - 2.6;
    const bg = g.createLinearGradient(x - 205, y - 249, x - 205 + Math.cos(beam) * 430, y - 249 + Math.sin(beam) * 430);
    bg.addColorStop(0, 'rgba(255,233,168,0.5)'); bg.addColorStop(1, 'rgba(255,233,168,0)');
    g.fillStyle = bg;
    g.beginPath(); g.moveTo(x - 205, y - 249);
    g.lineTo(x - 205 + Math.cos(beam - 0.09) * 430, y - 249 + Math.sin(beam - 0.09) * 430);
    g.lineTo(x - 205 + Math.cos(beam + 0.09) * 430, y - 249 + Math.sin(beam + 0.09) * 430);
    g.closePath(); g.fill();
    // Dock and moored sailboats.
    g.fillStyle = '#8a6a48'; g.fillRect(x - 300, y + 78, 190, 16);
    for (const [bx, by, sail] of [[x - 300, y + 130, '#f6f0e2'], [x - 215, y + 165, '#e8b04b']]) {
      g.fillStyle = '#6d4c2f';
      g.beginPath(); g.moveTo(bx - 42, by); g.lineTo(bx + 42, by); g.lineTo(bx + 26, by + 20); g.lineTo(bx - 26, by + 20); g.closePath(); g.fill();
      g.strokeStyle = '#5d4030'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by - 78); g.stroke();
      g.fillStyle = sail;
      g.beginPath(); g.moveTo(bx + 3, by - 76); g.lineTo(bx + 3, by - 6); g.lineTo(bx + 40, by - 6); g.closePath(); g.fill();
    }
  } else if (lm.kind === 'market') {
    // Clock tower and striped market stalls around the cross.
    shadow(g, x + 8, y + 6, 46, 13);
    g.fillStyle = '#e8d8b8'; g.fillRect(x - 30, y - 190, 60, 196);
    g.fillStyle = '#b0573f';
    g.beginPath(); g.moveTo(x - 42, y - 190); g.lineTo(x, y - 258); g.lineTo(x + 42, y - 190); g.closePath(); g.fill();
    g.fillStyle = '#f6f0e2'; g.beginPath(); g.arc(x, y - 152, 21, 0, 7); g.fill();
    g.strokeStyle = '#33414e'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(x, y - 152); g.lineTo(x, y - 167); g.moveTo(x, y - 152); g.lineTo(x + 12, y - 146); g.stroke();
    const stalls = [[-150, 40, '#c94f42'], [-70, 78, '#4d7fa8'], [80, 74, '#7fae6d'], [155, 34, '#e8b04b'], [-140, -36, '#b0578d'], [145, -40, '#2e7d74']];
    for (const [dx, dy, color] of stalls) {
      shadow(g, x + dx, y + dy + 8, 52, 12);
      g.fillStyle = '#8a6a48'; g.fillRect(x + dx - 44, y + dy - 26, 88, 30);
      for (let s = 0; s < 6; s++) {
        g.fillStyle = s % 2 ? '#f6f0e2' : color;
        g.beginPath();
        g.moveTo(x + dx - 52 + s * 17.3, y + dy - 26);
        g.lineTo(x + dx - 34 + s * 17.3, y + dy - 62);
        g.lineTo(x + dx - 17 + s * 17.3, y + dy - 62);
        g.lineTo(x + dx - 35 + s * 17.3, y + dy - 26);
        g.closePath(); g.fill();
      }
      g.fillStyle = '#e8b04b';
      for (let c = 0; c < 5; c++) { g.beginPath(); g.arc(x + dx - 30 + c * 15, y + dy - 14, 6, 0, 7); g.fill(); }
    }
  } else if (lm.kind === 'windmill') {
    shadow(g, x + 16, y + 10, 74, 16);
    g.fillStyle = '#f2e3c6';
    g.beginPath(); g.moveTo(x - 52, y + 30); g.lineTo(x - 30, y - 170); g.lineTo(x + 30, y - 170); g.lineTo(x + 52, y + 30); g.closePath(); g.fill();
    g.fillStyle = '#8a5a44';
    g.beginPath(); g.moveTo(x - 40, y - 170); g.lineTo(x, y - 224); g.lineTo(x + 40, y - 170); g.closePath(); g.fill();
    g.fillStyle = '#5d4030'; g.fillRect(x - 13, y - 24, 26, 54);
    g.fillStyle = '#ffe9a8'; g.fillRect(x - 10, y - 120, 20, 24);
    const a = time * 0.55;
    g.strokeStyle = '#6d4c2f'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ang = a + (i * Math.PI) / 2;
      const ex = x + Math.cos(ang) * 128, ey = y - 196 + Math.sin(ang) * 128;
      g.beginPath(); g.moveTo(x, y - 196); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = 'rgba(246,240,226,0.92)';
      const px = -Math.sin(ang), py = Math.cos(ang);
      g.beginPath();
      g.moveTo(x + Math.cos(ang) * 34, y - 196 + Math.sin(ang) * 34);
      g.lineTo(ex, ey); g.lineTo(ex + px * 34, ey + py * 34);
      g.lineTo(x + Math.cos(ang) * 34 + px * 34, y - 196 + Math.sin(ang) * 34 + py * 34);
      g.closePath(); g.fill();
    }
    g.fillStyle = '#33414e'; g.beginPath(); g.arc(x, y - 196, 11, 0, 7); g.fill();
    house(g, x + 130, y + 44, 84, 62, '#e8d8b8', '#b0573f');
  } else if (lm.kind === 'bridge') {
    // Stone arch bridge over the Liss, lamp posts and parapets.
    g.fillStyle = '#9aa7ad'; g.fillRect(x - 150, y - 44, 300, 88);
    g.fillStyle = '#b8c4c9'; g.fillRect(x - 150, y - 44, 300, 16); g.fillRect(x - 150, y + 28, 300, 16);
    g.fillStyle = '#d9c49a'; g.fillRect(x - 150, y - 28, 300, 56);
    g.strokeStyle = 'rgba(120,130,135,0.8)'; g.lineWidth = 3;
    for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(x + i * 28, y - 44); g.lineTo(x + i * 28, y - 28); g.stroke(); }
    g.fillStyle = '#7d8b96';
    g.beginPath(); g.arc(x, y + 44, 62, Math.PI, 0); g.lineTo(x + 62, y + 90); g.lineTo(x - 62, y + 90); g.closePath(); g.fill();
    for (const dx of [-128, 0, 128]) {
      g.strokeStyle = '#33414e'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(x + dx, y - 40); g.lineTo(x + dx, y - 96); g.stroke();
      g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(x + dx, y - 104, 10, 0, 7); g.fill();
      g.strokeStyle = '#33414e'; g.lineWidth = 2; g.stroke();
    }
  } else if (lm.kind === 'observatory') {
    shadow(g, x + 14, y + 10, 92, 18);
    g.fillStyle = '#dfe6ea'; g.fillRect(x - 78, y - 96, 156, 118);
    g.fillStyle = '#8fb7d9';
    g.beginPath(); g.arc(x, y - 96, 82, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = '#33414e';
    g.save(); g.translate(x, y - 150); g.rotate(-0.62);
    g.fillRect(-13, -118, 26, 128);
    g.fillStyle = '#e8b04b'; g.fillRect(-17, -132, 34, 18);
    g.restore();
    g.fillStyle = '#ffe9a8';
    for (const dx of [-48, 0, 48]) g.fillRect(x + dx - 11, y - 62, 22, 30);
    g.fillStyle = '#5d4030'; g.fillRect(x - 14, y - 34, 28, 56);
    house(g, x + 150, y + 40, 76, 56, '#e8d8b8', '#4d7fa8');
  } else if (lm.kind === 'shrine') {
    shadow(g, x, y + 16, 110, 20);
    g.fillStyle = '#6b4a3a'; g.fillRect(x - 95, y + 2, 190, 22);
    g.fillStyle = '#8a5a44'; g.fillRect(x - 78, y - 18, 156, 22);
    for (const dx of [-64, 64]) { g.fillStyle = '#c94f42'; g.fillRect(x + dx - 11, y - 150, 22, 136); }
    g.fillStyle = '#a83a2e';
    g.beginPath();
    g.moveTo(x - 128, y - 150); g.quadraticCurveTo(x, y - 196, x + 128, y - 150);
    g.lineTo(x + 104, y - 128); g.quadraticCurveTo(x, y - 164, x - 104, y - 128);
    g.closePath(); g.fill();
    // The ember flame, breathing.
    const fl = 1 + Math.sin(time * 6) * 0.12;
    g.fillStyle = '#5d4030'; g.fillRect(x - 30, y - 58, 60, 34);
    const fg = g.createRadialGradient(x, y - 78, 4, x, y - 78, 52 * fl);
    fg.addColorStop(0, 'rgba(255,240,190,0.95)'); fg.addColorStop(0.45, 'rgba(242,140,60,0.85)'); fg.addColorStop(1, 'rgba(210,70,40,0)');
    g.fillStyle = fg; g.beginPath(); g.arc(x, y - 78, 52 * fl, 0, 7); g.fill();
    g.fillStyle = '#fff3c9';
    g.beginPath(); g.moveTo(x, y - 128 * fl); g.quadraticCurveTo(x + 17, y - 84, x, y - 58);
    g.quadraticCurveTo(x - 17, y - 84, x, y - 128 * fl); g.fill();
    for (const dx of [-120, 120]) {
      g.fillStyle = '#9aa7ad'; g.fillRect(x + dx - 13, y - 66, 26, 66);
      g.fillStyle = '#ffe9a8'; g.fillRect(x + dx - 9, y - 82, 18, 18);
      g.fillStyle = '#7d8b96'; g.beginPath(); g.moveTo(x + dx - 17, y - 82); g.lineTo(x + dx, y - 100); g.lineTo(x + dx + 17, y - 82); g.closePath(); g.fill();
    }
  } else if (lm.kind === 'camp') {
    for (const [dx, dy, color] of [[-110, 30, '#7fae6d'], [0, 58, '#d96c47'], [110, 26, '#4d7fa8'], [-40, -34, '#e8b04b']]) {
      shadow(g, x + dx, y + dy + 8, 58, 13);
      g.fillStyle = color;
      g.beginPath(); g.moveTo(x + dx - 58, y + dy + 6); g.lineTo(x + dx, y + dy - 76); g.lineTo(x + dx + 58, y + dy + 6); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.beginPath(); g.moveTo(x + dx, y + dy - 76); g.lineTo(x + dx + 58, y + dy + 6); g.lineTo(x + dx + 12, y + dy + 6); g.closePath(); g.fill();
      g.fillStyle = '#33402e';
      g.beginPath(); g.moveTo(x + dx - 15, y + dy + 6); g.lineTo(x + dx, y + dy - 34); g.lineTo(x + dx + 15, y + dy + 6); g.closePath(); g.fill();
    }
    const fl = 1 + Math.sin(time * 7 + 2) * 0.15;
    g.fillStyle = 'rgba(242,140,60,0.9)';
    g.beginPath(); g.arc(x + 62, y + 78, 17 * fl, 0, 7); g.fill();
    g.fillStyle = '#fff3c9'; g.beginPath(); g.arc(x + 62, y + 74, 8 * fl, 0, 7); g.fill();
  } else if (lm.kind === 'ruin') {
    shadow(g, x, y + 22, 130, 22);
    g.fillStyle = 'rgba(87,179,189,0.55)';
    g.beginPath(); g.ellipse(x, y + 34, 165, 62, 0, 0, 7); g.fill();
    const cols = [[-120, 96], [-72, 150], [-24, 118], [30, 168], [82, 104], [126, 66]];
    for (const [dx, h] of cols) {
      g.fillStyle = '#b9b3a4'; g.fillRect(x + dx - 15, y + 26 - h, 30, h);
      g.fillStyle = '#d8d2c2'; g.fillRect(x + dx - 19, y + 26 - h, 38, 13);
      g.fillStyle = 'rgba(90,110,90,0.55)';
      g.fillRect(x + dx - 15, y + 26 - h + 30, 30, 10);
    }
    g.fillStyle = '#c9c2ae';
    g.save(); g.translate(x - 40, y + 52); g.rotate(0.5); g.fillRect(-52, -13, 104, 26); g.restore();
    g.save(); g.translate(x + 78, y + 60); g.rotate(-0.35); g.fillRect(-40, -11, 80, 22); g.restore();
  }

}

export function drawLandmarkBanner(g, lm) {
  const { x, y } = lm;
  g.font = '700 25px Georgia, serif'; g.textAlign = 'center';
  const w = g.measureText(lm.name).width + 30;
  g.fillStyle = 'rgba(34,48,31,0.82)';
  roundRect(g, x - w / 2, y + 58, w, 36, 10); g.fill();
  g.fillStyle = '#f4e7c8'; g.fillText(lm.name, x, y + 84);
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

export function drawPerson(g, x, y, color, face, phase, scale = 1, satchel = false) {
  const bob = Math.abs(Math.sin(phase)) * 4;
  shadow(g, x, y + 4, 17 * scale, 6 * scale);
  g.strokeStyle = '#3c4a3a'; g.lineWidth = 7 * scale; g.lineCap = 'round';
  const swing = Math.sin(phase) * 11;
  g.beginPath(); g.moveTo(x, y - 20 * scale); g.lineTo(x + swing * scale, y); g.stroke();
  g.beginPath(); g.moveTo(x, y - 20 * scale); g.lineTo(x - swing * scale, y); g.stroke();
  g.fillStyle = color;
  roundRect(g, x - 13 * scale, y - 52 * scale - bob, 26 * scale, 36 * scale, 9 * scale); g.fill();
  g.strokeStyle = color; g.lineWidth = 6.5 * scale;
  g.beginPath(); g.moveTo(x, y - 44 * scale - bob); g.lineTo(x - swing * 0.8 * scale, y - 22 * scale - bob); g.stroke();
  g.beginPath(); g.moveTo(x, y - 44 * scale - bob); g.lineTo(x + swing * 0.8 * scale, y - 22 * scale - bob); g.stroke();
  if (satchel) {
    g.fillStyle = '#a8743c';
    roundRect(g, x + face * 8 * scale, y - 40 * scale - bob, 20 * scale, 18 * scale, 4); g.fill();
    g.fillStyle = '#f4e7c8'; g.fillRect(x + face * 8 * scale + 3, y - 44 * scale - bob, 14 * scale, 8 * scale);
  }
  g.fillStyle = '#f0c297';
  g.beginPath(); g.arc(x, y - 64 * scale - bob, 12.5 * scale, 0, 7); g.fill();
  g.fillStyle = '#5d4030';
  g.beginPath(); g.arc(x, y - 68 * scale - bob, 12.5 * scale, Math.PI * 1.02, Math.PI * 1.98); g.fill();
  g.fillStyle = '#2e7d74';
  g.beginPath(); g.ellipse(x, y - 74 * scale - bob, 17 * scale, 5.5 * scale, 0, 0, 7); g.fill();
  g.fillRect(x - 10 * scale, y - 88 * scale - bob, 20 * scale, 14 * scale);
}

export function drawCart(g, cart, time, rider = false) {
  g.save(); g.translate(cart.x, cart.y); g.rotate(cart.angle);
  shadow(g, 0, 26, 96, 20);
  // Horse, galloping legs and flowing mane.
  const gallop = Math.sin(cart.horsePhase);
  g.strokeStyle = '#6d4c2f'; g.lineWidth = 8; g.lineCap = 'round';
  for (const [lx, ph] of [[86, 0], [98, 0.6], [44, 3.1], [56, 3.7]]) {
    g.beginPath(); g.moveTo(lx, 12);
    g.lineTo(lx + Math.sin(cart.horsePhase + ph) * 20, 44); g.stroke();
  }
  g.fillStyle = '#8a5f3d';
  g.beginPath(); g.ellipse(70, 0, 46, 21, 0, 0, 7); g.fill();
  g.save(); g.translate(108, -12); g.rotate(0.5 + gallop * 0.05);
  g.beginPath(); g.ellipse(16, 0, 26, 12, 0, 0, 7); g.fill();
  g.fillStyle = '#4a3220';
  g.beginPath(); g.moveTo(-8, -10); g.quadraticCurveTo(-26, 6, -14, 26); g.quadraticCurveTo(-2, 8, 4, -6); g.closePath(); g.fill();
  g.fillStyle = '#2b1d12'; g.beginPath(); g.arc(24, -4, 3.4, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = '#4a3220'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(28, -4); g.quadraticCurveTo(2, 4 + gallop * 5, -12, 22); g.stroke();
  // Shafts, bed, parcels and big spoked wheels.
  g.strokeStyle = '#6d4c2f'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(34, -14); g.lineTo(-18, -20); g.moveTo(34, 14); g.lineTo(-18, 20); g.stroke();
  g.fillStyle = '#a8743c'; roundRect(g, -86, -34, 82, 68, 8); g.fill();
  g.fillStyle = '#8a5f30'; roundRect(g, -86, -34, 82, 14, 7); g.fill();
  g.fillStyle = '#c9a86a'; g.fillRect(-74, -26, 30, 24); g.fillRect(-40, -20, 26, 20);
  g.strokeStyle = '#7a5a30'; g.lineWidth = 3;
  g.strokeRect(-74, -26, 30, 24); g.strokeRect(-40, -20, 26, 20);
  g.fillStyle = '#d94f3d'; g.fillRect(-62, -4, 24, 18);
  for (const wy of [-37, 37]) {
    g.save(); g.translate(-52, wy);
    g.strokeStyle = '#5d4030'; g.lineWidth = 7;
    g.beginPath(); g.arc(0, 0, 20, 0, 7); g.stroke();
    g.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = cart.wheel + (i * Math.PI) / 3;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); g.stroke();
    }
    g.fillStyle = '#e8b04b'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
    g.restore();
  }
  // The courier riding up front, only while driving.
  g.restore();
  if (rider) drawPerson(g, cart.x + Math.cos(cart.angle) * -2 - Math.sin(cart.angle) * 0,
    cart.y + Math.sin(cart.angle) * -2 - 14, '#2e7d74', Math.cos(cart.angle) >= 0 ? 1 : -1, 0, 0.88, true);
}

function drawMarker(g, x, y, time, color = '#e8b04b') {
  const bob = Math.sin(time * 3.2) * 8;
  g.fillStyle = 'rgba(232,176,75,0.25)';
  g.beginPath(); g.ellipse(x, y + 34, 54 + Math.sin(time * 3.2) * 7, 18, 0, 0, 7); g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - 66 + bob); g.lineTo(x - 21, y - 112 + bob); g.lineTo(x + 21, y - 112 + bob);
  g.closePath(); g.fill();
  g.beginPath(); g.arc(x, y - 122 + bob, 24, 0, 7); g.fill();
  g.fillStyle = '#fff7dd'; g.font = '900 30px Georgia, serif'; g.textAlign = 'center';
  g.fillText('!', x, y - 111 + bob);
}

export function drawScene(g, state, W, H) {
  const { camera, time } = state;
  g.fillStyle = '#2e86a3'; g.fillRect(0, 0, W, H);
  g.save();
  g.translate(W / 2, H / 2); g.scale(camera.zoom, camera.zoom); g.translate(-camera.x, -camera.y);
  const vx = camera.x - W / camera.zoom / 2 - 80, vy = camera.y - H / camera.zoom / 2 - 80;
  const vw = W / camera.zoom + 160, vh = H / camera.zoom + 160;
  g.drawImage(state.terrain, vx, vy, vw, vh, vx, vy, vw, vh);

  // Animated sparkle on sea and river.
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const y = vy + ((i * 173 + time * 26) % vh);
    const x = Math.min(vx + ((i * 291) % Math.max(60, vw * 0.3)), seaEdge(y) - 26);
    if (x > vx) { g.beginPath(); g.arc(x, y, 15, 0.2, 2.4); g.stroke(); }
  }

  // Route ribbon from courier to the current target.
  const target = currentTarget(state.quests);
  if (target) {
    g.strokeStyle = 'rgba(217,79,61,0.85)'; g.lineWidth = 7; g.setLineDash([4, 26]); g.lineCap = 'round';
    g.lineDashOffset = -time * 60;
    g.beginPath(); g.moveTo(state.player.x, state.player.y);
    g.quadraticCurveTo((state.player.x + target.place.x) / 2, (state.player.y + target.place.y) / 2 - 90,
      target.place.x, target.place.y + 30);
    g.stroke(); g.setLineDash([]);
  }

  // Depth-sorted world: rocks, waystones, sheep, landmarks, trees, people, cart.
  const items = [];
  for (const r of state.nature.rocks) if (r.x > vx && r.x < vx + vw && r.y > vy && r.y < vy + vh)
    items.push({ y: r.y, draw: () => {
      shadow(g, r.x + 8, r.y + 6, 26 * r.s, 9 * r.s);
      g.fillStyle = '#9aa7ad';
      g.beginPath(); g.ellipse(r.x, r.y - 12 * r.s, 26 * r.s, 19 * r.s, r.rot, 0, 7); g.fill();
      g.fillStyle = '#b8c4c9';
      g.beginPath(); g.ellipse(r.x - 7 * r.s, r.y - 20 * r.s, 15 * r.s, 10 * r.s, r.rot, 0, 7); g.fill();
    }});
  for (const s of state.quests.stones) items.push({ y: s.y, draw: () => {
    shadow(g, s.x, s.y + 6, 26, 9);
    g.fillStyle = s.found ? '#9fd8c9' : '#8d99a3';
    g.beginPath(); g.moveTo(s.x - 17, s.y + 4); g.lineTo(s.x - 9, s.y - 62); g.lineTo(s.x + 11, s.y - 70); g.lineTo(s.x + 18, s.y + 4); g.closePath(); g.fill();
    g.strokeStyle = s.found ? '#2e7d74' : 'rgba(70,85,95,0.8)'; g.lineWidth = 3.4;
    g.beginPath(); g.arc(s.x, s.y - 40, 9, 0, 7); g.stroke();
    if (!s.found) {
      g.fillStyle = `rgba(159,216,201,${0.35 + Math.sin(time * 2.4 + s.x) * 0.2})`;
      g.beginPath(); g.arc(s.x, s.y - 40, 17, 0, 7); g.fill();
    }
  }});
  for (const sh of state.sheep) items.push({ y: sh.y, draw: () => {
    const graze = Math.sin(time * 0.7 + sh.phase) > 0.2;
    shadow(g, sh.x, sh.y + 5, 24, 8);
    g.fillStyle = '#f6f0e2';
    for (const [dx, dy] of [[-14, -14], [0, -20], [14, -14], [-7, -8], [8, -8]]) {
      g.beginPath(); g.arc(sh.x + dx, sh.y + dy, 13, 0, 7); g.fill();
    }
    g.fillStyle = '#4a4038';
    g.beginPath(); g.ellipse(sh.x + 24, sh.y + (graze ? -2 : -16), 9, 7, 0.4, 0, 7); g.fill();
    g.strokeStyle = '#4a4038'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(sh.x - 10, sh.y - 4); g.lineTo(sh.x - 10, sh.y + 6);
    g.moveTo(sh.x + 12, sh.y - 4); g.lineTo(sh.x + 12, sh.y + 6); g.stroke();
  }});
  for (const lm of LANDMARKS) items.push({ y: lm.kind === 'bridge' ? lm.y - 90 : lm.y + 40, draw: () => drawLandmark(g, lm, time) });
  for (const t of state.nature.trees)
    if (t.x > vx - 60 && t.x < vx + vw + 60 && t.y > vy - 60 && t.y < vy + vh + 140)
      items.push({ y: t.y, draw: () => drawTree(g, t, time) });
  for (const n of state.npcs) items.push({ y: n.y, draw: () => drawPerson(g, n.x, n.y, n.color, n.face, n.phase, 0.92) });
  // River boats sailing the Liss.
  for (const b of state.boats) {
    const seg = clamp(b.t, 0, 0.999) * (RIVER.length - 1);
    const i = Math.floor(seg), f = seg - i;
    const bx = RIVER[i][0] + (RIVER[i + 1][0] - RIVER[i][0]) * f;
    const by = RIVER[i][1] + (RIVER[i + 1][1] - RIVER[i][1]) * f;
    items.push({ y: by, draw: () => {
      g.fillStyle = '#6d4c2f';
      g.beginPath(); g.moveTo(bx - 40, by); g.lineTo(bx + 40, by); g.lineTo(bx + 24, by + 19); g.lineTo(bx - 24, by + 19); g.closePath(); g.fill();
      g.strokeStyle = '#5d4030'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by - 70); g.stroke();
      g.fillStyle = b.color;
      g.beginPath(); g.moveTo(bx + 3, by - 68); g.lineTo(bx + 3, by - 5); g.lineTo(bx + 36, by - 5); g.closePath(); g.fill();
    }});
  }
  if (!state.driving) {
    items.push({ y: state.cart.y + 20, draw: () => drawCart(g, state.cart, time) });
    const p = state.player;
    items.push({ y: p.y, draw: () => {
      if (p.swimming) {
        g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3.4;
        g.beginPath(); g.ellipse(p.x, p.y - 6, 30 + Math.sin(time * 5) * 5, 11, 0, 0, 7); g.stroke();
      }
      drawPerson(g, p.x, p.y, '#2e7d74', p.face, p.moving ? p.walkPhase : 0, 1.06, true);
      // Courier flag so the character reads at a glance.
      g.strokeStyle = '#5d4030'; g.lineWidth = 3.4;
      g.beginPath(); g.moveTo(p.x - 14, p.y - 30); g.lineTo(p.x - 14, p.y - 104); g.stroke();
      g.fillStyle = '#d94f3d';
      const wave = Math.sin(time * 6) * 4;
      g.beginPath(); g.moveTo(p.x - 14, p.y - 104); g.lineTo(p.x + 22, p.y - 94 + wave); g.lineTo(p.x - 14, p.y - 82); g.closePath(); g.fill();
    }});
  } else {
    items.push({ y: state.cart.y + 20, draw: () => drawCart(g, state.cart, time, true) });
  }
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();
  for (const lm of LANDMARKS)
    if (lm.x > vx - 160 && lm.x < vx + vw + 160 && lm.y > vy - 160 && lm.y < vy + vh + 160)
      drawLandmarkBanner(g, lm);

  if (target) drawMarker(g, target.place.x, target.place.y - 60, time);
  if (state.input.waypoint && !state.driving) {
    g.strokeStyle = '#fff7dd'; g.lineWidth = 3.4;
    g.beginPath(); g.arc(state.input.waypoint.x, state.input.waypoint.y, 15 + Math.sin(time * 5) * 3, 0, 7); g.stroke();
    g.fillStyle = '#d94f3d';
    g.beginPath(); g.arc(state.input.waypoint.x, state.input.waypoint.y, 5, 0, 7); g.fill();
  }
  for (const pt of state.particles) {
    g.globalAlpha = clamp(pt.life / pt.max, 0, 1);
    g.fillStyle = pt.spark ? pt.color : pt.color + (0.32 * pt.life / pt.max) + ')';
    g.beginPath(); g.arc(pt.x, pt.y, pt.size, 0, 7); g.fill();
  }
  g.globalAlpha = 1;

  // Drifting cloud shadows sell the scale of the world.
  g.fillStyle = 'rgba(50,80,60,0.13)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 733 + time * 22) % (WORLD.w + 700)) - 350;
    const cy = 300 + ((i * 397) % 1800);
    g.beginPath(); g.ellipse(cx, cy, 260, 84, 0.2, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx + 150, cy + 30, 180, 62, 0.2, 0, 7); g.fill();
  }
  g.restore();

  // Warm vignette.
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(24,36,28,0.34)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

function parchmentCard(g, x, y, w, h) {
  g.fillStyle = 'rgba(34,48,31,0.35)';
  roundRect(g, x + 4, y + 6, w, h, 14); g.fill();
  g.fillStyle = COLORS.parchment;
  roundRect(g, x, y, w, h, 14); g.fill();
  g.strokeStyle = COLORS.parchmentEdge; g.lineWidth = 3; g.stroke();
}

export function drawHud(g, state, W, H) {
  const q = state.quests, task = taskText(q);
  // Task card: the job, always readable.
  parchmentCard(g, 18, 16, 458, 104);
  g.textAlign = 'left';
  g.fillStyle = COLORS.red; g.font = '900 15px Georgia, serif';
  g.fillText(state.driving ? 'BY HORSE CART' : 'ON FOOT', 38, 44);
  g.fillStyle = COLORS.ink; g.font = '900 25px Georgia, serif';
  g.fillText(task.title, 38, 76);
  g.font = '600 17px Georgia, serif'; g.fillStyle = '#5a4a30';
  g.fillText(task.body, 38, 100);

  // Coins, deliveries, waystones.
  parchmentCard(g, 18, 132, 458, 46);
  g.font = '900 19px Georgia, serif'; g.fillStyle = COLORS.ink;
  const stones = q.stones.filter((s) => s.found).length;
  g.fillText(`Coins ${q.coins}  ·  Parcels ${q.delivered}/8  ·  ◆ ${stones}/12 waystones`, 38, 162);

  drawMinimap(g, state, W);

  // Bottom bar: stamina or cart speed, plus controls.
  parchmentCard(g, 18, H - 92, 470, 74);
  g.font = '700 16px Georgia, serif'; g.fillStyle = COLORS.ink;
  if (state.driving) {
    g.fillText(`Cart speed ${Math.abs(Math.round(state.cart.speed / 9))} km/h · roads are faster`, 38, H - 62);
    g.fillStyle = '#d9c49a'; roundRect(g, 38, H - 54, 420, 12, 6); g.fill();
    g.fillStyle = COLORS.teal;
    roundRect(g, 38, H - 54, 420 * clamp(Math.abs(state.cart.speed) / 560, 0, 1), 12, 6); g.fill();
  } else {
    g.fillText('Stamina', 38, H - 62);
    g.fillStyle = '#d9c49a'; roundRect(g, 118, H - 74, 340, 13, 6); g.fill();
    g.fillStyle = '#7fae6d';
    roundRect(g, 118, H - 74, 340 * state.player.stamina, 13, 6); g.fill();
    g.font = '600 15px Georgia, serif'; g.fillStyle = '#5a4a30';
    g.fillText(state.nearCart ? 'Press F to ride the horse cart!' : 'WASD / click to walk · Shift run · F cart · M map', 38, H - 36);
  }
  if (state.driving) {
    g.font = '600 15px Georgia, serif'; g.fillStyle = '#5a4a30';
    g.fillText('W/S pace · A/D steer · F hop off · M map', 38, H - 27);
  }

  // Compass ribbon with the target bearing.
  const target = currentTarget(q);
  if (target) {
    const d = Math.round(dist(state.player.x, state.player.y, target.place.x, target.place.y) / 10);
    parchmentCard(g, W / 2 - 150, 16, 300, 48);
    g.textAlign = 'center'; g.fillStyle = COLORS.ink; g.font = '900 20px Georgia, serif';
    const ang = Math.atan2(target.place.y - state.player.y, target.place.x - state.player.x);
    g.save(); g.translate(W / 2 - 134, 40); g.rotate(ang);
    g.fillStyle = COLORS.red;
    g.beginPath(); g.moveTo(15, 0); g.lineTo(-9, -8); g.lineTo(-4, 0); g.lineTo(-9, 8); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = COLORS.ink;
    g.fillText(`${target.place.name} · ${d} m`, W / 2 + 18, 47);
    g.textAlign = 'left';
  }

  if (state.toast && state.time < state.toast.until) {
    g.font = '900 24px Georgia, serif';
    const w = Math.min(W - 80, g.measureText(state.toast.text).width + 56);
    parchmentCard(g, W / 2 - w / 2, H - 150, w, 56);
    g.textAlign = 'center'; g.fillStyle = COLORS.ink;
    g.fillText(state.toast.text, W / 2, H - 114);
    g.textAlign = 'left';
  }

  if (!state.started) {
    g.fillStyle = 'rgba(23,37,31,0.42)'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.font = '900 74px Georgia, serif';
    g.fillStyle = 'rgba(34,48,31,0.85)';
    g.fillText(TITLE, W / 2 + 4, H * 0.34 + 5);
    g.fillStyle = '#f4e7c8';
    g.fillText(TITLE, W / 2, H * 0.34);
    g.font = 'italic 700 27px Georgia, serif'; g.fillStyle = '#ffe9a8';
    g.fillText('Cross the open world on foot or by horse cart.', W / 2, H * 0.34 + 48);
    g.fillText('Follow the red route. Deliver every parcel.', W / 2, H * 0.34 + 84);
    g.font = '900 24px Georgia, serif'; g.fillStyle = '#ffffff';
    g.fillText('Click or press WASD to begin · M for the map', W / 2, H * 0.34 + 140);
    g.textAlign = 'left';
  }
}

function mapTransform(x, y, w, h) {
  return [x + (0 / WORLD.w) * w, y, w / WORLD.w, h / WORLD.h];
}

export function drawMinimap(g, state, W) {
  const w = 232, h = 164, x = W - w - 18, y = 16;
  parchmentCard(g, x - 6, y - 6, w + 12, h + 12);
  g.save();
  roundRect(g, x, y, w, h, 9); g.clip();
  drawMapLand(g, x, y, w, h, false);
  // Route to target.
  const target = currentTarget(state.quests);
  const sx = (wx) => x + (wx / WORLD.w) * w, sy = (wy) => y + (wy / WORLD.h) * h;
  if (target) {
    g.strokeStyle = COLORS.red; g.lineWidth = 3; g.setLineDash([2, 7]); g.lineCap = 'round';
    g.lineDashOffset = -state.time * 26;
    g.beginPath(); g.moveTo(sx(state.player.x), sy(state.player.y));
    g.lineTo(sx(target.place.x), sy(target.place.y)); g.stroke(); g.setLineDash([]);
    g.fillStyle = COLORS.red;
    g.beginPath(); g.arc(sx(target.place.x), sy(target.place.y), 6.5, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  }
  // Player arrow.
  g.save(); g.translate(sx(state.player.x), sy(state.player.y));
  g.rotate(state.driving ? state.cart.angle : state.player.face > 0 ? 0 : Math.PI);
  g.fillStyle = '#22301f';
  g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -6); g.lineTo(-3, 0); g.lineTo(-7, 6); g.closePath(); g.fill();
  g.restore();
  g.restore();
  g.font = '900 14px Georgia, serif'; g.fillStyle = COLORS.ink; g.textAlign = 'left';
  g.fillText('MAP · M', x + 8, y + h - 8);
}

function drawMapLand(g, x, y, w, h, labels) {
  const sx = (wx) => x + (wx / WORLD.w) * w, sy = (wy) => y + (wy / WORLD.h) * h;
  g.fillStyle = '#a8c46e'; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(214,164,92,0.6)';
  g.beginPath(); g.ellipse(sx(3050), sy(1350), w * 0.19, h * 0.33, 0.3, 0, 7); g.fill();
  // Sea.
  g.fillStyle = '#2e86a3';
  g.beginPath(); g.moveTo(x, y);
  for (let wy = 0; wy <= WORLD.h; wy += 120) g.lineTo(sx(seaEdge(wy)), sy(wy));
  g.lineTo(x, y + h); g.closePath(); g.fill();
  // Mountains.
  g.fillStyle = '#7d8b96';
  for (let i = 0; i < 14; i++) {
    const mx = sx(560 + i * 200), my = sy(150);
    g.beginPath(); g.moveTo(mx - w * 0.028, my + h * 0.03); g.lineTo(mx, my - h * 0.045); g.lineTo(mx + w * 0.028, my + h * 0.03); g.closePath(); g.fill();
  }
  // River and roads.
  g.strokeStyle = '#57b3bd'; g.lineWidth = Math.max(3, w * 0.012); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); RIVER.forEach(([rx, ry], i) => i ? g.lineTo(sx(rx), sy(ry)) : g.moveTo(sx(rx), sy(ry))); g.stroke();
  g.strokeStyle = '#e3cd9c'; g.lineWidth = Math.max(2.4, w * 0.009);
  for (const road of ROADS) {
    g.beginPath(); road.forEach(([rx, ry], i) => i ? g.lineTo(sx(rx), sy(ry)) : g.moveTo(sx(rx), sy(ry))); g.stroke();
  }
  // Landmarks.
  for (const lm of LANDMARKS) {
    g.fillStyle = lm.color;
    g.beginPath(); g.arc(sx(lm.x), sy(lm.y), labels ? 9 : 4.6, 0, 7); g.fill();
    g.strokeStyle = '#22301f'; g.lineWidth = 1.8; g.stroke();
    if (labels) {
      g.font = '900 21px Georgia, serif'; g.textAlign = 'center';
      g.fillStyle = 'rgba(244,231,200,0.88)';
      const tw = g.measureText(lm.name).width + 16;
      roundRect(g, sx(lm.x) - tw / 2, sy(lm.y) + 13, tw, 30, 8); g.fill();
      g.fillStyle = COLORS.ink;
      g.fillText(lm.name, sx(lm.x), sy(lm.y) + 35);
    }
  }
  g.textAlign = 'left';
}

export function drawFullMap(g, state, W, H) {
  g.fillStyle = 'rgba(23,37,31,0.72)'; g.fillRect(0, 0, W, H);
  const w = Math.min(W - 90, (H - 150) * (WORLD.w / WORLD.h)), h = w * (WORLD.h / WORLD.w);
  const x = (W - w) / 2, y = (H - h) / 2 + 26;
  parchmentCard(g, x - 16, y - 58, w + 32, h + 86);
  g.textAlign = 'center'; g.fillStyle = COLORS.ink;
  g.font = '900 34px Georgia, serif';
  g.fillText('The Saltmarsh — Courier Route Map', W / 2, y - 18);
  g.save(); roundRect(g, x, y, w, h, 10); g.clip();
  drawMapLand(g, x, y, w, h, true);
  const sx = (wx) => x + (wx / WORLD.w) * w, sy = (wy) => y + (wy / WORLD.h) * h;
  // Whole delivery route in order.
  g.strokeStyle = 'rgba(217,79,61,0.75)'; g.lineWidth = 4; g.setLineDash([3, 11]); g.lineCap = 'round';
  g.lineDashOffset = -state.time * 30;
  g.beginPath();
  const stops = ['port', 'market', 'windmill', 'bridge', 'observatory', 'shrine', 'ruin', 'pinewatch', 'port'];
  stops.forEach((id, i) => {
    const lm = LANDMARKS.find((l) => l.id === id);
    i ? g.lineTo(sx(lm.x), sy(lm.y)) : g.moveTo(sx(lm.x), sy(lm.y));
  });
  g.stroke(); g.setLineDash([]);
  for (const s of state.quests.stones) {
    g.fillStyle = s.found ? '#2e7d74' : 'rgba(90,100,110,0.65)';
    g.save(); g.translate(sx(s.x), sy(s.y)); g.rotate(Math.PI / 4);
    g.fillRect(-5, -5, 10, 10); g.restore();
  }
  const target = currentTarget(state.quests);
  if (target) {
    g.strokeStyle = COLORS.red; g.lineWidth = 4;
    g.beginPath(); g.arc(sx(target.place.x), sy(target.place.y), 17 + Math.sin(state.time * 4) * 3, 0, 7); g.stroke();
  }
  g.save(); g.translate(sx(state.player.x), sy(state.player.y));
  g.fillStyle = '#22301f';
  g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
  g.fillStyle = '#f4e7c8'; g.font = '900 13px Georgia, serif'; g.textAlign = 'center';
  g.fillText('YOU', 0, -16);
  g.restore();
  g.restore();
  g.font = '700 19px Georgia, serif'; g.fillStyle = '#5a4a30'; g.textAlign = 'center';
  const task = taskText(state.quests);
  g.fillText(`${task.title}   ·   Press M or click to close`, W / 2, y + h + 24);
  g.textAlign = 'left';
}
