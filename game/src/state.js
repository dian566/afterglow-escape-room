// AFTERGLOW game state: one flooded hotel room, two kinds of light, three locks.
// Lock chain: symbol dials on the desk drawer -> fuse powers the safe keypad ->
// brass exit key plus the door chain. Every wrong code raises the floodwater.

export const DIAL_SYMBOLS = ['MOON', 'STAR', 'WAVE', 'SUN', 'KEY', 'EYE'];
export const DRAWER_CODE = [0, 1, 2]; // MOON, STAR, WAVE — written in UV ink over the books
export const SAFE_CODE = '1974';     // the year on the plaque: the year the room drowned

export function createGameState() {
  return {
    startedAt: performance.now(),
    clicks: 0,
    uv: false,
    hasTorch: false,
    drawerOpen: false,
    dials: [3, 4, 5],
    hasFuse: false,
    fuseIn: false,
    safeOpen: false,
    keypadEntry: '',
    hasKey: false,
    doorUnlocked: false,
    chainOff: false,
    doorOpen: 0, // 0 shut .. 1 wide, animated once the chain slides
    won: false,
    water: 0, // wrong codes raise the flood, 0..3
    overlay: null, // null | 'dials' | 'keypad'
    message: 'Room 13 of the Hotel Mirage. The door is chained, the storm is rising. Click what catches your eye.',
    messageAt: performance.now(),
    hoverLabel: '',
    hintsUsed: 0,
    lastActionAt: performance.now(),
    shake: 0,
    flash: 0,
  };
}

export function locksOpened(state) {
  return (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) + (state.won ? 1 : 0);
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
  state.lastActionAt = performance.now();
}

// A hint only once the room has stalled, and it always names the next link in the chain.
export function hintFor(state) {
  if (!state.hasTorch) return 'Hint: the violet torch on the desk is not decoration. Take it.';
  if (!state.uv && !state.drawerOpen) return 'Hint: switch the torch on (click it, or press U). Some ink only exists in ultraviolet.';
  if (!state.drawerOpen) return 'Hint: read the glowing line over the bookshelf, then set the desk drawer dials to match.';
  if (!state.hasFuse) return 'Hint: the open drawer holds more than dust. Take the fuse.';
  if (!state.fuseIn) return 'Hint: a dead keypad wants power. The fuse box beside the door is missing its fuse.';
  if (!state.safeOpen) return 'Hint: the safe remembers a year — the plaque by the porthole says which, and the UV wall agrees.';
  if (!state.hasKey) return 'Hint: take the brass key from the open safe.';
  if (!state.doorUnlocked) return 'Hint: brass key, brass lock. Click the door.';
  if (!state.chainOff) return 'Hint: unlocked is not open. Slide the chain.';
  return 'Hint: push the door and walk into the morning.';
}

// Screenshot presets (?shot=cover|start|keypad|win): real states of the same game,
// reached the way a player reaches them, frozen for the dossier.
export function applyShotPreset(state, shot) {
  if (shot === 'cover') {
    Object.assign(state, {
      hasTorch: true, uv: true, drawerOpen: true, dials: [...DRAWER_CODE],
      hasFuse: true, water: 1, clicks: 14,
      message: 'UV ink over the books: MOON, STAR, WAVE. The drawer gave up a fuse — and one wrong code raised the water.',
    });
  } else if (shot === 'keypad') {
    Object.assign(state, {
      hasTorch: true, drawerOpen: true, dials: [...DRAWER_CODE], fuseIn: true,
      overlay: 'keypad', keypadEntry: '197', water: 1, clicks: 23,
      message: 'Power restored. The safe wants the year this room drowned.',
    });
  } else if (shot === 'win') {
    Object.assign(state, {
      hasTorch: true, drawerOpen: true, dials: [...DRAWER_CODE], fuseIn: true,
      safeOpen: true, hasKey: true, doorUnlocked: true, chainOff: true,
      doorOpen: 1, won: true, water: 1, clicks: 31,
      message: 'Dawn, dry land, and Room 13 behind you. You escaped the Afterglow.',
    });
  }
  state.messageAt = performance.now();
  return state;
}
