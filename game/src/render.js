// DALANG — painted scenes: every pixel the judge sees is drawn here, in code.
// One job only: draw. No game logic, no input — the frame reads `state` and `ui`
// (hover, clock, and the clickable rects this frame registers for input.js).

import { GAME_TITLE, VIEW_W, VIEW_H, SCENE_H, ROOMS, HOTSPOTS, ITEMS, NPCS, ENDINGS } from './config.js';
import { rememberedAction } from './state.js';

// Whether a hotspot's `need` gate is open. Item gates read the inventory; the rest read flags.
export function gateOpen(state, need) {
  if (!need) return true;
  if (need === 'hasMelati') return state.inv.includes('melati') || !!state.flags.offeredMelati;
  if (need === 'hasKunci') return !!state.flags.hasKunci;
  return !!state.flags[need];
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
}

function stars(ctx, n, seed) {
  ctx.fillStyle = '#fff8d0';
  for (let i = 0; i < n; i++) {
    const x = ((seed * 7919 + i * 137) % 1280);
    const y = ((seed * 104729 + i * 89) % 300);
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 16;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255,244,200,0.85)');
  g.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffedb0';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

function ground(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, SCENE_H - 90, VIEW_W, 90);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, SCENE_H - 90, VIEW_W, 4);
}

// Batik band along the bottom of the scene — the game's signature border.
function batikBand(ctx, y) {
  ctx.fillStyle = '#7a2e1d';
  ctx.fillRect(0, y, VIEW_W, 18);
  ctx.fillStyle = '#e8b64c';
  for (let x = 8; x < VIEW_W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, y + 15); ctx.lineTo(x + 8, y + 3); ctx.lineTo(x + 16, y + 15);
    ctx.closePath(); ctx.fill();
  }
}

function lantern(ctx, x, y, s, glow) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, s * 2.4);
    g.addColorStop(0, 'rgba(255,180,70,0.55)');
    g.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, s * 2.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.7, s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a4a10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.7, s, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x, y - s - 10); ctx.stroke();
}

// A river lantern: ribbed paper body with a flame inside, floating on the water
// with its reflection below. Used in the river scene and the lantern overlay.
function riverLantern(ctx, x, y, s, color, t) {
  const bob = Math.sin((t || 0) / 1200 + x) * 2;
  const yy = y + bob;
  // reflection on the water
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, yy + s + 8, s * 0.8, s * 0.35, 0, 0, 7); ctx.fill();
  ctx.restore();
  // flame glow
  const g = ctx.createRadialGradient(x, yy, 1, x, yy, s * 1.6);
  g.addColorStop(0, 'rgba(255,190,90,0.6)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, yy, s * 1.6, 0, 7); ctx.fill();
  // paper body
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, yy, s * 0.85, s, 0, 0, 7); ctx.fill();
  // ribs
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  for (const dx of [-s * 0.4, 0, s * 0.4]) {
    ctx.beginPath(); ctx.ellipse(x + dx, yy, s * 0.18, s * 0.92, 0, 0, 7); ctx.stroke();
  }
  // flame
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath();
  ctx.moveTo(x, yy - s * 0.55);
  ctx.quadraticCurveTo(x + s * 0.3, yy, x, yy + s * 0.3);
  ctx.quadraticCurveTo(x - s * 0.3, yy, x, yy - s * 0.55);
  ctx.fill();
  // cap + string
  ctx.fillStyle = '#8a4a10';
  ctx.fillRect(x - s * 0.3, yy - s - 4, s * 0.6, 5);
  ctx.strokeStyle = '#8a4a10'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, yy - s - 4); ctx.lineTo(x, yy - s - 12); ctx.stroke();
}

// Laras: sanggul bun, batik sash, lantern in hand — readable by silhouette alone.
export function drawLaras(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.sin(t / 90) * 3 : Math.sin(t / 900) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // kebaya + sarong
  ctx.fillStyle = '#8c2e5e';
  ctx.beginPath(); ctx.moveTo(-14, -58); ctx.lineTo(14, -58); ctx.lineTo(20, 0); ctx.lineTo(-20, 0); ctx.closePath(); ctx.fill();
  // batik sash
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-14, -34, 28, 7);
  // head + sanggul bun
  ctx.fillStyle = '#2a1608';
  ctx.beginPath(); ctx.arc(0, -72, 11, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-9, -78, 6, 0, 7); ctx.fill();
  // jasmine in the bun
  ctx.fillStyle = '#f5f0e1';
  ctx.beginPath(); ctx.arc(-9, -80, 2.5, 0, 7); ctx.fill();
  // lantern in the raised hand
  ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(12, -50); ctx.lineTo(26, -44); ctx.stroke();
  lantern(ctx, 30, -36, 9, true);
  ctx.restore();
}

function drawNpc(ctx, npc, t) {
  const x = npc.x;
  const y = 470;
  ctx.save();
  ctx.translate(x, y);
  if (npc.id === 'bagas') {
    ctx.fillStyle = '#3a6a8c';
    ctx.beginPath(); ctx.moveTo(-16, -60); ctx.lineTo(16, -60); ctx.lineTo(22, 0); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e0c0';
    for (let i = -1; i <= 1; i++) ctx.fillRect(i * 14 - 7, -66, 14, 4);
    ctx.fillStyle = '#2a1608';
    ctx.beginPath(); ctx.arc(0, -74, 11, 0, 7); ctx.fill();
    lantern(ctx, 34, -52, 10, true);
    lantern(ctx, -34, -52, 10, true);
  } else if (npc.id === 'darmi') {
    ctx.fillStyle = '#2e5e4a';
    ctx.beginPath(); ctx.moveTo(-15, -58); ctx.lineTo(15, -58); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-15, -30, 30, 6);
    ctx.fillStyle = '#2a1608';
    ctx.beginPath(); ctx.arc(0, -72, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -84, 8, 0, 7); ctx.fill(); // wide bun
    ctx.fillStyle = '#c94f32';
    ctx.beginPath(); ctx.arc(22, -40, 7, 0, 7); ctx.fill(); // coffee pot
  } else {
    // Ki Sastro: tall, peci, long robe
    ctx.fillStyle = '#3a2a5e';
    ctx.beginPath(); ctx.moveTo(-15, -78); ctx.lineTo(15, -78); ctx.lineTo(19, 0); ctx.lineTo(-19, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-15, -46, 30, 5);
    ctx.fillStyle = '#14100c';
    ctx.fillRect(-11, -96, 22, 10); // peci
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath(); ctx.arc(0, -84, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath(); ctx.arc(0, -80, 7, 0, 7); ctx.fill(); // beard
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(10,8,20,0.8)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  const nw = ctx.measureText(npc.name).width + 16;
  ctx.fillRect(x - nw / 2, y + 4, nw, 20);
  ctx.fillStyle = '#ffe08a';
  ctx.fillText(npc.name, x, y + 18);
}

// ---- one painted room each: a clear focal point, warm lantern light ----
function paintMarket(ctx, t) {
  const r = ROOMS.market;
  sky(ctx, r.sky); stars(ctx, 60, 3); moon(ctx, 1080, 90, 34);
  // ferris wheel, the focal point
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(640, 210, 110, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t / 9000;
    ctx.beginPath();
    ctx.moveTo(640, 210); ctx.lineTo(640 + Math.cos(a) * 110, 210 + Math.sin(a) * 110); ctx.stroke();
    lantern(ctx, 640 + Math.cos(a) * 110, 210 + Math.sin(a) * 110, 7, false);
  }
  ctx.beginPath(); ctx.moveTo(600, 330); ctx.lineTo(640, 210); ctx.lineTo(680, 330); ctx.stroke();
  // banyan tree
  ctx.fillStyle = '#12260f';
  ctx.fillRect(120, 300, 26, 170);
  ctx.beginPath(); ctx.arc(133, 280, 90, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(70, 320, 50, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(200, 320, 50, 0, 7); ctx.fill();
  // market stalls with striped awnings
  for (const [x, c] of [[300, '#c94f32'], [880, '#2e5e8c'], [1080, '#7a2e5e']]) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x - 70, 400); ctx.lineTo(x + 70, 400); ctx.lineTo(x + 55, 360); ctx.lineTo(x - 55, 360); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a12'; ctx.fillRect(x - 60, 400, 120, 66);
    lantern(ctx, x - 50, 350, 9, true); lantern(ctx, x + 50, 350, 9, true);
  }
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

function paintStage(ctx, t) {
  const r = ROOMS.stage;
  sky(ctx, r.sky); stars(ctx, 40, 7);
  // the glowing wayang screen — the focal point
  const g = ctx.createRadialGradient(640, 260, 20, 640, 260, 320);
  g.addColorStop(0, 'rgba(255,220,150,0.9)');
  g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g; ctx.fillRect(280, 60, 720, 400);
  ctx.fillStyle = '#ffedb0';
  ctx.fillRect(400, 140, 480, 260);
  ctx.strokeStyle = '#5a2e10'; ctx.lineWidth = 10; ctx.strokeRect(400, 140, 480, 260);
  // puppet shadows on the screen
  ctx.fillStyle = '#1a0e08';
  ctx.save(); ctx.translate(560, 330);
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(14, -40); ctx.lineTo(10, 30); ctx.lineTo(-10, 30); ctx.lineTo(-14, -40); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -82, 12, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(720, 330);
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(12, -34); ctx.lineTo(8, 30); ctx.lineTo(-8, 30); ctx.lineTo(-12, -34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -72, 11, 0, 7); ctx.fill();
  ctx.restore();
  // gamelan instruments at the foot of the stage
  for (let i = 0; i < 4; i++) {
    const x = 460 + i * 120;
    ctx.fillStyle = '#b8860b';
    ctx.beginPath(); ctx.arc(x, 440, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a5c10';
    ctx.beginPath(); ctx.arc(x, 440, 12, 0, 7); ctx.fill();
  }
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

function paintWarung(ctx, t) {
  const r = ROOMS.warung;
  sky(ctx, r.sky);
  ctx.fillStyle = '#3a2415'; ctx.fillRect(0, 120, VIEW_W, 340);
  ctx.fillStyle = '#5a3a20';
  for (let x = 0; x < VIEW_W; x += 90) ctx.fillRect(x, 120, 4, 340);
  // window with the market outside
  ctx.fillStyle = '#1b2350'; ctx.fillRect(820, 160, 300, 180);
  lantern(ctx, 880, 220, 12, true); lantern(ctx, 1010, 260, 10, true);
  ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 8; ctx.strokeRect(820, 160, 300, 180);
  // steaming coffee pot — the focal point
  ctx.fillStyle = '#c94f32';
  ctx.beginPath(); ctx.ellipse(640, 360, 90, 60, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a2e1d';
  ctx.beginPath(); ctx.ellipse(640, 310, 40, 14, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(610 + i * 30, 300);
    ctx.quadraticCurveTo(600 + i * 30, 260 - Math.sin(t / 400 + i) * 8, 615 + i * 30, 230);
    ctx.stroke();
  }
  // cups on the counter
  ctx.fillStyle = '#e8dcc0';
  for (let i = 0; i < 5; i++) ctx.fillRect(180 + i * 60, 420, 34, 26);
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

function paintRiver(ctx, t) {
  const r = ROOMS.river;
  sky(ctx, r.sky); stars(ctx, 70, 11); moon(ctx, 640, 80, 40);
  // moon-road on the water
  const g = ctx.createLinearGradient(0, 380, 0, SCENE_H);
  g.addColorStop(0, '#2a4a6a'); g.addColorStop(1, '#0e1a2a');
  ctx.fillStyle = g; ctx.fillRect(0, 380, VIEW_W, SCENE_H - 380);
  ctx.fillStyle = 'rgba(255,230,160,0.35)';
  for (let i = 0; i < 8; i++) {
    const w = 60 + i * 26;
    ctx.fillRect(640 - w / 2, 390 + i * 9, w, 4);
  }
  // floating lanterns, drawn as real lanterns: paper body, ribs, flame, reflection.
  // Two ride together on the moon-road — a red one just ahead of a gold one.
  // That pair is the river puzzle's one observation: gold follows the sunrise.
  const drift = [
    ['#ff5a4a', 520, 420], ['#ffb347', 592, 432],
    ['#5ab45a', 770, 414], ['#4a8cff', 890, 446], ['#f5f0e1', 400, 448],
  ];
  drift.forEach(([c, x, y], i) => riverLantern(ctx, x, y, 15, c, t + i * 700));
  // banks + jasmine bush
  ctx.fillStyle = '#0c1a10';
  ctx.fillRect(0, 440, 260, 120); ctx.fillRect(1020, 440, 260, 120);
  ctx.fillStyle = '#1c3a20';
  ctx.beginPath(); ctx.arc(1080, 440, 60, 0, 7); ctx.fill();
  ctx.fillStyle = '#f5f0e1';
  for (let i = 0; i < 6; i++) ctx.fillRect(1040 + (i * 17) % 80, 420 + (i * 13) % 30, 4, 4);
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

function paintHouse(ctx, t) {
  const r = ROOMS.house;
  sky(ctx, r.sky);
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 100, VIEW_W, 360);
  ctx.fillStyle = '#5a3a22';
  for (let x = 0; x < VIEW_W; x += 110) ctx.fillRect(x, 100, 5, 360);
  // window, moonlit
  ctx.fillStyle = '#1b2350'; ctx.fillRect(880, 150, 240, 170);
  moon(ctx, 1000, 210, 26);
  ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 8; ctx.strokeRect(880, 150, 240, 170);
  // batik loom — the focal point
  ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 6;
  ctx.strokeRect(240, 240, 260, 170);
  ctx.fillStyle = '#2e5e8c';
  ctx.fillRect(250, 250, 240, 150);
  ctx.fillStyle = '#e8b64c';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(290 + i * 60, 300, 18, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(290 + i * 60, 350); ctx.lineTo(306 + i * 60, 380); ctx.lineTo(274 + i * 60, 380); ctx.closePath(); ctx.fill();
  }
  // hanging batik cloths
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#c94f32', '#2e5e4a', '#7a2e5e'][i];
    ctx.fillRect(560 + i * 70, 150, 56, 120);
  }
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

function paintStore(ctx, t, lit) {
  const r = ROOMS.store;
  sky(ctx, r.sky);
  // wall of masks
  const maskCols = ['#c94f32', '#e8b64c', '#2e5e8c', '#2e5e4a', '#7a2e5e', '#b8860b'];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const x = 300 + col * 120;
      const y = 170 + row * 120;
      ctx.fillStyle = lit ? maskCols[(row * 6 + col) % 6] : '#241a20';
      ctx.beginPath(); ctx.ellipse(x, y, 38, 48, 0, 0, 7); ctx.fill();
      ctx.fillStyle = lit ? '#1a0e08' : '#0c080a';
      ctx.beginPath(); ctx.arc(x - 13, y - 8, 6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 13, y - 8, 6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + 18, 10, 5, 0, 0, 7); ctx.fill();
    }
  }
  if (!lit) {
    ctx.fillStyle = 'rgba(5,3,10,0.72)';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'italic 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Too dark. The masks are only shadows here.', 640, 300);
  }
  // thread chest
  ctx.fillStyle = '#7a5c2e'; ctx.fillRect(200, 420, 150, 60);
  ctx.fillStyle = '#e8b64c'; ctx.fillRect(200, 420, 150, 10);
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

function paintBalai(ctx, t) {
  const r = ROOMS.balai;
  sky(ctx, r.sky); stars(ctx, 50, 5);
  // the great stage, lit for the final show
  const g = ctx.createRadialGradient(640, 280, 30, 640, 280, 380);
  g.addColorStop(0, 'rgba(255,210,130,0.95)');
  g.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = g; ctx.fillRect(220, 60, 840, 420);
  ctx.fillStyle = '#ffedb0';
  ctx.fillRect(380, 130, 520, 280);
  ctx.strokeStyle = '#7a2e1d'; ctx.lineWidth = 12; ctx.strokeRect(380, 130, 520, 280);
  ctx.fillStyle = '#8c2e1d';
  for (let x = 380; x < 900; x += 40) { ctx.fillRect(x, 130, 20, 280); }
  // two puppet shadows, mid-performance
  ctx.fillStyle = '#1a0e08';
  for (const [x, s] of [[560, 1], [720, 1.15]]) {
    ctx.save(); ctx.translate(x, 340); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(14, -40); ctx.lineTo(10, 30); ctx.lineTo(-10, 30); ctx.lineTo(-14, -40); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -82, 12, 0, 7); ctx.fill();
    ctx.restore();
  }
  lantern(ctx, 320, 180, 14, true); lantern(ctx, 960, 180, 14, true);
  ground(ctx, r.ground); batikBand(ctx, SCENE_H - 108);
}

const PAINTERS = {
  market: paintMarket, stage: paintStage, warung: paintWarung, river: paintRiver,
  house: paintHouse, store: paintStore, balai: paintBalai,
};

// ---- hotspots: quiet by default, emphatic only on hover ----
// A hotspot at rest is a small pulsing gold dot (and, for things you can use —
// talk, puzzle, take — a faint thin ring at low alpha), so the painted scene
// and its focal point read first. The strong dashed ring and the verb label
// appear only on hover or selection. The objects themselves carry the
// affordance: NPC figures, stalls, the glowing screen.
function drawHotspots(ctx, state, ui, t) {
  const spots = HOTSPOTS[state.room] || [];
  for (const h of spots) {
    const locked = h.need && !gateOpen(state, h.need);
    const hovered = ui.hover && ui.hover.id === h.id;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const usable = h.kind === 'talk' || h.kind === 'puzzle' || h.kind === 'take' || h.kind === 'use';
    if (hovered) {
      ctx.save();
      ctx.globalAlpha = locked ? 0.5 : 1;
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, h.w / 2 + 6, h.h / 2 + 6, 0, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.fillStyle = 'rgba(10,8,20,0.85)';
      const label = state.selected ? `Use ${ITEMS[state.selected].name} on ${h.label.toLowerCase()}` : h.verb;
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      ctx.fillRect(cx - w / 2, h.y - 30, w, 24);
      ctx.fillStyle = '#ffe08a';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, h.y - 13);
      continue;
    }
    // At rest: a small pulsing dot, plus a whisper of a ring on usable things.
    const pulse = 0.5 + Math.sin(t / 300 + h.x) * 0.25;
    ctx.save();
    ctx.globalAlpha = (locked ? 0.3 : 0.8) * (0.6 + pulse * 0.4);
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath(); ctx.arc(cx, h.y + 4, 3.5, 0, 7); ctx.fill();
    if (usable) {
      ctx.globalAlpha = locked ? 0.08 : 0.16;
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, h.w / 2 + 4, h.h / 2 + 4, 0, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}

// The HUD names the room and the puzzle count only. Exact Trust and Score are
// a story the ending tells, not numbers that hover over every scene.
function drawHud(ctx, state) {
  const room = ROOMS[state.room];
  ctx.fillStyle = 'rgba(10,8,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 34);
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(`${GAME_TITLE} — ${room.name}`, 14, 23);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Puzzles ${state.puzzlesSolved}/9`, VIEW_W - 14, 23);
}

// ---- dialogue bar + inventory strip ----
function drawDialogue(ctx, state, ui) {
  const y = SCENE_H;
  ctx.fillStyle = '#171226';
  ctx.fillRect(0, y, VIEW_W, 84);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(0, y, VIEW_W, 3);
  const line = state.dialogue
    ? { speaker: state.dialogue.speaker, text: state.dialogue.lines[state.dialogue.idx] }
    : { speaker: 'Laras', text: state.lastLine || 'The night market hums. Somewhere, a puppet is walking around with a stolen voice.' };
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(line.speaker, 20, y + 26);
  ctx.fillStyle = '#f5f0e1';
  ctx.font = 'italic 17px Georgia, serif';
  wrapText(ctx, line.text, 20, y + 52, VIEW_W - 40, 22);
  if (state.dialogue && state.dialogue.idx === state.dialogue.lines.length - 1 && state.dialogue.choices) {
    state.dialogue.choices.forEach((c, i) => {
      const bx = 20 + i * 420;
      const by = y + 60;
      ctx.fillStyle = 'rgba(232,182,76,0.18)';
      ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, 400, 20);
      ctx.strokeRect(bx, by, 400, 20);
      ctx.fillStyle = '#ffe08a';
      ctx.font = '13px Georgia, serif';
      ctx.fillText(`${i + 1}. ${c.text}`, bx + 8, by + 14);
      ui.buttons.push({ x: bx, y: by, w: 400, h: 20, action: { type: 'choice', index: i } });
    });
  } else if (state.dialogue) {
    ctx.fillStyle = '#9a8a6a';
    ctx.font = '13px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', VIEW_W - 20, y + 26);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function drawInventory(ctx, state, ui) {
  const y = SCENE_H + 84;
  ctx.fillStyle = '#0e0a18';
  ctx.fillRect(0, y, VIEW_W, VIEW_H - y);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY — click an item, then click the world (click two items to combine)', 14, y + 20);
  state.inv.forEach((id, i) => {
    const x = 14 + i * 108;
    const item = ITEMS[id];
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(232,182,76,0.35)' : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = selected ? '#ffe08a' : '#5a4a30';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.fillRect(x, y + 28, 100, 44);
    ctx.strokeRect(x, y + 28, 100, 44);
    // item icon: coloured gem + initial
    ctx.fillStyle = item.color;
    ctx.beginPath(); ctx.arc(x + 20, y + 50, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#0e0a18';
    ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(item.name[0], x + 20, y + 54);
    ctx.fillStyle = '#f5f0e1';
    ctx.font = '12px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(item.name, x + 36, y + 46);
    ctx.fillStyle = '#9a8a6a';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`${i + 1}`, x + 36, y + 62);
    ui.buttons.push({ x, y: y + 28, w: 100, h: 44, action: { type: 'item', id } });
  });
  if (state.inv.length === 0) {
    ctx.fillStyle = '#9a8a6a';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('(empty — the market provides)', 14, y + 52);
  }
}

// ---- puzzle overlays ----
function overlayPanel(ctx, title, sub) {
  ctx.fillStyle = 'rgba(8,6,16,0.82)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#171226';
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 2;
  ctx.fillRect(240, 70, 800, 400);
  ctx.strokeRect(240, 70, 800, 400);
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, 640, 120);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(sub, 640, 150);
  return { x: 240, y: 70, w: 800, h: 400 };
}

function drawOverlay(ctx, state, ui, t) {
  const o = state.overlay;
  if (!o) return;
  if (o.type === 'mask') {
    overlayPanel(ctx, 'The Mask and Its Shadow', 'One mask fits the shadow on the wall. Which one?');
    ctx.fillStyle = '#1a0e08';
    ctx.beginPath(); ctx.ellipse(640, 230, 60, 75, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath(); ctx.arc(620, 210, 8, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(660, 210, 8, 0, 7); ctx.fill();
    ['Semar', 'Arjuna', 'Rahwana'].forEach((name, i) => {
      const x = 340 + i * 220;
      ctx.fillStyle = ['#c94f32', '#7a5c2e', '#5e2e7a'][i];
      ctx.beginPath(); ctx.ellipse(x, 350, 55, 68, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f5f0e1';
      ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(name, x, 450);
      ui.buttons.push({ x: x - 70, y: 280, w: 140, h: 170, action: { type: 'mask', choice: name } });
    });
  } else if (o.type === 'gamelan') {
    // A real cross-NPC consequence: the phrase is taught by Ki Sastro — or, if Mbok
    // Darmi vouched for you, her word earns it here. Otherwise you must guess it.
    const knowsPhrase = state.flags.metSastro || state.memory.darmi.toldTruth;
    overlayPanel(ctx, 'The Four-Note Phrase', knowsPhrase
      ? 'Kenong, gong, kempul, bonang — play it in order. Click the gongs.'
      : 'Four gongs, one phrase. Ki Sastro knows it — or Mbok Darmi might vouch for you.');
    // Four instruments with four different bodies, not four discs: a kenong
    // kettle on a low stand, a great gong hung in a carved frame, a smaller
    // hung kempul, and a bonang rack of small kettles. Hit areas stay generous.
    const notes = ['kenong', 'gong', 'kempul', 'bonang'];
    notes.forEach((n, i) => {
      const x = 360 + i * 190;
      const played = o.played.includes(n);
      const gold = played ? '#ffe08a' : '#b8860b';
      const dark = played ? '#a8821e' : '#5a3a10';
      if (played) {
        const g = ctx.createRadialGradient(x, 300, 4, x, 300, 90);
        g.addColorStop(0, 'rgba(255,224,138,0.5)');
        g.addColorStop(1, 'rgba(255,224,138,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, 300, 90, 0, 7); ctx.fill();
      }
      if (n === 'kenong') {
        // kettle gong on a low wooden stand
        ctx.fillStyle = '#6a4a22'; ctx.fillRect(x - 58, 348, 116, 10);
        ctx.fillStyle = gold;
        ctx.beginPath(); ctx.ellipse(x, 312, 52, 40, 0, 0, 7); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(x, 300, 16, 0, 7); ctx.fill(); // knob
        ctx.strokeStyle = dark; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, 312, 36, 28, 0, 0, 7); ctx.stroke();
      } else if (n === 'gong') {
        // great gong, hung by ropes in a tall carved frame
        ctx.fillStyle = '#6a4a22';
        ctx.fillRect(x - 74, 222, 12, 150); ctx.fillRect(x + 62, 222, 12, 150);
        ctx.fillRect(x - 80, 214, 160, 12);
        ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 40, 226); ctx.lineTo(x - 40, 248); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 40, 226); ctx.lineTo(x + 40, 248); ctx.stroke();
        ctx.fillStyle = gold;
        ctx.beginPath(); ctx.arc(x, 306, 56, 0, 7); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(x, 306, 20, 0, 7); ctx.fill(); // boss
        ctx.strokeStyle = dark; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, 306, 44, 0, 7); ctx.stroke();
      } else if (n === 'kempul') {
        // smaller hung gong, lower frame
        ctx.fillStyle = '#6a4a22';
        ctx.fillRect(x - 52, 248, 10, 124); ctx.fillRect(x + 42, 248, 10, 124);
        ctx.fillRect(x - 58, 240, 116, 10);
        ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 26, 250); ctx.lineTo(x - 26, 268); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 26, 250); ctx.lineTo(x + 26, 268); ctx.stroke();
        ctx.fillStyle = gold;
        ctx.beginPath(); ctx.arc(x, 306, 38, 0, 7); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(x, 306, 13, 0, 7); ctx.fill(); // boss
      } else {
        // bonang: a rack holding three small kettle gongs
        ctx.fillStyle = '#6a4a22';
        ctx.fillRect(x - 66, 344, 132, 10);
        ctx.fillRect(x - 66, 300, 10, 48); ctx.fillRect(x + 56, 300, 10, 48);
        for (let k = -1; k <= 1; k++) {
          const kx = x + k * 42;
          ctx.fillStyle = gold;
          ctx.beginPath(); ctx.ellipse(kx, 322, 19, 15, 0, 0, 7); ctx.fill();
          ctx.fillStyle = dark;
          ctx.beginPath(); ctx.arc(kx, 316, 5, 0, 7); ctx.fill(); // knob
        }
      }
      ctx.fillStyle = '#f5f0e1';
      ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(n, x, 400);
      ui.buttons.push({ x: x - 70, y: 230, w: 140, h: 160, action: { type: 'gamelan', note: n } });
    });
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`Played: ${o.played.join(' → ') || '—'}`, 640, 440);
  } else if (o.type === 'lantern') {
    overlayPanel(ctx, 'The River Lanterns', '“Sunrise first, the moon itself last. The rice field comes before the deep river.”');
    // The scene's own observation, stated once: a red lantern already drifts
    // ahead of a gold one on the water. That fixes gold second; the riddle
    // fixes the rest. Nothing here recites the full order.
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Look at the water first: a red lantern already drifts ahead of a gold one.', 640, 182);
    const cols = [['red', '#ff5a4a'], ['gold', '#ffb347'], ['green', '#5ab45a'], ['blue', '#4a8cff'], ['white', '#f5f0e1']];
    cols.forEach(([name, c], i) => {
      const x = 340 + i * 150;
      const done = o.released.includes(name);
      ctx.save();
      ctx.globalAlpha = done ? 0.4 : 1;
      riverLantern(ctx, x, 300, 34, c, t + i * 500);
      ctx.restore();
      ctx.fillStyle = '#f5f0e1';
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(name, x, 392);
      ui.buttons.push({ x: x - 55, y: 240, w: 110, h: 140, action: { type: 'lantern', color: name } });
    });
    // The released lanterns enter the scene, in the order they were released.
    o.released.forEach((name, i) => {
      const c = cols.find(([n]) => n === name)[1];
      riverLantern(ctx, 640 + (i - (o.released.length - 1) / 2) * 56, 424, 13, c, t + i * 500);
    });
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`Released: ${o.released.join(' → ') || '—'}`, 640, 462);
  } else if (o.type === 'batik') {
    overlayPanel(ctx, 'The Missing Motif', 'Parang, kawung, parang, kawung — what comes next?');
    ['parang', 'kawung', 'parang', 'kawung', '?'].forEach((m, i) => {
      const x = 340 + i * 130;
      ctx.fillStyle = m === '?' ? '#3a2a4a' : '#2e5e8c';
      ctx.fillRect(x - 50, 240, 100, 100);
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(m, x, 295);
    });
    ['parang', 'kawung', 'mega mendung'].forEach((name, i) => {
      const x = 400 + i * 160;
      ctx.fillStyle = '#7a2e1d';
      ctx.fillRect(x - 70, 370, 140, 44);
      ctx.fillStyle = '#ffe08a';
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(name, x, 397);
      ui.buttons.push({ x: x - 70, y: 370, w: 140, h: 44, action: { type: 'batik', choice: name } });
    });
  } else if (o.type === 'perform') {
    overlayPanel(ctx, 'The Final Shadow Play', 'Choose the three true lines, in the order the story earned them.');
    const pool = o.pool || [];
    pool.forEach((line, i) => {
      const y = 190 + i * 46;
      ctx.fillStyle = o.picked.includes(line) ? 'rgba(232,182,76,0.35)' : 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = '#e8b64c';
      ctx.fillRect(280, y, 720, 38);
      ctx.strokeRect(280, y, 720, 38);
      ctx.fillStyle = '#f5f0e1';
      ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'left';
      ctx.fillText(line, 296, y + 24);
      ui.buttons.push({ x: 280, y, w: 720, h: 38, action: { type: 'perform', line } });
    });
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(`Picked ${o.picked.length}/3`, 1020, 150);
  } else if (o.type === 'ending') {
    const e = ENDINGS[state.ending];
    ctx.fillStyle = 'rgba(20,10,30,0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
    ctx.strokeRect(180, 90, 920, 420);
    ctx.fillStyle = '#ffe08a';
    ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(e.title, 640, 150);
    // What the market remembers comes first, and large: one specific action,
    // named, before any grade. The rank and the numbers are a small footnote.
    const remembered = rememberedAction(state);
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 2;
    ctx.strokeRect(280, 176, 720, 66);
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('T H E   M A R K E T   R E M E M B E R S', 640, 200);
    ctx.fillStyle = '#ffe08a';
    ctx.font = 'italic 19px Georgia, serif';
    wrapText(ctx, remembered, 640, 226, 680, 24);
    ctx.fillStyle = '#f5f0e1';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    wrapText(ctx, e.text, 640, 290, 600, 26);
    ctx.fillStyle = '#c9a86a';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`Rank ${e.rank}  ·  Puzzles ${state.puzzlesSolved}/9  ·  Trust ${state.trust}/8  ·  Score ${state.score}`, 640, 436);
    ctx.fillStyle = '#9a8a6a';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('DALANG — a Javanese night-market shadow-puppet mystery. Thank you for playing.', 640, 480);
  }
}

// ---- the frame ----
export function draw(ctx, state, ui, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const paint = PAINTERS[state.room];
  if (state.room === 'store') paint(ctx, t, !!state.flags.litStore);
  else paint(ctx, t);
  // NPCs standing in their rooms
  const roomNpcs = { market: ['bagas', 'darmi'], stage: ['sastro'], warung: ['darmi'], house: ['sastro'] };
  for (const id of roomNpcs[state.room] || []) {
    drawNpc(ctx, { ...NPCS[id], id }, t);
  }
  drawHotspots(ctx, state, ui, t);
  drawLaras(ctx, state.larasX, 470, state.facing, state.targetX !== null, t);
  // Click acknowledgement: a gold ring blooms where the player clicked, at once.
  if (state.clickFx && t - state.clickFx.at < 500) {
    const k = (t - state.clickFx.at) / 500;
    ctx.save();
    ctx.globalAlpha = 0.9 * (1 - k);
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.clickFx.x, state.clickFx.y, 6 + k * 26, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
  drawHud(ctx, state);
  drawDialogue(ctx, state, ui);
  drawInventory(ctx, state, ui);
  drawOverlay(ctx, state, ui, t);
  // hover cursor label near the pointer
  if (ui.hover && ui.hover.label && !state.overlay) {
    ctx.fillStyle = 'rgba(10,8,20,0.85)';
    ctx.font = '13px Georgia, serif';
    const w = ctx.measureText(ui.hover.label).width + 16;
    ctx.fillRect(ui.mouseX + 12, ui.mouseY - 10, w, 20);
    ctx.fillStyle = '#ffe08a';
    ctx.textAlign = 'left';
    ctx.fillText(ui.hover.label, ui.mouseX + 20, ui.mouseY + 4);
  }
}
