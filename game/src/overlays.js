// AFTERGLOW interface: title bar with the lock counter, the inventory tray of what
// you have found, and the two close-ups a player actually works — the symbol dials
// and the safe keypad, big enough to read at a glance.

import { DIAL_SYMBOLS, locksOpened } from './state.js';
import { drawItemIcon, drawSymbol, roundedRect } from './room.js';

export const BUTTONS = {
  uv:   { x: 1006, y: 12, w: 118, h: 38, label: 'UV LIGHT' },
  hint: { x: 1136, y: 12, w: 118, h: 38, label: 'HINT' },
};

export const INVENTORY_SLOTS = [
  { kind: 'torch', label: 'UV TORCH', hint: 'click / U' },
  { kind: 'fuse',  label: 'FUSE',     hint: 'for the fuse box' },
  { kind: 'note',  label: 'NOTE',     hint: 'read it' },
  { kind: 'key',   label: 'BRASS KEY', hint: 'for the door' },
];

export function inventorySlotRect(index) {
  return { x: 300 + index * 112, y: 648, w: 100, h: 62 };
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state, now) {
  ctx.fillStyle = state.uv ? '#12082b' : '#14101f';
  ctx.fillRect(0, 0, 1280, 62);
  ctx.strokeStyle = state.uv ? '#6d28d9' : '#3a3157';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 62); ctx.lineTo(1280, 62); ctx.stroke();

  text(ctx, 'AFTERGLOW', 24, 24, 30, state.uv ? '#c4b5fd' : '#f0e2bc', 'left');
  text(ctx, 'one room · two lights · three locks — wrong codes raise the water', 25, 49, 14,
    state.uv ? '#a78bfa' : '#9d8f6d', 'left', 'italic');

  const opened = locksOpened(state);
  for (let i = 0; i < 3; i++) {
    const x = 586 + i * 92;
    ctx.fillStyle = i < opened ? '#123524' : '#241d33';
    roundedRect(ctx, x, 12, 82, 38, 9); ctx.fill();
    ctx.strokeStyle = i < opened ? '#7CFC9A' : '#4a3f66'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, i < opened ? `LOCK ${i + 1} ✓` : `LOCK ${i + 1} 🔒`, x + 41, 32, 15,
      i < opened ? '#7CFC9A' : '#b8a888');
  }

  const seconds = Math.floor((now - state.startedAt) / 1000);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  text(ctx, `⏱ ${clock}`, 932, 32, 17, '#d8cfb8', 'center', 'bold', 'ui-monospace, monospace');

  for (const [name, b] of Object.entries(BUTTONS)) {
    const active = name === 'uv' && state.uv;
    ctx.fillStyle = active ? '#4c1d95' : '#241d33';
    roundedRect(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = active ? '#c4b5fd' : '#4a3f66'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, name === 'uv' ? (state.uv ? 'UV ON ☾' : 'UV LIGHT') : '💡 HINT', b.x + b.w / 2, b.y + b.h / 2, 16,
      active ? '#e9d5ff' : '#d8cfb8');
  }
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = state.uv ? '#12082b' : '#14101f';
  ctx.fillRect(0, 640, 1280, 80);
  ctx.strokeStyle = state.uv ? '#6d28d9' : '#3a3157'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(1280, 640); ctx.stroke();
  text(ctx, 'INVENTORY', 24, 664, 16, state.uv ? '#c4b5fd' : '#c9b98a', 'left');
  text(ctx, 'what you have found', 24, 690, 13, '#8d7f61', 'left', 'italic');

  const held = {
    torch: state.hasTorch,
    fuse: state.hasFuse && !state.fuseIn,
    note: state.drawerOpen,
    key: state.hasKey && !state.doorUnlocked,
  };
  INVENTORY_SLOTS.forEach((slot, i) => {
    const r = inventorySlotRect(i);
    const has = held[slot.kind];
    ctx.fillStyle = has ? (state.uv ? '#2a1454' : '#2c2340') : 'rgba(255,255,255,.03)';
    roundedRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = has ? (slot.kind === 'torch' && state.uv ? '#c4b5fd' : '#7a6a9a') : '#332b47';
    ctx.lineWidth = has ? 2.5 : 1.5; ctx.stroke();
    if (has) {
      drawItemIcon(ctx, slot.kind, r.x + r.w / 2, r.y + 24, 36);
      text(ctx, slot.label, r.x + r.w / 2, r.y + 50, 12, '#e8dcc0');
    } else {
      text(ctx, '· · ·', r.x + r.w / 2, r.y + r.h / 2, 16, '#4a3f66');
    }
  });

  // The narrator line: what just happened, or what the room is telling you.
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  roundedRect(ctx, 764, 648, 492, 62, 10); ctx.fill();
  ctx.strokeStyle = '#332b47'; ctx.lineWidth = 1.5; ctx.stroke();
  wrapText(ctx, state.message, 780, 668, 462, 15, state.uv ? '#e9d5ff' : '#e8dcc0');
}

function wrapText(ctx, str, x, y, maxWidth, size, color) {
  ctx.fillStyle = color;
  ctx.font = `italic ${size}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxWidth && line) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, x, y + i * 17 - (lines.length - 1) * 8));
}

export function dialOverlayRects() {
  return {
    panel: { x: 340, y: 168, w: 600, h: 330 },
    dials: [0, 1, 2].map((i) => ({ x: 470 + i * 170, y: 330, r: 62 })),
    open: { x: 520, y: 428, w: 240, h: 48 },
    close: { x: 884, y: 182, w: 40, h: 40 },
  };
}

export function drawDialOverlay(ctx, state) {
  dimRoom(ctx);
  const { panel, dials, open, close } = dialOverlayRects();
  ctx.fillStyle = '#1d1530';
  roundedRect(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LOCK 1 — THE DESK DRAWER', 640, panel.y + 38, 24, '#f0e2bc');
  text(ctx, 'Three dials. Click a dial to turn it. The order is written somewhere in this room…',
    640, panel.y + 70, 15, '#b8a888', 'center', 'italic');
  dials.forEach((dial, i) => {
    ctx.fillStyle = '#120d20';
    ctx.beginPath(); ctx.arc(dial.x, dial.y, dial.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4; ctx.stroke();
    for (let t = 0; t < 6; t++) {
      const a = (t * Math.PI) / 3;
      ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dial.x + Math.cos(a) * (dial.r - 8), dial.y + Math.sin(a) * (dial.r - 8));
      ctx.lineTo(dial.x + Math.cos(a) * dial.r, dial.y + Math.sin(a) * dial.r);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[state.dials[i]], dial.x, dial.y - 8, 30, '#f4e3ac');
    text(ctx, DIAL_SYMBOLS[state.dials[i]], dial.x, dial.y + 38, 15, '#c9b98a');
    text(ctx, '▲ click to turn', dial.x, dial.y + dial.r + 18, 12, '#8d7f61', 'center', 'italic');
  });
  ctx.fillStyle = '#1f5c46';
  roundedRect(ctx, open.x, open.y, open.w, open.h, 10); ctx.fill();
  ctx.strokeStyle = '#7CFC9A'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'TRY THE DRAWER', open.x + open.w / 2, open.y + open.h / 2, 18, '#d9ffe2');
  drawCloseButton(ctx, close);
}

export function keypadOverlayRects() {
  const keys = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  labels.forEach((label, i) => {
    keys.push({ label, x: 520 + (i % 3) * 84, y: 316 + Math.floor(i / 3) * 62, w: 72, h: 52 });
  });
  return {
    panel: { x: 420, y: 128, w: 440, h: 470 },
    keys,
    enter: { x: 520, y: 316 + 4 * 62 + 6, w: 240, h: 0 }, // typing the 4th digit submits
    close: { x: 804, y: 142, w: 40, h: 40 },
  };
}

export function drawKeypadOverlay(ctx, state, now) {
  dimRoom(ctx);
  const { panel, keys, close } = keypadOverlayRects();
  ctx.fillStyle = '#161a21';
  roundedRect(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.fill();
  ctx.strokeStyle = '#7CFC9A'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LOCK 2 — SAFE KEYPAD', 628, panel.y + 38, 24, '#d9ffe2');
  text(ctx, 'Four digits. The year this room drowned.', 640, panel.y + 68, 15, '#9fb8a8', 'center', 'italic');
  // Display with the digits so far and a blinking cursor.
  ctx.fillStyle = '#0a1f14';
  roundedRect(ctx, 500, 216, 280, 64, 10); ctx.fill();
  ctx.strokeStyle = '#2b4a3a'; ctx.lineWidth = 2; ctx.stroke();
  const shown = state.keypadEntry.padEnd(4, '·').split('').join(' ');
  const blink = Math.floor(now / 500) % 2 === 0 ? '▌' : ' ';
  text(ctx, shown + blink, 640, 249, 38, '#7CFC9A', 'center', 'bold', 'ui-monospace, monospace');
  keys.forEach((key) => {
    ctx.fillStyle = key.label === 'C' ? '#4a2a2a' : '#232a33';
    roundedRect(ctx, key.x, key.y, key.w, key.h, 10); ctx.fill();
    ctx.strokeStyle = '#3d4a55'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, key.label, key.x + key.w / 2, key.y + key.h / 2 + 1, 24,
      key.label === 'C' ? '#e08a7a' : '#d9ffe2', 'center', 'bold', 'ui-monospace, monospace');
  });
  text(ctx, 'type digits or click · C clears · Esc closes', 640, panel.y + panel.h - 22, 13, '#7a8a80', 'center', 'italic');
  drawCloseButton(ctx, close);
}

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(5,4,12,.68)';
  ctx.fillRect(0, 62, 1280, 578);
}

function drawCloseButton(ctx, r) {
  ctx.fillStyle = '#2c2340';
  roundedRect(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
  ctx.strokeStyle = '#7a6a9a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '✕', r.x + r.w / 2, r.y + r.h / 2 + 1, 19, '#e8dcc0');
}

export function drawHoverLabel(ctx, state, mouse) {
  if (!state.hoverLabel || state.overlay) return;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(state.hoverLabel).width + 24;
  const x = Math.min(mouse.x + 16, 1280 - w - 8);
  const y = Math.max(mouse.y - 38, 70);
  ctx.fillStyle = 'rgba(18,13,32,.92)';
  roundedRect(ctx, x, y, w, 28, 8); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, state.hoverLabel, x + w / 2, y + 15, 14, '#f0e2bc');
}

export function drawWinBanner(ctx, state, now) {
  if (!state.won) return;
  const seconds = Math.floor((now - state.startedAt) / 1000);
  ctx.fillStyle = 'rgba(20,14,8,.78)';
  roundedRect(ctx, 360, 164, 560, 156, 18); ctx.fill();
  ctx.strokeStyle = '#e3b959'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '☀ YOU ESCAPED ☀', 640, 196, 42, '#ffe9b0');
  text(ctx, 'Room 13, the chained door, the rising water — behind you.', 640, 240, 17, '#e8dcc0', 'center', 'italic');
  text(ctx, `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s · ${state.clicks} clicks · ${state.hintsUsed} hints · flood +${state.water * 30} cm`,
    640, 272, 16, '#c9b98a', 'center', 'bold', 'ui-monospace, monospace');
  text(ctx, 'press R to play again', 640, 300, 14, '#9d8f6d', 'center', 'italic');
}
