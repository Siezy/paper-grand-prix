// autopilot.js — a waypoint bot that races the track so QC can drive it.
// Exposes window.__bot with a per-frame steer/throttle for the player kart.

import { WAYPOINTS, loopProgress } from './track.js';

export function makeAutopilot() {
  let active = false;
  let turnTimer = 0; // once lifted for a corner, keep control until stable
  let mode = 'chase';

  function step(k) {
    if (!active) return;
    // steer relative to the kart's own tracked segment (main loop keeps k.segIdx
    // updated via kartProgress), falling back to a nearest search before that.
    if (k.segIdx === undefined) {
      let ni = 0, bd = Infinity;
      for (let i = 0; i < WAYPOINTS.length; i++) {
        const d = Math.hypot(WAYPOINTS[i].x - k.x, WAYPOINTS[i].y - k.y);
        if (d < bd) { bd = d; ni = i; }
      }
      k.segIdx = ni;
    }
    const target = WAYPOINTS[(k.segIdx + 3) % WAYPOINTS.length];
    // aim slightly off-center so the racing line stays on asphalt
    const prev = WAYPOINTS[(k.segIdx + WAYPOINTS.length - 1) % WAYPOINTS.length];
    const dir = Math.atan2(target.y - prev.y, target.x - prev.x);
    const tx = target.x + Math.cos(dir + Math.PI / 2) * 25;
    const ty = target.y + Math.sin(dir + Math.PI / 2) * 25;
    const want = Math.atan2(ty - k.y, tx - k.x);
    let diff = want - k.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    k.steer = Math.max(-1, Math.min(1, diff * 3.0));
    k.throttle = 1;
    k.drifting = Math.abs(diff) > 1.0 && k.speed > 4;
    this.lastSteer = k.steer; this.lastThrottle = k.throttle; this.lastDrifting = k.drifting;
    // grass recovery: if slow and off line, full steer authority and full gas
    if (k.speed < 3.2 && Math.abs(diff) > 1.2) {
      k.steer = diff > 0 ? 1 : -1;
      k.throttle = 1;
      turnTimer = 0;
      this.lastSteer = k.steer; this.lastThrottle = k.throttle; this.lastDrifting = k.drifting;
      return;
    }
    // speed management is latched: once we lift for a bend, hold partial gas
    // until the kart is back near full speed, instead of flipping every frame
    const next = WAYPOINTS[(k.segIdx + 1) % WAYPOINTS.length];
    const nextNext = WAYPOINTS[(k.segIdx + 2) % WAYPOINTS.length];
    const bendNext = Math.abs(Math.atan2(next.y - WAYPOINTS[k.segIdx].y, next.x - WAYPOINTS[k.segIdx].x) - Math.atan2(nextNext.y - next.y, nextNext.x - next.x));
    if (bendNext > 0.8 && k.speed > 5.5) turnTimer = 1.2;
    if (turnTimer > 0) {
      turnTimer -= 0.016;
      k.throttle = 0.45;
    } else {
      k.throttle = 1;
    }
    // grass recovery: if slow and off line, full steer authority and full gas
    if (k.speed < 3.2 && Math.abs(diff) > 1.2) {
      k.steer = diff > 0 ? 1 : -1;
      k.throttle = 1;
      turnTimer = 0;
    }
    this.lastSteer = k.steer; this.lastThrottle = k.throttle; this.lastDrifting = k.drifting;
  }

  return {
    start() { active = true; },
    stop() { active = false; },
    step,
    get active() { return active; },
  };
}
