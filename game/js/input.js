// input.js — keyboard (arrows/WASD, Space drift, Shift boost) for the player.

export function makeInput() {
  const held = new Set();
  const onKey = (e, down) => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' ','shift'].includes(k)) e.preventDefault();
    if (down) held.add(k); else held.delete(k);
  };
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  return {
    throttle: () => (held.has('arrowup') || held.has('w') ? 1 : held.has('arrowdown') || held.has('s') ? -1 : 0),
    steer: () => (held.has('arrowleft') || held.has('a') ? -1 : held.has('arrowright') || held.has('d') ? 1 : 0),
    drifting: () => held.has(' '),
    anyKey: () => held.size > 0,
    held,
  };
}
