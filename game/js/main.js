// main.js — game loop and race state machine for Paper Grand Prix.
// States: title → countdown → race → victory. Exposes window.__game for testing.

import { CONFIG } from './config.js';
import { START_GRID, WAYPOINTS, kartProgress, isOnTrack } from './track.js';
import { makeKart, updateKart, spinOut } from './kart.js';
import { makeItems, updateItems, collect } from './items.js';
import { driveAI } from './ai.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { drawWorld, drawFinish, drawItems, drawKarts, drawMinimap } from './render.js';
import { drawHUD } from './hud.js';
import { drawTitle, drawCountdown, drawVictory } from './screens.js';
import { makeAutopilot } from './autopilot.js';

const RIVAL_NAMES = ['Crane', 'Tab', 'Clip'];

function startRace() {
  const karts = [];
  karts.push(makeKart(START_GRID[0], CONFIG.colors.player, 'You', true));
  for (let i = 0; i < 3; i++) {
    karts.push(makeKart(START_GRID[i + 1], CONFIG.colors.rivals[i], RIVAL_NAMES[i], false));
  }
  return {
    state: 'countdown',
    countdown: CONFIG.race.countdownSeconds + 1,
    karts,
    player: karts[0],
    items: makeItems(),
    time: 0,
    raceTime: 0,
    message: '',
    messageTime: 0,
    best: null,
    lapStart: 0,
    standings: [],
  };
}

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const input = makeInput();
const sfx = makeAudio();
const autopilot = makeAutopilot();

let race = null;
let mode = 'title';
let titleTime = 0;
let finishedOrder = [];

function resetToTitle() {
  mode = 'title';
  race = null;
  finishedOrder = [];
}

function beginRace() {
  race = startRace();
  mode = 'countdown';
  finishedOrder = [];
  sfx.resume();
  sfx.startEngine();
}

function updatePositions(karts) {
  const ranked = [...karts].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    const ap = a.lapsDone + a.progress;
    const bp = b.lapsDone + b.progress;
    return bp - ap;
  });
  ranked.forEach((k, i) => { k.position = i + 1; });
  return ranked;
}

function update(dt) {
  if (mode === 'title') { titleTime += dt; if (input.anyKey()) beginRace(); return; }
  if (mode === 'countdown') {
    titleTime += dt;
    race.countdown -= dt;
    const shown = Math.ceil(race.countdown - 1);
    if (shown !== race.lastShown && shown >= 0) {
      race.lastShown = shown;
      if (shown > 0) sfx.count(); else sfx.go();
    }
    if (race.countdown <= 1) { mode = 'race'; race.lapStart = 0; }
    return;
  }
  if (mode === 'victory') {
    titleTime += dt;
    if (input.anyKey()) resetToTitle();
    return;
  }

  // race
  race.time += dt;
  race.raceTime += dt;
  if (race.messageTime > 0) race.messageTime -= dt;

  const p = race.player;
  autopilot.step(p);
  if (!autopilot.active) {
    p.throttle = input.throttle();
    p.steer = input.steer();
    p.drifting = input.drifting();
  }
  if (p === race.player && autopilot.lastThrottle !== undefined) {
    p.throttle = autopilot.lastThrottle;
    p.steer = autopilot.lastSteer;
    p.drifting = autopilot.lastDrifting;
  }

  const playerTotal = p.lapsDone + p.progress;
  for (const k of race.karts) {
    if (!k.isPlayer && !k.finished) driveAI(k, 1, playerTotal, dt);
    updateKart(k, dt, race.karts);
    const lp = kartProgress(k);
    k.prevProgress = k.progress;
    k.progress = lp.progress;
    // lap crossing: progress wrapped from high to low
    if (k.prevProgress > 0.85 && k.progress < 0.15) {
      k.lap++;
      if (k.lap > CONFIG.race.laps) {
        k.finished = true;
        k.finishTime = race.raceTime;
        k.lapsDone = CONFIG.race.laps;
        finishedOrder.push(k);
        if (k.isPlayer) { sfx.stopEngine(); }
      } else if (k.isPlayer) {
        const lapT = race.raceTime - race.lapStart;
        race.lapStart = race.raceTime;
        if (race.best === null || lapT < race.best) race.best = lapT;
        race.message = k.lap > CONFIG.race.laps ? 'FINISH!' : `LAP ${k.lap - 1} DONE`;
        race.messageTime = 1.6;
        sfx.lap();
      }
    }
    if (k.lapsDone < CONFIG.race.laps && k.lap > CONFIG.race.laps) k.lapsDone = CONFIG.race.laps;
  }

  updateItems(race.items, dt);
  collect(race.items, race.karts, sfx);

  // audio
  sfx.setEngine(p.speed);

  updatePositions(race.karts);

  if (p.finished) {
    // let rivals finish briefly, then show victory
    race.endWait = (race.endWait ?? 0) + dt;
    if (race.endWait > 1.5 || finishedOrder.length === 4) {
      mode = 'victory';
      const ranked = updatePositions(race.karts);
      race.standings = ranked;
      if (p.position === 1) sfx.win();
    }
  }
}

function camTarget() {
  if (!race) return { x: 700, y: 1500 };
  const p = race.player;
  const lead = 0.35 * Math.min(340, p.speed * 60);
  return { x: p.x + Math.cos(p.angle) * lead, y: p.y + Math.sin(p.angle) * lead };
}

function render() {
  g.clearRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
  if (mode === 'title') { drawTitle(g, titleTime); return; }
  const cam = camTarget();
  drawWorld(g, cam);
  drawFinish(g, cam);
  drawItems(g, cam, race.items, race.time);
  drawKarts(g, cam, race.karts, race.time);
  drawHUD(g, {
    player: race.player,
    racers: race.karts,
    time: race.time,
    message: race.message,
    messageTime: race.messageTime,
    best: race.best,
  });
  drawMinimap(g, race.karts);
  if (mode === 'countdown') drawCountdown(g, Math.max(0, Math.ceil(race.countdown - 1)));
  if (mode === 'victory') drawVictory(g, race);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);

// testing hooks (also let the shots script drive the race deterministically)
window.__game = {
  beginRace, resetToTitle,
  bot: autopilot,
  get mode() { return mode; },
  get race() { return race; },
  press(key) { window.dispatchEvent(new KeyboardEvent('keydown', { key })); },
  release(key) { window.dispatchEvent(new KeyboardEvent('keyup', { key })); },
};
