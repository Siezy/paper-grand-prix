// config.js — one source of truth for tuning values of Paper Grand Prix.

export const CONFIG = {
  canvas: { width: 1280, height: 900 },
  race: { laps: 3, countdownSeconds: 3 },
  kart: {
    maxSpeed: 6.2,
    accel: 0.075,
    brake: 0.16,
    friction: 0.012,
    turnRate: 0.052,
    driftTurnBonus: 0.045,
    grassMaxSpeed: 2.6,
    boostSpeed: 9.4,
    boostDuration: 2.1,
    spinDuration: 1.0,
    radius: 16,
  },
  ai: {
    lookahead: 5,          // track waypoints the AI steers toward
    rubberbandNear: 0.86,  // speed scale when AI is ahead of the player
    rubberbandFar: 1.05,   // speed scale when AI is behind
  },
  items: {
    respawnSeconds: 6,
    boostPickup: 'lightning-fold', // our item: a folded paper lightning = speed burst
  },
  colors: {
    paper: '#f2ead9',
    desk: '#e8dcc8',
    track: '#9fa8b5',
    trackEdge: '#5b6470',
    grass: '#bcd6a0',
    grassDark: '#a9c78d',
    startLine: '#2e3440',
    player: '#e05a3a',
    rivals: ['#3a76c4', '#e0b23a', '#5aa85a'],
  },
};
