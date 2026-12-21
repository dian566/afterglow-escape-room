// AFTERGLOW room art: one hotel room drawn in a single frame — bookshelf, painting,
// porthole, desk with symbol dials, a keypad safe, a fuse box and a chained door.
// The same room in ultraviolet light is a different room: hidden ink glows everywhere.

import { DIAL_SYMBOLS } from './state.js';

export const HOTSPOTS = {
  books:   { x: 64,   y: 150, w: 190, h: 380, label: 'Bookshelf' },
  painting:{ x: 292,  y: 128, w: 250, h: 190, label: 'Seascape painting' },
  clock:   { x: 528,  y: 78,  w: 76,  h: 76,  label: 'Stopped clock' },
  porthole:{ x: 642,  y: 116, w: 148, h: 148, label: 'Porthole — storm sea' },
  plaque:  { x: 806,  y: 118, w: 196, h: 66,  label: 'Hotel plaque' },
  desk:    { x: 292,  y: 424, w: 360, h: 128, label: 'Desk' },
  drawer:  { x: 330,  y: 468, w: 284, h: 68,  label: 'Drawer — 3 symbol dials' },
  safe:    { x: 700,  y: 380, w: 232, h: 162, label: 'Safe — keypad lock' },
  panel:   { x: 946,  y: 296, w: 66,  h: 128, label: 'Fuse box' },
  door:    { x: 1036, y: 104, w: 182, h: 452, label: 'Door — chained shut' },
  rug:     { x: 470,  y: 566, w: 340, h: 62,  label: 'Sodden rug' },
};

const INK = '#e8dcc0';

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawSymbol(ctx, symbol, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = 'round';
  if (symbol === 'MOON') {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.45, y, r * 0.78, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else if (symbol === 'STAR') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'WAVE') {
    for (const dy of [-0.35, 0.3]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (2 * r * i) / 24;
        const py = y + dy * r + Math.sin((i / 24) * Math.PI * 2) * r * 0.28;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'SUN') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
      ctx.lineTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05);
      ctx.stroke();
    }
  } else if (symbol === 'KEY') {
    ctx.beginPath(); ctx.arc(x - r * 0.45, y, r * 0.45, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + r, y);
    ctx.moveTo(x + r * 0.7, y); ctx.lineTo(x + r * 0.7, y + r * 0.45);
    ctx.moveTo(x + r, y); ctx.lineTo(x + r, y + r * 0.55);
    ctx.stroke();
  } else { // EYE
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.quadraticCurveTo(x, y - r * 0.95, x + r, y);
    ctx.quadraticCurveTo(x, y + r * 0.95, x - r, y);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function palette(uv) {
  return uv
    ? { wall: '#1b1038', wallLow: '#120a28', floor: '#170f30', wood: '#2a1a4a', woodDark: '#1d1236',
        trim: '#4c2a85', paper: '#2e2160', metal: '#3d2a6e', glow: '#7CFC9A', glow2: '#6ee7ff' }
    : { wall: '#274b4a', wallLow: '#1b3837', floor: '#4a3220', wood: '#6b4423', woodDark: '#4c2e16',
        trim: '#c9a45c', paper: '#e8dcc0', metal: '#5a6068', glow: '#7CFC9A', glow2: '#6ee7ff' };
}

export function drawRoom(ctx, state, now) {
  const p = palette(state.uv);
  const shakeX = state.shake > now ? Math.sin(now * 0.09) * 4 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);

  // Walls, wainscot, floorboards — the whole room in one frame.
  const wallGrad = ctx.createLinearGradient(0, 62, 0, 640);
  wallGrad.addColorStop(0, p.wall);
  wallGrad.addColorStop(0.72, p.wallLow);
  wallGrad.addColorStop(1, p.floor);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 62, 1280, 578);
  ctx.fillStyle = state.uv ? 'rgba(76,42,133,.35)' : 'rgba(0,0,0,.22)';
  ctx.fillRect(0, 500, 1280, 62); // wainscot shadow band
  ctx.strokeStyle = p.trim;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(1280, 500); ctx.stroke();
  ctx.fillStyle = p.floor;
  ctx.beginPath();
  ctx.moveTo(0, 640); ctx.lineTo(90, 562); ctx.lineTo(1190, 562); ctx.lineTo(1280, 640);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(90 + i * 137, 562);
    ctx.lineTo(i * 160, 640);
    ctx.stroke();
  }
  // Wallpaper damask diamonds, faint.
  ctx.fillStyle = state.uv ? 'rgba(167,139,250,.10)' : 'rgba(232,220,192,.06)';
  for (let x = 40; x < 1280; x += 72) for (let y = 96; y < 500; y += 72) {
    ctx.save(); ctx.translate(x + ((y / 72) % 2) * 36, y); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14); ctx.restore();
  }

  drawBookshelf(ctx, state, p);
  drawPainting(ctx, state, p, now);
  drawClock(ctx, state, p);
  drawPorthole(ctx, state, p, now);
  drawPlaque(ctx, state, p);
  drawDeskAndDrawer(ctx, state, p, now);
  drawSafeWithKeypad(ctx, state, p, now);
  drawFuseBox(ctx, state, p, now);
  drawChainedDoor(ctx, state, p, now);
  drawRugAndPlant(ctx, state, p);
  if (state.uv) drawUvSecrets(ctx, state, p, now);
  drawFloodWater(ctx, state, p, now);

  // Lamp light (warm) or UV wash (violet) over everything.
  if (state.uv) {
    const g = ctx.createRadialGradient(640, 330, 80, 640, 330, 780);
    g.addColorStop(0, 'rgba(139,92,246,.20)');
    g.addColorStop(1, 'rgba(30,10,70,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 62, 1280, 578);
  } else {
    const flicker = 0.92 + Math.sin(now * 0.013) * 0.03 + (Math.random() < 0.01 ? -0.12 : 0);
    const g = ctx.createRadialGradient(612, 392, 30, 612, 392, 620);
    g.addColorStop(0, `rgba(255,196,96,${0.34 * flicker})`);
    g.addColorStop(1, 'rgba(10,8,20,.42)');
    ctx.fillStyle = g; ctx.fillRect(0, 62, 1280, 578);
  }
  ctx.restore();
}

function drawBookshelf(ctx, state, p) {
  const { x, y, w, h } = HOTSPOTS.books;
  ctx.fillStyle = p.woodDark; ctx.fillRect(x - 8, y - 14, w + 16, h + 14);
  ctx.fillStyle = p.wood; ctx.fillRect(x, y, w, h);
  const spines = ['#8c3b2e', '#2e5e8c', '#c9a45c', '#3f7a4e', '#6e3a7a', '#a85b2a', '#33565e', '#7a2e3f'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 18 + shelf * 92;
    let bx = x + 12;
    for (let i = 0; bx < x + w - 26; i++) {
      const bw = 16 + ((i * 37 + shelf * 13) % 14);
      ctx.fillStyle = state.uv ? ['#3b2370','#2a3a7a','#5b3a8c','#274b6e'][(i + shelf) % 4] : spines[(i + shelf * 3) % spines.length];
      if (shelf === 1 && i === 5) { // one book leaning, gap behind it
        ctx.save(); ctx.translate(bx + 8, sy + 66); ctx.rotate(-0.32); ctx.fillRect(-8, -62, bw, 62); ctx.restore();
      } else ctx.fillRect(bx, sy + (i % 3) * 3, bw, 66 - (i % 3) * 3);
      ctx.fillStyle = 'rgba(232,220,192,.5)';
      ctx.fillRect(bx + 3, sy + 10, bw - 6, 3);
      bx += bw + 4;
    }
    ctx.fillStyle = p.woodDark; ctx.fillRect(x + 4, sy + 68, w - 8, 8);
  }
  text(ctx, 'LIBRARY', x + w / 2, y - 26, 15, state.uv ? '#a78bfa' : '#c9a45c');
}

function drawPainting(ctx, state, p, now) {
  const { x, y, w, h } = HOTSPOTS.painting;
  ctx.fillStyle = state.uv ? '#3b2370' : '#8a6a2f';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  ctx.fillStyle = state.uv ? '#160b33' : '#1d3a52';
  ctx.fillRect(x, y, w, h);
  // A drowning seascape: moon, star, waves — the drawer code hides in plain sight.
  drawSymbol(ctx, 'MOON', x + 52, y + 46, 24, state.uv ? '#c4b5fd' : '#e8dcc0');
  drawSymbol(ctx, 'STAR', x + 128, y + 38, 15, state.uv ? '#c4b5fd' : '#f4e3ac');
  ctx.fillStyle = state.uv ? '#241547' : '#12283c';
  ctx.beginPath();
  ctx.moveTo(x, y + 118);
  for (let i = 0; i <= 20; i++) ctx.lineTo(x + (w * i) / 20, y + 118 + Math.sin(i * 1.4 + now * 0.001) * 9);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  drawSymbol(ctx, 'WAVE', x + 196, y + 142, 26, state.uv ? '#6ee7ff' : '#9fc6d8');
  // The little ship, mast snapped.
  ctx.strokeStyle = state.uv ? '#8b5cf6' : '#0d1c2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 96, y + 128); ctx.lineTo(x + 158, y + 128); ctx.lineTo(x + 146, y + 146); ctx.lineTo(x + 108, y + 146); ctx.closePath();
  ctx.fillStyle = state.uv ? '#8b5cf6' : '#0d1c2a'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 127, y + 128); ctx.lineTo(x + 127, y + 84); ctx.lineTo(x + 150, y + 112); ctx.stroke();
  text(ctx, '“THE MIRAGE, LAST NIGHT”', x + w / 2, y + h + 26, 14, state.uv ? '#a78bfa' : '#c9b98a', 'center', 'italic');
}

function drawClock(ctx, state, p) {
  const cx = 566, cy = 116;
  ctx.fillStyle = p.woodDark; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.uv ? '#2e2160' : '#efe4c8'; ctx.beginPath(); ctx.arc(cx, cy, 33, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = state.uv ? '#a78bfa' : '#4c2e16'; ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27);
    ctx.lineTo(cx + Math.cos(a) * 31, cy + Math.sin(a) * 31);
    ctx.stroke();
  }
  // Stopped at 11:47 — the minute the water came in.
  ctx.strokeStyle = state.uv ? '#e9d5ff' : '#26221a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 6, cy - 19); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 15, cy - 21); ctx.stroke();
  text(ctx, '11:47', cx, cy + 52, 14, state.uv ? '#a78bfa' : '#c9b98a');
}

function drawPorthole(ctx, state, p, now) {
  const cx = 716, cy = 190, r = 74;
  ctx.fillStyle = state.uv ? '#3b2370' : '#8a6a2f';
  ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, state.won ? '#f7c873' : '#24344d');
  sky.addColorStop(0.6, state.won ? '#f2a65a' : '#16233a');
  sky.addColorStop(1, state.won ? '#2e6e7e' : '#0d2b3a');
  ctx.fillStyle = sky; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  drawSymbol(ctx, state.won ? 'SUN' : 'MOON', cx + 30, cy - 34, 17, state.won ? '#fff3c4' : '#dfe9f5');
  // Storm sea heaving against the glass.
  ctx.fillStyle = state.won ? 'rgba(46,110,126,.85)' : 'rgba(18,64,86,.9)';
  ctx.beginPath(); ctx.moveTo(cx - r, cy + r);
  for (let i = 0; i <= 24; i++) {
    ctx.lineTo(cx - r + (2 * r * i) / 24, cy + 26 + Math.sin(i * 0.9 + now * 0.0022) * 12);
  }
  ctx.lineTo(cx + r, cy + r); ctx.closePath(); ctx.fill();
  if (!state.won) { // rain streaks
    ctx.strokeStyle = 'rgba(190,220,255,.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = cx - r + ((i * 53 + now * 0.11) % (2 * r));
      const ry = cy - r + ((i * 97 + now * 0.42) % (2 * r));
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
    }
  }
  ctx.restore();
  ctx.fillStyle = state.uv ? '#c4b5fd' : '#5e4718';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), 3.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlaque(ctx, state, p) {
  const { x, y, w, h } = HOTSPOTS.plaque;
  ctx.fillStyle = state.uv ? '#2a1a4a' : '#3d2c14';
  roundedRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = p.trim; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'HOTEL MIRAGE', x + w / 2, y + 20, 19, state.uv ? '#c4b5fd' : '#e8dcc0');
  text(ctx, 'EST. 1974 · ROOM 13', x + w / 2, y + 45, 16, state.uv ? '#a78bfa' : '#c9a45c');
  // The old waterline stain under the plaque.
  ctx.fillStyle = state.uv ? 'rgba(110,231,255,.25)' : 'rgba(24,60,66,.55)';
  ctx.fillRect(x - 6, y + h + 26, w + 12, 5);
  text(ctx, '— old waterline —', x + w / 2, y + h + 44, 12, state.uv ? '#6ee7ff' : 'rgba(201,185,138,.8)', 'center', 'italic');
}

function drawDeskAndDrawer(ctx, state, p, now) {
  // Desk body and top.
  ctx.fillStyle = p.woodDark; ctx.fillRect(306, 452, 332, 100);
  ctx.fillStyle = p.wood; ctx.fillRect(292, 424, 360, 30);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(292, 424, 360, 6);
  // Papers, an ink bottle, a cold cup of tea.
  ctx.fillStyle = p.paper;
  ctx.save(); ctx.translate(448, 440); ctx.rotate(-0.06); ctx.fillRect(-38, -7, 76, 14); ctx.restore();
  ctx.fillStyle = state.uv ? '#4c2a85' : '#20242e';
  ctx.fillRect(528, 428, 16, 20);
  ctx.strokeStyle = state.uv ? '#a78bfa' : INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(492, 438, 11, 0, Math.PI * 2); ctx.stroke();
  // Lamp with a green shade.
  ctx.strokeStyle = p.metal; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(612, 424); ctx.lineTo(612, 384); ctx.stroke();
  ctx.fillStyle = state.uv ? '#2a1a4a' : '#1f5c46';
  ctx.beginPath(); ctx.moveTo(578, 386); ctx.lineTo(646, 386); ctx.lineTo(630, 354); ctx.lineTo(594, 354); ctx.closePath(); ctx.fill();
  if (!state.uv) {
    ctx.fillStyle = 'rgba(255,214,130,.9)';
    ctx.beginPath(); ctx.arc(612, 390, 9, 0, Math.PI * 2); ctx.fill();
  }
  // The violet UV torch, waiting on the desk until taken.
  if (!state.hasTorch) {
    const bob = Math.sin(now * 0.004) * 2;
    ctx.save(); ctx.translate(352, 410 + bob); ctx.rotate(-0.5);
    ctx.fillStyle = '#3b1470'; roundedRect(ctx, -34, -9, 52, 18, 8); ctx.fill();
    ctx.fillStyle = '#8b5cf6'; roundedRect(ctx, 14, -12, 20, 24, 6); ctx.fill();
    ctx.fillStyle = '#e9d5ff'; ctx.beginPath(); ctx.arc(34, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    text(ctx, 'UV TORCH', 352, 388 + bob, 13, '#c4b5fd');
  }
  // Drawer front with its three symbol dials (lock 1).
  const d = HOTSPOTS.drawer;
  ctx.fillStyle = state.drawerOpen ? '#170f08' : p.wood;
  roundedRect(ctx, d.x, d.y, d.w, d.h, 8); ctx.fill();
  ctx.strokeStyle = p.trim; ctx.lineWidth = 2; ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = state.uv ? '#241547' : '#241708';
    ctx.fillRect(d.x + 10, d.y + 8, d.w - 20, d.h - 16);
    if (!state.hasFuse && !state.fuseIn) drawItemIcon(ctx, 'fuse', d.x + d.w / 2 - 70, d.y + d.h / 2, 30);
    state.dials.forEach((dial, i) => { const cx = d.x + d.w / 2 + 6 + i * 52; ctx.fillStyle = '#120d20'; ctx.beginPath(); ctx.arc(cx, d.y + d.h / 2, 19, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.5; ctx.stroke(); drawSymbol(ctx, DIAL_SYMBOLS[dial], cx, d.y + d.h / 2, 11, '#f4e3ac'); });
    text(ctx, state.hasFuse || state.fuseIn ? 'DRAWER OPEN ✓ MOON·STAR·WAVE' : 'DRAWER OPEN — A FUSE!', d.x + d.w / 2, d.y - 14, 14, '#7CFC9A');
  } else {
    state.dials.forEach((dial, i) => {
      const cx = d.x + 62 + i * 80, cy = d.y + d.h / 2;
      ctx.fillStyle = state.uv ? '#1d1236' : '#2c1c0e';
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = p.trim; ctx.lineWidth = 3; ctx.stroke();
      drawSymbol(ctx, DIAL_SYMBOLS[dial], cx, cy, 15, state.uv ? '#e9d5ff' : '#f4e3ac');
    });
    text(ctx, '🔒', d.x + d.w - 24, d.y + d.h / 2, 22, INK);
  }
  text(ctx, 'LOCK 1 · SYMBOL DIALS', d.x + d.w / 2, d.y + d.h + 16, 13, state.drawerOpen ? '#7CFC9A' : (state.uv ? '#a78bfa' : '#c9b98a'));
}

function drawSafeWithKeypad(ctx, state, p, now) {
  const s = HOTSPOTS.safe;
  ctx.fillStyle = state.uv ? '#1d1236' : '#33383f';
  roundedRect(ctx, s.x, s.y, s.w, s.h, 12); ctx.fill();
  ctx.strokeStyle = state.uv ? '#6d28d9' : '#191d22'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = state.uv ? '#2a1a4a' : '#454c55';
  roundedRect(ctx, s.x + 14, s.y + 14, s.w - 28, s.h - 28, 9); ctx.fill();
  if (state.safeOpen) {
    ctx.fillStyle = '#0c0a14';
    roundedRect(ctx, s.x + 26, s.y + 26, 104, s.h - 52, 7); ctx.fill();
    if (!state.hasKey) drawItemIcon(ctx, 'key', s.x + 78, s.y + s.h / 2, 40);
    text(ctx, state.hasKey ? 'SAFE OPEN — EMPTY' : 'SAFE OPEN — BRASS KEY!', s.x + 78, s.y + 18, 13, '#7CFC9A');
  } else {
    // Combination wheel on the left, glowing keypad on the right (lock 2).
    const cx = s.x + 62, cy = s.y + s.h / 2;
    ctx.strokeStyle = state.uv ? '#a78bfa' : '#c9a45c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + now * 0.0002;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); ctx.stroke();
    }
    ctx.fillStyle = state.uv ? '#a78bfa' : '#c9a45c';
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Keypad: dead grey until the fuse is in, then it glows and beeps.
  const kx = s.x + 146, ky = s.y + 30;
  ctx.fillStyle = '#10131a'; roundedRect(ctx, kx, ky, 66, 104, 7); ctx.fill();
  const lit = state.fuseIn && !state.safeOpen;
  ctx.fillStyle = lit ? '#123524' : '#1c2027';
  ctx.fillRect(kx + 7, ky + 7, 52, 20);
  text(ctx, lit ? (state.keypadEntry || '····') : '— — —', kx + 33, ky + 18, 15,
    lit ? '#7CFC9A' : '#5a6068', 'center', 'bold', 'ui-monospace, monospace');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = lit ? '#2b4a3a' : '#262b33';
    roundedRect(ctx, kx + 7 + c * 19, ky + 34 + r * 17, 15, 13, 3); ctx.fill();
    if (lit) text(ctx, String((r * 3 + c + 1) % 10), kx + 14.5 + c * 19, ky + 41 + r * 17, 10, '#b7f4c9', 'center', 'bold', 'ui-monospace, monospace');
  }
  text(ctx, state.safeOpen ? 'LOCK 2 · OPEN ✓' : state.fuseIn ? 'LOCK 2 · KEYPAD LIVE' : 'LOCK 2 · KEYPAD DEAD',
    s.x + s.w / 2, s.y + s.h + 16, 13, state.safeOpen || state.fuseIn ? '#7CFC9A' : (state.uv ? '#a78bfa' : '#c9b98a'));
}

function drawFuseBox(ctx, state, p, now) {
  const f = HOTSPOTS.panel;
  ctx.fillStyle = state.uv ? '#241547' : '#4a4238';
  roundedRect(ctx, f.x, f.y, f.w, f.h, 8); ctx.fill();
  ctx.strokeStyle = p.trim; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'FUSE', f.x + f.w / 2, f.y + 18, 14, state.uv ? '#c4b5fd' : '#e8dcc0');
  ctx.fillStyle = '#14100c';
  roundedRect(ctx, f.x + 14, f.y + 34, f.w - 28, 52, 6); ctx.fill();
  if (state.fuseIn) {
    drawItemIcon(ctx, 'fuse', f.x + f.w / 2, f.y + 60, 26);
    const pulse = 0.5 + Math.sin(now * 0.006) * 0.5;
    ctx.fillStyle = `rgba(124,252,154,${0.55 + pulse * 0.45})`;
    ctx.beginPath(); ctx.arc(f.x + f.w / 2, f.y + 104, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'POWER ON', f.x + f.w / 2, f.y + f.h + 16, 12, '#7CFC9A');
  } else {
    ctx.strokeStyle = '#8c3b2e'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(f.x + 20, f.y + 44); ctx.lineTo(f.x + f.w - 20, f.y + 76);
    ctx.moveTo(f.x + f.w - 20, f.y + 44); ctx.lineTo(f.x + 20, f.y + 76);
    ctx.stroke();
    text(ctx, 'NO FUSE', f.x + f.w / 2, f.y + 104, 12, '#e08a7a');
  }
}

function drawChainedDoor(ctx, state, p, now) {
  const d = HOTSPOTS.door;
  // Dawn light spills in as the door opens.
  if (state.doorOpen > 0) {
    const g = ctx.createLinearGradient(d.x, 0, d.x - 260, 0);
    g.addColorStop(0, `rgba(255,205,120,${0.75 * state.doorOpen})`);
    g.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(d.x + 8, d.y + 10); ctx.lineTo(d.x - 300, 640); ctx.lineTo(d.x + d.w, 640); ctx.lineTo(d.x + d.w - 8, d.y + 10);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = state.uv ? '#160b33' : '#2c1c0e';
  ctx.fillRect(d.x - 10, d.y - 10, d.w + 20, d.h + 10);
  if (state.doorOpen > 0) { const dg = ctx.createLinearGradient(0, d.y, 0, d.y + d.h); dg.addColorStop(0, '#ffe9b0'); dg.addColorStop(1, '#f2a65a'); ctx.fillStyle = dg; ctx.fillRect(d.x, d.y, d.w, d.h); drawSymbol(ctx, 'SUN', d.x + 52, d.y + 92, 26, '#fff7d6'); }
  const swing = state.doorOpen * 0.82; // door leaf foreshortens as it swings toward us
  const leafW = d.w * (1 - swing);
  const leafX = d.x + (d.w - leafW);
  ctx.fillStyle = state.uv ? '#2a1a4a' : '#5a3a1e';
  ctx.fillRect(leafX, d.y, leafW, d.h);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
  for (const [px, py, pw, ph] of [[18, 26, 64, 150], [100, 26, 64, 150], [18, 210, 64, 190], [100, 210, 64, 190]]) {
    ctx.strokeRect(leafX + px * (leafW / d.w), d.y + py, pw * (leafW / d.w), ph);
  }
  text(ctx, '13', leafX + leafW / 2, d.y + 52, 40, state.uv ? '#c4b5fd' : '#c9a45c');
  text(ctx, 'EXIT', leafX + leafW / 2, d.y - 26, 17, state.won ? '#7CFC9A' : '#e08a7a');
  if (state.doorOpen < 0.4) {
    // Brass knob and keyhole (lock 3), then the chain across the frame.
    const kx = leafX + 26, ky = d.y + 238;
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(kx, ky, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = state.doorUnlocked ? '#7CFC9A' : '#26221a';
    ctx.beginPath(); ctx.arc(kx, ky + 34, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(kx - 2.5, ky + 34, 5, 13);
    if (!state.chainOff) {
      ctx.strokeStyle = state.uv ? '#c4b5fd' : '#9aa2ac'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(d.x - 4, d.y + 196);
      ctx.quadraticCurveTo(d.x + d.w / 2, d.y + 232, d.x + d.w + 4, d.y + 190);
      ctx.stroke();
      ctx.setLineDash([10, 7]);
      ctx.strokeStyle = state.uv ? '#6d28d9' : '#5a6068';
      ctx.beginPath();
      ctx.moveTo(d.x - 4, d.y + 196);
      ctx.quadraticCurveTo(d.x + d.w / 2, d.y + 232, d.x + d.w + 4, d.y + 190);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#8a6a2f';
      roundedRect(ctx, d.x + d.w / 2 - 17, d.y + 206, 34, 40, 7); ctx.fill();
      text(ctx, '🔒', d.x + d.w / 2, d.y + 228, 20, INK);
    } else {
      text(ctx, 'CHAIN OFF', d.x + d.w / 2, d.y + 214, 14, '#7CFC9A');
    }
  }
  text(ctx, state.won ? 'LOCK 3 · YOU ARE OUT ✓' : state.doorUnlocked ? 'LOCK 3 · UNLOCKED — CHAIN!' : 'LOCK 3 · KEY + CHAIN',
    d.x + d.w / 2, d.y + d.h + 16, 13, state.won || state.doorUnlocked ? '#7CFC9A' : (state.uv ? '#a78bfa' : '#c9b98a'));
}

function drawRugAndPlant(ctx, state, p) {
  ctx.fillStyle = state.uv ? '#241547' : '#6e2e35';
  ctx.beginPath(); ctx.ellipse(640, 600, 210, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.uv ? '#6d28d9' : '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 600, 178, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 600, 120, 17, 0, 0, Math.PI * 2); ctx.stroke();
  // A drowned houseplant in the corner.
  ctx.fillStyle = state.uv ? '#2a1a4a' : '#7a4a2a';
  ctx.beginPath(); ctx.moveTo(38, 640); ctx.lineTo(50, 578); ctx.lineTo(96, 578); ctx.lineTo(108, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = state.uv ? '#4c2a85' : '#2e5e3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    ctx.beginPath(); ctx.moveTo(73, 580);
    ctx.quadraticCurveTo(73 + Math.cos(a) * 44, 580 + Math.sin(a) * 52, 73 + Math.cos(a) * 66, 580 + Math.sin(a) * 78 + 16);
    ctx.stroke();
  }
}

// The twist, in plain sight: ink that only ultraviolet light can read.
function drawUvSecrets(ctx, state, p, now) {
  const pulse = 0.82 + Math.sin(now * 0.005) * 0.18;
  ctx.save();
  ctx.shadowColor = p.glow;
  ctx.shadowBlur = 16;
  ctx.globalAlpha = pulse;
  text(ctx, '☾  ★  ≈', 159, 128, 34, p.glow);
  text(ctx, 'MOON → STAR → WAVE', 159, 100, 17, p.glow);
  ctx.shadowColor = p.glow2;
  text(ctx, 'the safe remembers', 816, 268, 19, p.glow2, 'center', 'italic');
  text(ctx, 'the year it drowned', 816, 294, 19, p.glow2, 'center', 'italic');
  text(ctx, 'she hid the light', 417, 372, 17, p.glow2, 'center', 'italic');
  text(ctx, 'where the dark could not', 417, 394, 17, p.glow2, 'center', 'italic');
  text(ctx, 'the water came in', 600, 192, 15, p.glow, 'center', 'italic');
  // Glowing footprints from the door to the rug, and a handprint on the fuse box.
  ctx.fillStyle = p.glow;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(1010 - i * 92, 612 - (i % 2) * 14);
    ctx.rotate(-0.5);
    ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(0, 0, 6, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = pulse;
    ctx.restore();
  }
  ctx.restore();
}

// Every wrong code, the flood takes another bite of the room.
function drawFloodWater(ctx, state, p, now) {
  if (state.water <= 0) return;
  const level = 640 - state.water * 30;
  ctx.fillStyle = state.uv ? 'rgba(56,189,248,.30)' : 'rgba(38,110,140,.42)';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(0, level);
  for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, level + Math.sin(x * 0.02 + now * 0.004) * 4);
  ctx.lineTo(1280, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = state.uv ? 'rgba(110,231,255,.8)' : 'rgba(190,230,255,.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) {
    const y = level + Math.sin(x * 0.02 + now * 0.004) * 4;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  text(ctx, `🌊 floodwater +${state.water * 30} cm — wrong codes raise it`, 640, level - 16, 15,
    state.uv ? '#6ee7ff' : '#cfeaf5', 'center', 'italic');
}

export function drawItemIcon(ctx, kind, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (kind === 'torch') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#3b1470'; roundedRect(ctx, -26, -8, 38, 16, 7); ctx.fill();
    ctx.fillStyle = '#8b5cf6'; roundedRect(ctx, 10, -11, 16, 22, 5); ctx.fill();
    ctx.fillStyle = '#e9d5ff'; ctx.beginPath(); ctx.arc(26, 0, 5.5, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'fuse') {
    ctx.fillStyle = '#b7f4c9'; roundedRect(ctx, -9, -20, 18, 40, 5); ctx.fill();
    ctx.fillStyle = '#8a6a2f'; ctx.fillRect(-9, -24, 18, 8); ctx.fillRect(-9, 16, 18, 8);
    ctx.strokeStyle = '#1f5c46'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-5, -2); ctx.lineTo(5, 4); ctx.lineTo(0, 14); ctx.stroke();
  } else if (kind === 'key') {
    ctx.strokeStyle = '#e3b959'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-14, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 0); ctx.lineTo(26, 0);
    ctx.moveTo(16, 0); ctx.lineTo(16, 10);
    ctx.moveTo(26, 0); ctx.lineTo(26, 13);
    ctx.stroke();
  } else if (kind === 'note') {
    ctx.fillStyle = '#efe4c8'; roundedRect(ctx, -15, -19, 30, 38, 3); ctx.fill();
    ctx.strokeStyle = '#8a7a55'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-10, -10 + i * 8); ctx.lineTo(10 - (i % 2) * 5, -10 + i * 8); ctx.stroke();
    }
  }
  ctx.restore();
}
