// kart.js — kart physics: accel, friction, grass slowdown, drift, boost, spin-out.

import { CONFIG } from './config.js';
import { isOnTrack } from './track.js';

let nextId = 1;

export function makeKart(grid, color, name, isPlayer) {
  return {
    id: nextId++,
    x: grid.x, y: grid.y,
    angle: grid.angle,
    speed: 0,
    steer: 0,
    throttle: 0,
    color, name, isPlayer,
    boosting: 0,
    spinning: 0,
    drifting: false,
    lap: 1,
    progress: 0,
    prevProgress: 0,
    lapsDone: 0,
    finished: false,
    finishTime: 0,
    position: 1,
    item: null,
    place: grid,
  };
}

export function updateKart(k, dt, allKarts) {
  if (k.finished) { k.speed *= 0.96; moveKart(k, dt, allKarts); return; }
  if (k.spinning > 0) {
    k.spinning -= dt;
    k.angle += 0.22;
    k.speed *= 0.94;
    moveKart(k, dt, allKarts);
    return;
  }
  if (k.speed < 0.05) { k.speed = 0; }
  const onTrack = isOnTrack(k.x, k.y);
  const cfg = CONFIG.kart;
  const boosting = k.boosting > 0;
  if (boosting) k.boosting -= dt;
  const maxSpeed = boosting ? cfg.boostSpeed : (onTrack ? cfg.maxSpeed : cfg.grassMaxSpeed);

  if (k.throttle > 0) k.speed += cfg.accel * k.throttle * (boosting ? 3 : 1);
  else if (k.throttle < 0) k.speed -= cfg.brake;
  k.speed -= cfg.friction * k.speed * 60 * dt;
  k.speed = Math.max(0, Math.min(maxSpeed, k.speed));
  // grass bleeds speed hard but always allows some acceleration so you can
  // always recover to the track
  if (!onTrack && !boosting) {
    if (k.speed > cfg.grassMaxSpeed) k.speed = Math.max(cfg.grassMaxSpeed, k.speed - 0.08);
    if (k.throttle > 0) k.speed += cfg.accel * k.throttle * 12;
  }

  // drifting sharpens the turn while scrubbing a little speed
  const turn = cfg.turnRate + (k.drifting ? cfg.driftTurnBonus : 0);
  k.angle += k.steer * turn * dt * 60 * Math.min(1, k.speed / 2.5 + 0.35);
  moveKart(k, dt, allKarts);
}

function moveKart(k, dt, allKarts) {
  const nx = k.x + Math.cos(k.angle) * k.speed * dt * 60;
  const ny = k.y + Math.sin(k.angle) * k.speed * dt * 60;
  k.x = nx;
  k.y = ny;
  // soft kart-vs-kart push so the grid start doesn't overlap
  for (const o of allKarts) {
    if (o === k) continue;
    const dx = k.x - o.x, dy = k.y - o.y;
    const d = Math.hypot(dx, dy);
    const minD = CONFIG.kart.radius * 2;
    if (d > 0 && d < minD) {
      const push = (minD - d) / 2;
      k.x -= (dx / d) * push; k.y -= (dy / d) * push;
      o.x += (dx / d) * push; o.y += (dy / d) * push;
      k.speed *= 0.985;
    }
  }
  k.x = Math.max(30, Math.min(2400 - 30, k.x));
  k.y = Math.max(30, Math.min(1800 - 30, k.y));
}

/** Give a kart a spin (hit or crash): exactly one full-looking wobble. */
export function spinOut(k) {
  if (k.spinning <= 0) k.spinning = CONFIG.kart.spinDuration;
}

export function applyBoost(k) {
  k.boosting = CONFIG.kart.boostDuration;
}
