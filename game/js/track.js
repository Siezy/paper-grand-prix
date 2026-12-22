// track.js — the origami circuit: a centerline loop, width, items and start grid.
// The world is a 2400x1800 paper sheet; the track is a closed loop of waypoints.

import { CONFIG } from './config.js';

export const WORLD = { w: 2400, h: 1800 };
export const TRACK_WIDTH = 290;

// Waypoints of the circuit, hand-laid clockwise. A start/finish straight,
// a hairpin, an S-section and a long sweeper give lines worth learning.
export const WAYPOINTS = [
  { x: 620, y: 1520 }, { x: 1000, y: 1560 }, { x: 1400, y: 1540 },
  { x: 1750, y: 1440 }, { x: 1900, y: 1180 }, { x: 1820, y: 950 },
  { x: 1600, y: 880 }, { x: 1380, y: 960 }, { x: 1240, y: 1150 },
  { x: 1000, y: 1180 }, { x: 830, y: 1000 }, { x: 900, y: 760 },
  { x: 1150, y: 640 }, { x: 1500, y: 620 }, { x: 1750, y: 500 },
  { x: 1700, y: 300 }, { x: 1400, y: 240 }, { x: 1000, y: 300 },
  { x: 700, y: 420 }, { x: 480, y: 640 }, { x: 380, y: 900 },
  { x: 420, y: 1200 },
];

export const START_GRID = [0, 1, 2, 3].map((i) => ({
  x: 700 - (i % 2) * 70,
  y: 1500 - Math.floor(i / 2) * 90,
  angle: 0, // facing +x along the start straight
}));

const FINISH = { x1: 560, y1: 1440, x2: 760, y2: 1600 };

export const FINISH_LINE = FINISH;

// Item boxes on the racing line and a couple off it.
export const ITEM_SPOTS = [
  { x: 1150, y: 1560 }, { x: 1650, y: 1480 }, { x: 1870, y: 1060 },
  { x: 1300, y: 1060 }, { x: 900, y: 1050 }, { x: 1050, y: 690 },
  { x: 1600, y: 610 }, { x: 600, y: 500 }, { x: 400, y: 1000 },
];

export function waypointDistances() {
  const d = [0];
  for (let i = 0; i < WAYPOINTS.length; i++) {
    const a = WAYPOINTS[i];
    const b = WAYPOINTS[(i + 1) % WAYPOINTS.length];
    d.push(d[i] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  return d;
}

/** Progress around the loop in [0,1) for a point: nearest segment, projected. */
export function loopProgress(x, y) {
  let best = { seg: 0, t: 0, dist: Infinity };
  for (let i = 0; i < WAYPOINTS.length; i++) {
    const a = WAYPOINTS[i];
    const b = WAYPOINTS[(i + 1) % WAYPOINTS.length];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((x - a.x) * dx + (y - a.y) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + dx * t, py = a.y + dy * t;
    const d = Math.hypot(x - px, y - py);
    if (d < best.dist) best = { seg: i, t, dist: d };
  }
  const dists = waypointDistances();
  const segLen = dists[best.seg + 1] - dists[best.seg];
  const prog = (dists[best.seg] + segLen * best.t) / dists[dists.length - 1];
  return { progress: prog % 1, offTrackDist: best.dist };
}

/**
 * Incremental progress for a moving kart: only searches segments near its last
 * known segment, so hairpins and the S-section can't snap progress to a far chord.
 * k.segIdx is updated in place (undefined = full search).
 */
export function kartProgress(k) {
  const n = WAYPOINTS.length;
  const trySeg = (i) => {
    const a = WAYPOINTS[((i % n) + n) % n];
    const b = WAYPOINTS[((i + 1) % n + n) % n];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((k.x - a.x) * dx + (k.y - a.y) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    return { seg: ((i % n) + n) % n, t, dist: Math.hypot(k.x - (a.x + dx * t), k.y - (a.y + dy * t)) };
  };
  let best = null;
  if (k.segIdx === undefined) {
    for (let i = 0; i < n; i++) {
      const r = trySeg(i);
      if (!best || r.dist < best.dist) best = r;
    }
  } else {
    for (let o = -3; o <= 3; o++) {
      const r = trySeg(k.segIdx + o);
      if (!best || r.dist < best.dist) best = r;
    }
  }
  k.segIdx = best.seg;
  const dists = waypointDistances();
  const segLen = dists[best.seg + 1] - dists[best.seg];
  return { progress: ((dists[best.seg] + segLen * best.t) / dists[dists.length - 1]) % 1, offTrackDist: best.dist };
}

export function isOnTrack(x, y) {
  return loopProgress(x, y).offTrackDist < TRACK_WIDTH / 2 + CONFIG.kart.radius * 0.5;
}

/** Crossed the finish line this frame? Segment test between two points. */
export function crossedFinish(x0, y0, x1, y1) {
  const { x1: ax, y1: ay, x2: bx, y2: by } = FINISH;
  const d = (bx - ax) * (y1 - ay) - (by - ay) * (x1 - ax);
  const e = (bx - ax) * (y0 - ay) - (by - ay) * (x0 - ax);
  const f = (x1 - x0) * (ay - ay) - 0;
  // orientation changed and the moving kart travels roughly forward (-y side to +y side)
  if (d * e >= 0) return false;
  const side0 = (x0 - ax) * (by - ay) - (y0 - ay) * (bx - ax);
  const side1 = (x1 - ax) * (by - ay) - (y1 - ay) * (bx - ax);
  return side0 * side1 < 0 || f === 0 && side0 * side1 < 0;
}
