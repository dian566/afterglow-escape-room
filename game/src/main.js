// AFTERGLOW — one room, two lights, three locks.
// Click hotspots to examine and use; the UV torch reveals ink the lamplight hides.
// Chain: symbol dials -> fuse -> keypad safe -> brass key -> chain -> dawn.

import { SoundBank } from './audio.js';
import { HOTSPOTS, drawRoom } from './room.js';
import {
  BUTTONS, INVENTORY_SLOTS, dialOverlayRects, drawDialOverlay, drawHoverLabel,
  drawHud, drawInventory, drawKeypadOverlay, drawWinBanner, inventorySlotRect,
  keypadOverlayRects,
} from './overlays.js';
import {
  DRAWER_CODE, SAFE_CODE, applyShotPreset, createGameState, hintFor, say,
} from './state.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
let state = createGameState();
const mouse = { x: 0, y: 0 };

document.getElementById('fallback')?.remove();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotPreset(state, shot);

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function wrongCode(what) {
  state.water = Math.min(3, state.water + 1);
  state.shake = performance.now() + 420;
  sound.buzzWrong();
  sound.splash();
  say(state, `${what} The room answers with water: flood +${state.water * 30} cm. Wrong codes raise it.`);
}

function toggleUv() {
  if (!state.hasTorch) {
    say(state, 'You need a light that is not lamplight. Something violet sits on the desk.');
    return;
  }
  state.uv = !state.uv;
  sound.uvHum(state.uv);
  say(state, state.uv
    ? 'Ultraviolet. The room you knew was only half the room — glowing ink everywhere.'
    : 'Lamplight again. The writing vanishes like it was never there.');
}

function tryDrawer() {
  if (state.dials.every((dial, i) => dial === DRAWER_CODE[i])) {
    state.drawerOpen = true;
    state.overlay = null;
    sound.drawerSlide();
    sound.pickup();
    say(state, 'MOON, STAR, WAVE — the drawer slides open. Inside: a fuse and a water-stained note. (Lock 1 of 3)');
  } else {
    wrongCode('The dials refuse that order.');
  }
}

function pressKeypad(label) {
  if (label === 'C') { state.keypadEntry = ''; sound.click(); return; }
  if (label === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); sound.click(); return; }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += label;
  sound.keyBeep(Number(label));
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === SAFE_CODE) {
      state.safeOpen = true;
      state.overlay = null;
      state.keypadEntry = '';
      sound.safeOpen();
      say(state, '1974. The safe sighs open — a brass key on green velvet. (Lock 2 of 3)');
    } else {
      const tried = state.keypadEntry;
      state.keypadEntry = '';
      wrongCode(`${tried} is not the year.`);
    }
  }
}

function useInventory(kind) {
  if (kind === 'torch' && state.hasTorch) toggleUv();
  else if (kind === 'note' && state.drawerOpen) {
    sound.click();
    say(state, 'The note, in pencil: “Power first, then the year. The plaque never lies. — M.”');
  } else if (kind === 'fuse' && state.hasFuse && !state.fuseIn) {
    say(state, 'A glass fuse, intact. The fuse box beside the door is missing exactly this.');
  } else if (kind === 'key' && state.hasKey && !state.doorUnlocked) {
    say(state, 'A heavy brass key, still warm from the safe. The door lock is brass too.');
  }
}

function clickRoom(x, y) {
  // The torch comes first: it sits on the desk, inside the desk hotspot.
  if (!state.hasTorch && x > 300 && x < 410 && y > 372 && y < 428) {
    state.hasTorch = true;
    sound.pickup();
    say(state, 'You take the violet UV torch. Click it in your inventory — or press U — to see the other room.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.drawer) && !state.drawerOpen) {
    state.overlay = 'dials';
    sound.click();
    return;
  }
  if (inRect(x, y, HOTSPOTS.drawer) && state.drawerOpen && !state.hasFuse) {
    state.hasFuse = true;
    sound.pickup();
    say(state, 'You take the glass fuse from the drawer. The note stays: “Power first, then the year. — M.”');
    return;
  }
  if (inRect(x, y, HOTSPOTS.safe)) {
    if (state.safeOpen && !state.hasKey) {
      state.hasKey = true;
      sound.pickup();
      say(state, 'Brass key in hand. One lock left, and it has a chain on it.');
    } else if (!state.safeOpen && !state.fuseIn) {
      sound.buzzWrong();
      say(state, 'The keypad is dead grey. No power, no safe. Something in this room is missing a fuse.');
    } else if (!state.safeOpen) {
      state.overlay = 'keypad';
      sound.click();
    } else say(state, 'The safe stands open and empty, smelling of velvet and sea water.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.panel)) {
    if (!state.fuseIn && state.hasFuse) {
      state.fuseIn = true;
      sound.fuseSpark();
      say(state, 'The fuse seats with a spark — across the room, the safe keypad lights green.');
    } else if (!state.fuseIn) {
      say(state, 'An empty fuse slot and a scorch mark. The keypad will stay dead until this is fed.');
    } else say(state, 'Power hums. The little green lamp approves of you.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.door)) {
    if (state.won) return;
    if (!state.doorUnlocked && state.hasKey) {
      state.doorUnlocked = true;
      sound.keyTurn();
      say(state, 'The brass key turns like it remembers you. Unlocked — but the chain still holds.');
    } else if (!state.doorUnlocked) {
      sound.chainRattle();
      state.shake = performance.now() + 300;
      say(state, 'Locked, chained, and numbered 13. The key is in this room; everything is in this room.');
    } else if (!state.chainOff) {
      state.chainOff = true;
      sound.chainRattle();
      say(state, 'The chain slides free and clatters to the wet floor. Push the door.');
    } else {
      state.won = true;
      sound.doorCreak();
      sound.dawnChime();
      say(state, 'Dawn, dry land, and Room 13 behind you. You escaped the Afterglow. (Lock 3 of 3)');
    }
    return;
  }
  if (inRect(x, y, HOTSPOTS.books)) {
    sound.click();
    say(state, state.uv
      ? 'Glowing over the spines: MOON → STAR → WAVE. Someone wanted this found, but only in the dark light.'
      : 'Sea charts, tide tables, a novel with the last page torn out. One book leans against a gap.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.painting)) {
    sound.click();
    say(state, state.uv
      ? 'In UV the little ship has a name on its hull: MIRAGE. The moon, star and wave glow brightest.'
      : '“The Mirage, Last Night.” A moon, a star, and waves taking a little ship. Cheerful.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.plaque)) {
    sound.click();
    say(state, 'HOTEL MIRAGE, EST. 1974. Below it, a tide-stain on the wallpaper — the old waterline.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.porthole)) {
    sound.splash();
    say(state, state.won
      ? 'Morning sea, flat as glass. The storm has moved on without you.'
      : 'Storm sea heaving against the glass. This room is below the waterline of something.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.clock)) {
    sound.click();
    say(state, state.uv
      ? 'Under the clock, glowing: “11:47 — the water came in.” It has not ticked since.'
      : 'Stopped at 11:47. The second hand points at the floor, as if it gave up.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.rug)) {
    sound.splash();
    say(state, state.uv
      ? 'Glowing footprints cross the rug from the door — someone walked out of here once, in a hurry.'
      : 'A sodden rug. It squelches. Everything in Room 13 squelches a little.');
    return;
  }
  if (inRect(x, y, HOTSPOTS.desk)) {
    sound.click();
    say(state, state.drawerOpen
      ? 'Cold tea, tide tables, and a drawer that has given up its secret.'
      : 'Cold tea and tide tables. The drawer under them has three symbol dials — click it.');
    return;
  }
  sound.click();
}

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  mouse.x = point.x;
  mouse.y = point.y;
  state.hoverLabel = '';
  if (!state.overlay) {
    if (!state.hasTorch && point.x > 300 && point.x < 410 && point.y > 372 && point.y < 428) {
      state.hoverLabel = 'Take the UV torch';
    } else {
      for (const spot of Object.values(HOTSPOTS)) {
        if (inRect(point.x, point.y, spot)) { state.hoverLabel = spot.label; break; }
      }
    }
  }
  canvas.style.cursor = state.hoverLabel || state.overlay ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  sound.wake();
  const { x, y } = canvasPoint(event);
  state.clicks++;
  state.lastActionAt = performance.now();

  if (state.overlay === 'dials') {
    const rects = dialOverlayRects();
    if (inRect(x, y, rects.close)) { state.overlay = null; sound.click(); return; }
    const dialIndex = rects.dials.findIndex((d) => Math.hypot(x - d.x, y - d.y) <= d.r + 8);
    if (dialIndex >= 0) {
      state.dials[dialIndex] = (state.dials[dialIndex] + 1) % 6;
      sound.dialTurn();
      return;
    }
    if (inRect(x, y, rects.open)) tryDrawer();
    return;
  }
  if (state.overlay === 'keypad') {
    const rects = keypadOverlayRects();
    if (inRect(x, y, rects.close)) { state.overlay = null; sound.click(); return; }
    const key = rects.keys.find((k) => inRect(x, y, k));
    if (key) pressKeypad(key.label);
    return;
  }

  if (inRect(x, y, BUTTONS.uv)) { toggleUv(); return; }
  if (inRect(x, y, BUTTONS.hint)) {
    state.hintsUsed++;
    sound.click();
    say(state, hintFor(state));
    return;
  }
  const slotIndex = INVENTORY_SLOTS.findIndex((_, i) => inRect(x, y, inventorySlotRect(i)));
  if (slotIndex >= 0) { useInventory(INVENTORY_SLOTS[slotIndex].kind); return; }
  clickRoom(x, y);
});

window.addEventListener('keydown', (event) => {
  sound.wake();
  const key = event.key.toLowerCase();
  if (key === 'escape') { state.overlay = null; return; }
  if (state.overlay === 'keypad' && /^[0-9]$/.test(key)) { pressKeypad(key); return; }
  if (state.overlay === 'keypad' && key === 'backspace') { pressKeypad('⌫'); return; }
  if (key === 'u') toggleUv();
  else if (key === 'h') { state.hintsUsed++; say(state, hintFor(state)); }
  else if (key === 'r' && state.won) { state = createGameState(); }
});

function frame(now) {
  if (state.won && state.doorOpen < 1) state.doorOpen = Math.min(1, state.doorOpen + 0.008);
  drawRoom(ctx, state, now);
  drawHud(ctx, state, now);
  drawInventory(ctx, state);
  if (state.overlay === 'dials') drawDialOverlay(ctx, state);
  if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state, now);
  drawHoverLabel(ctx, state, mouse);
  drawWinBanner(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
