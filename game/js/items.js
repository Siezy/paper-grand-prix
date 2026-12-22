// items.js — lightning-fold boost boxes: spawn on spots, respawn after pickup.

import { CONFIG } from './config.js';
import { ITEM_SPOTS } from './track.js';
import { applyBoost } from './kart.js';

export function makeItems() {
  return ITEM_SPOTS.map((s) => ({ x: s.x, y: s.y, alive: true, respawn: 0 }));
}

export function updateItems(items, dt) {
  for (const it of items) {
    if (!it.alive) {
      it.respawn -= dt;
      if (it.respawn <= 0) it.alive = true;
    }
  }
}

/** Pickups: returns count picked this frame (for sfx). Player priority by proximity. */
export function collect(items, karts, sfx) {
  let picked = 0;
  for (const k of karts) {
    if (k.finished) continue;
    for (const it of items) {
      if (!it.alive) continue;
      if (Math.hypot(k.x - it.x, k.y - it.y) < 26) {
        it.alive = false;
        it.respawn = CONFIG.items.respawnSeconds;
        applyBoost(k);
        picked++;
        if (sfx && k.isPlayer && sfx.pickup) sfx.pickup();
      }
    }
  }
  return picked;
}
