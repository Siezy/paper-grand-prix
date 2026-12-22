// hud.js — lap counter, position, speed, lap messages; drawn over the world.

import { CONFIG } from './config.js';

export function drawHUD(g, state) {
  const { player, racers, time, message, messageTime, best } = state;
  g.save();

  // lap counter card (paper sticker)
  g.fillStyle = 'rgba(245,240,225,0.95)';
  roundRectPath(g, 20, 20, 210, 92, 12); g.fill();
  g.strokeStyle = '#8b7f66'; g.lineWidth = 2; roundRectPath(g, 20, 20, 210, 92, 12); g.stroke();
  g.fillStyle = '#4a4234';
  g.font = 'bold 34px system-ui'; g.textAlign = 'left';
  g.fillText(`LAP ${Math.min(player.lap, CONFIG.race.laps)}/${CONFIG.race.laps}`, 36, 58);
  g.font = 'bold 22px system-ui';
  g.fillStyle = '#8b2f22';
  g.fillText(`POS ${player.position}/4`, 36, 92);
  g.font = '16px system-ui'; g.fillStyle = '#6a6152';
  g.fillText(`${Math.round(player.speed * 45)} km/h`, 150, 92);

  // best lap sticker
  if (best) {
    g.fillStyle = 'rgba(240,201,60,0.92)';
    roundRectPath(g, 20, 124, 210, 34, 10); g.fill();
    g.fillStyle = '#5b4a10'; g.font = 'bold 15px system-ui';
    g.fillText(`BEST ${best.toFixed(2)}s`, 36, 147);
  }

  if (message && messageTime > 0) {
    g.globalAlpha = Math.min(1, messageTime);
    g.fillStyle = 'rgba(46,52,64,0.85)';
    roundRectPath(g, CONFIG.canvas.width / 2 - 200, 120, 400, 64, 14); g.fill();
    g.fillStyle = '#f5f2ea';
    g.font = 'bold 34px system-ui'; g.textAlign = 'center';
    g.fillText(message, CONFIG.canvas.width / 2, 164);
    g.globalAlpha = 1;
  }
  g.restore();
}

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
