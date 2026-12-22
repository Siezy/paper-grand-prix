// screens.js — title, countdown, victory overlays.

import { CONFIG } from './config.js';

const TITLE = 'PAPER GRAND PRIX';

export function drawTitle(g, time) {
  g.fillStyle = 'rgba(232,220,200,0.92)';
  g.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
  g.textAlign = 'center';
  // folded-paper title banner
  g.save();
  g.translate(CONFIG.canvas.width / 2, 250);
  g.rotate(-0.03);
  g.fillStyle = '#e05a3a';
  g.fillRect(-380, -70, 760, 120);
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.beginPath(); g.moveTo(-380, -70); g.lineTo(380, -70); g.lineTo(-380, 50); g.closePath(); g.fill();
  g.fillStyle = '#f7f0e0';
  g.font = 'bold 64px system-ui';
  g.fillText(TITLE, 0, 22);
  g.restore();
  g.fillStyle = '#5a5142';
  g.font = '22px system-ui';
  g.fillText('Fold your fastest line. Three laps. Cross first.', CONFIG.canvas.width / 2, 360);
  const pulse = 0.5 + Math.sin(time * 3) * 0.4;
  g.globalAlpha = pulse;
  g.fillStyle = '#2e3440';
  g.font = 'bold 30px system-ui';
  g.fillText('PRESS ENTER TO RACE', CONFIG.canvas.width / 2, 520);
  g.globalAlpha = 1;
  g.font = '16px system-ui'; g.fillStyle = '#6a6152';
  g.fillText('Arrows / WASD drive — SPACE drift — grab ⚡ LIGHTNING FOLDS for boost', CONFIG.canvas.width / 2, 600);
}

export function drawCountdown(g, n) {
  g.fillStyle = 'rgba(46,52,64,0.35)';
  g.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
  g.textAlign = 'center';
  g.fillStyle = n > 0 ? '#f5f2ea' : '#7ee081';
  g.font = 'bold 160px system-ui';
  const label = n > 0 ? String(n) : 'GO!';
  const pop = 1 + (n % 1) * 0.2;
  g.save();
  g.translate(CONFIG.canvas.width / 2, 430);
  g.scale(pop, pop);
  g.fillText(label, 0, 0);
  g.restore();
}

export function drawVictory(g, state) {
  g.fillStyle = 'rgba(46,52,64,0.72)';
  g.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
  g.textAlign = 'center';
  const win = state.player.position === 1;
  g.fillStyle = win ? '#7ee081' : '#e0b23a';
  g.font = 'bold 72px system-ui';
  g.fillText(win ? 'VICTORY!' : 'RACE OVER', CONFIG.canvas.width / 2, 260);
  g.fillStyle = '#f5f2ea';
  g.font = 'bold 34px system-ui';
  g.fillText(`You finished P${state.player.position}`, CONFIG.canvas.width / 2, 350);
  // final standings card
  g.fillStyle = 'rgba(245,240,225,0.95)';
  g.fillRect(CONFIG.canvas.width / 2 - 260, 400, 520, 260);
  g.strokeStyle = '#8b7f66'; g.lineWidth = 2;
  g.strokeRect(CONFIG.canvas.width / 2 - 260, 400, 520, 260);
  g.font = 'bold 24px system-ui';
  state.standings.forEach((k, i) => {
    g.fillStyle = i === 0 ? '#8b2f22' : '#4a4234';
    g.textAlign = 'left';
    g.fillText(`${i + 1}.`, CONFIG.canvas.width / 2 - 230, 450 + i * 56);
    g.fillStyle = k.color;
    g.fillRect(CONFIG.canvas.width / 2 - 190, 430 + i * 56, 26, 26);
    g.fillStyle = '#4a4234';
    g.fillText(k.name, CONFIG.canvas.width / 2 - 150, 450 + i * 56);
    if (k.finishTime > 0) {
      g.textAlign = 'right';
      g.fillText(`${k.finishTime.toFixed(2)}s`, CONFIG.canvas.width / 2 + 230, 450 + i * 56);
    }
  });
  g.textAlign = 'center';
  g.fillStyle = '#2e3440';
  g.font = 'bold 24px system-ui';
  g.fillText('ENTER — race again', CONFIG.canvas.width / 2, 730);
}
