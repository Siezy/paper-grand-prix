// render.js — draws the folded-paper world: desk, track, karts, items, HUD.

import { CONFIG } from './config.js';
import { WORLD, WAYPOINTS, TRACK_WIDTH, FINISH_LINE } from './track.js';

const C = CONFIG.colors;

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export const CAM_ZOOM = 1.22;

export function applyCam(g, cam) {
  g.translate(CONFIG.canvas.width / 2, CONFIG.canvas.height / 2);
  g.scale(CAM_ZOOM, CAM_ZOOM);
  g.translate(-cam.x, -cam.y);
}

export function drawWorld(g, cam) {
  // desk backdrop
  g.fillStyle = C.desk;
  g.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

  g.save();
  applyCam(g, cam);

  // paper sheet shadow
  g.fillStyle = 'rgba(90,70,40,0.25)';
  g.fillRect(24, 24, WORLD.w, WORLD.h);
  g.fillStyle = C.paper;
  g.fillRect(0, 0, WORLD.w, WORLD.h);

  // grid of faint fold lines on the paper
  g.strokeStyle = 'rgba(160,140,100,0.18)';
  g.lineWidth = 1;
  for (let x = 0; x < WORLD.w; x += 120) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, WORLD.h); g.stroke(); }
  for (let y = 0; y < WORLD.h; y += 120) { g.beginPath(); g.moveTo(0, y); g.lineTo(WORLD.w, y); g.stroke(); }

  // grass margin band around the track
  g.fillStyle = C.grass;
  g.lineJoin = 'round';
  g.lineWidth = TRACK_WIDTH + 150;
  g.strokeStyle = C.grass;
  traceTrack(g);
  g.stroke();

  // asphalt ribbon
  g.lineWidth = TRACK_WIDTH;
  g.strokeStyle = C.track;
  traceTrack(g);
  g.stroke();

  // darker edge stroke for clear track boundaries
  g.lineWidth = TRACK_WIDTH + 8;
  g.strokeStyle = 'rgba(91,100,112,0.5)';
  traceTrack(g);
  g.stroke();

  // center dashes
  g.setLineDash([26, 30]);
  g.lineWidth = 4;
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  traceTrack(g);
  g.stroke();
  g.setLineDash([]);
  g.restore();
}

function traceTrack(g) {
  g.beginPath();
  g.moveTo(WAYPOINTS[0].x, WAYPOINTS[0].y);
  for (let i = 1; i < WAYPOINTS.length; i++) g.lineTo(WAYPOINTS[i].x, WAYPOINTS[i].y);
  g.closePath();
}

export function drawFinish(g, cam) {
  g.save();
  applyCam(g, cam);
  const { x1, y1, x2, y2 } = FINISH_LINE;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  g.save();
  g.translate(x1, y1);
  g.rotate(ang);
  const sq = 20;
  for (let i = 0; i < Math.ceil(len / sq); i++) {
    for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? C.startLine : '#f5f2ea';
      g.fillRect(i * sq, j * sq - sq, sq, sq);
    }
  }
  // start banner posts
  g.fillStyle = '#c94f3d';
  g.fillRect(-6, -sq * 2, 10, 44);
  g.fillRect(len - 4, -sq * 2, 10, 44);
  g.restore();
  g.restore();
}

export function drawItems(g, cam, items, time) {
  g.save();
  applyCam(g, cam);
  for (const it of items) {
    if (!it.alive) continue;
    const bob = Math.sin(time * 4 + it.x) * 3;
    g.fillStyle = 'rgba(90,70,40,0.2)';
    g.beginPath(); g.ellipse(it.x, it.y + 14, 14, 5, 0, 0, Math.PI * 2); g.fill();
    // lightning-fold: yellow folded square with a bolt
    g.fillStyle = '#f0c93c';
    g.save();
    g.translate(it.x, it.y + bob);
    g.rotate(Math.sin(time * 2) * 0.15);
    g.fillRect(-13, -13, 26, 26);
    g.fillStyle = '#fff3c4';
    g.beginPath(); g.moveTo(-13, -13); g.lineTo(13, -13); g.lineTo(-13, 13); g.closePath(); g.fill();
    g.fillStyle = '#7a5b12';
    g.beginPath();
    g.moveTo(3, -9); g.lineTo(-6, 2); g.lineTo(-1, 2); g.lineTo(-4, 9);
    g.lineTo(6, -2); g.lineTo(1, -2); g.closePath();
    g.fill();
    g.restore();
  }
  g.restore();
}

export function drawKarts(g, cam, karts, time) {
  g.save();
  applyCam(g, cam);
  for (const k of karts) drawKart(g, k, time);
  g.restore();
}

function drawKart(g, k, time) {
  const spin = k.spinning > 0 ? k.angle : k.angle;
  g.save();
  g.translate(k.x, k.y);
  // ground shadow
  g.fillStyle = 'rgba(90,70,40,0.3)';
  g.beginPath(); g.ellipse(4, 6, 18, 12, spin, 0, Math.PI * 2); g.fill();

  g.rotate(spin);
  if (k.boosting > 0) {
    // boost flame trail: paper zigzags
    g.fillStyle = '#f0c93c';
    g.beginPath();
    g.moveTo(-16, -6); g.lineTo(-30 - Math.random() * 8, 0); g.lineTo(-16, 6);
    g.closePath(); g.fill();
  }
  // origami kart body: main fold
  g.fillStyle = k.color;
  g.beginPath();
  g.moveTo(18, 0); g.lineTo(6, -12); g.lineTo(-14, -10);
  g.lineTo(-18, 0); g.lineTo(-14, 10); g.lineTo(6, 12);
  g.closePath(); g.fill();
  // fold highlight
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.moveTo(18, 0); g.lineTo(6, -12); g.lineTo(-2, 0); g.closePath(); g.fill();
  // cockpit
  g.fillStyle = '#3d3428';
  g.beginPath(); g.arc(-2, 0, 6, 0, Math.PI * 2); g.fill();
  // wheels
  g.fillStyle = '#2e2a24';
  g.fillRect(-16, -16, 10, 6); g.fillRect(-16, 10, 10, 6);
  g.fillRect(8, -16, 10, 6); g.fillRect(8, 10, 10, 6);
  // drift puffs
  if (k.drifting && k.speed > 2) {
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.beginPath(); g.arc(-20, -12 + Math.sin(time * 9) * 2, 5, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // name tag
  g.save();
  g.translate(k.x, k.y);
  g.fillStyle = k.isPlayer ? 'rgba(224,90,58,0.9)' : 'rgba(60,55,45,0.75)';
  g.font = 'bold 12px system-ui';
  g.textAlign = 'center';
  g.fillText(k.isPlayer ? 'YOU' : k.name.split(' ')[0].toUpperCase(), 0, -26);
  g.restore();
}

export function drawMinimap(g, karts) {
  const mw = 200, mh = 150, mx = CONFIG.canvas.width - mw - 20, my = 20;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  g.fillStyle = 'rgba(245,240,225,0.92)';
  roundRect(g, mx, my, mw, mh, 10); g.fill();
  g.strokeStyle = '#8b7f66'; g.lineWidth = 2; roundRect(g, mx, my, mw, mh, 10); g.stroke();
  g.save();
  g.beginPath(); roundRect(g, mx, my, mw, mh, 10); g.clip();
  g.translate(mx, my);
  g.lineWidth = TRACK_WIDTH * sx;
  g.strokeStyle = C.track;
  g.beginPath();
  g.moveTo(WAYPOINTS[0].x * sx, WAYPOINTS[0].y * sy);
  for (let i = 1; i < WAYPOINTS.length; i++) g.lineTo(WAYPOINTS[i].x * sx, WAYPOINTS[i].y * sy);
  g.closePath(); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 1; g.setLineDash([2, 3]); g.stroke(); g.setLineDash([]);
  for (const k of karts) {
    g.fillStyle = k.color;
    g.beginPath(); g.arc(k.x * sx, k.y * sy, k.isPlayer ? 6 : 4, 0, Math.PI * 2); g.fill();
    if (k.isPlayer) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
  }
  g.restore();
}
