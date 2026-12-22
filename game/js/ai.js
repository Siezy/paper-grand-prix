// ai.js — rival drivers: steer along their tracked segment with a personal lane
// offset (so rivals don't clump), gentle rubber-banding, boost use.

import { CONFIG } from './config.js';
import { WAYPOINTS } from './track.js';

export function driveAI(k, leaderProgress, playerProgress, dt) {
  if (k.segIdx === undefined) {
    let ni = 0, bd = Infinity;
    for (let i = 0; i < WAYPOINTS.length; i++) {
      const d = Math.hypot(WAYPOINTS[i].x - k.x, WAYPOINTS[i].y - k.y);
      if (d < bd) { bd = d; ni = i; }
    }
    k.segIdx = ni;
  }
  const target = WAYPOINTS[(k.segIdx + 2) % WAYPOINTS.length];
  // personal lane: offset the target perpendicular to the approach direction
  const lane = ((k.id * 37) % 3 - 1) * 70;
  const prev = WAYPOINTS[(k.segIdx + WAYPOINTS.length - 1) % WAYPOINTS.length];
  const dir = Math.atan2(target.y - prev.y, target.x - prev.x);
  const tx = target.x + Math.cos(dir + Math.PI / 2) * lane;
  const ty = target.y + Math.sin(dir + Math.PI / 2) * lane;
  const want = Math.atan2(ty - k.y, tx - k.x);
  let diff = want - k.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  k.steer = Math.max(-1, Math.min(1, diff * 2.4));
  k.throttle = 1;
  k.drifting = Math.abs(diff) > 0.9;

  // rubber-band: rivals ease off ahead of the player, push when behind
  const total = k.lapsDone + k.progress;
  const pTotal = playerProgress;
  let scale = 0.8;
  if (total > pTotal + 0.05) scale = CONFIG.ai.rubberbandNear;
  else if (total < pTotal - 0.08) scale = CONFIG.ai.rubberbandFar;
  // never leave the player hopelessly behind: cap the worst rival's deficit
  if (total > pTotal + 0.45) scale = 0.55;
  if (k.speed > CONFIG.kart.maxSpeed * scale && k.boosting <= 0) k.speed *= 0.995;
}
