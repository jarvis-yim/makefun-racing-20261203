// Comet Circuit Rush: every pixel the player sees. Canvas vector art only:
// the night highway, the comet cars, shards, pads, slicks, the HUD (score
// top-centre, lives top-left, lap top-right) and the title / pause / finish /
// game-over screens. Nothing here loads a file.
import {
  VIEW_W, VIEW_H, ROAD_LEFT, ROAD_RIGHT, PLAYER_Y, PLAYER_W, PLAYER_H,
  TOTAL_LAPS, START_LIVES, laneCenter, PLAYER_COLOR,
} from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCar(ctx, x, y, w, h, color, tilt, isPlayer, ghost) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  if (ghost) ctx.globalAlpha = 0.45 + 0.25 * Math.sin(Date.now() / 90);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, -w / 2 + 4, -h / 2 + 8, w, h, 12);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, color);
  g.addColorStop(1, shade(color, -40));
  ctx.fillStyle = g;
  roundRect(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // nose stripe
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-4, -h / 2 + 4, 8, 18);
  // windshield + roof
  ctx.fillStyle = '#101c2e';
  roundRect(ctx, -w / 2 + 7, -h / 2 + 20, w - 14, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#182a44';
  roundRect(ctx, -w / 2 + 7, 2, w - 14, 22, 6);
  ctx.fill();
  // wheels
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(-w / 2 - 5, -h / 2 + 12, 7, 20);
  ctx.fillRect(w / 2 - 2, -h / 2 + 12, 7, 20);
  ctx.fillRect(-w / 2 - 5, h / 2 - 32, 7, 20);
  ctx.fillRect(w / 2 - 2, h / 2 - 32, 7, 20);
  // headlights
  ctx.fillStyle = '#fff7ae';
  ctx.beginPath();
  ctx.arc(-w / 4, -h / 2 + 2, 4, 0, Math.PI * 2);
  ctx.arc(w / 4, -h / 2 + 2, 4, 0, Math.PI * 2);
  ctx.fill();
  if (isPlayer) {
    // comet flame under the car
    const f = ctx.createLinearGradient(0, h / 2, 0, h / 2 + 34);
    f.addColorStop(0, 'rgba(255,225,77,0.9)');
    f.addColorStop(1, 'rgba(255,93,93,0)');
    ctx.fillStyle = f;
    ctx.beginPath();
    ctx.moveTo(-12, h / 2);
    ctx.lineTo(0, h / 2 + 34);
    ctx.lineTo(12, h / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function drawShard(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 3) * 0.3);
  const s = 15 + Math.sin(t * 5) * 2;
  ctx.fillStyle = '#ffe14d';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.62, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(-s * 0.62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff7ae';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.55);
  ctx.lineTo(s * 0.3, 0);
  ctx.lineTo(0, s * 0.55);
  ctx.lineTo(-s * 0.3, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx, scroll, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#0b1030');
  g.addColorStop(0.6, '#131a3d');
  g.addColorStop(1, '#1a1140');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // stars on the verges
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 46; i++) {
    const sx = (i * 173 + 41) % VIEW_W;
    const sy = ((i * 97 + scroll * (0.3 + (i % 3) * 0.25)) % (VIEW_H + 40)) - 20;
    const tw = 0.35 + 0.35 * Math.sin(time * 2 + i);
    ctx.globalAlpha = Math.max(0.1, tw);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // ground strips beside the road
  ctx.fillStyle = '#0d1f16';
  ctx.fillRect(0, 0, ROAD_LEFT - 26, VIEW_H);
  ctx.fillRect(ROAD_RIGHT + 26, 0, VIEW_W - ROAD_RIGHT - 26, VIEW_H);
  // roadside comet grass tufts scrolling by
  ctx.fillStyle = '#1d4a2f';
  for (let i = 0; i < 10; i++) {
    const gy = ((i * 137 + scroll) % (VIEW_H + 80)) - 40;
    ctx.beginPath();
    ctx.arc(60 + (i % 3) * 40, gy, 9, 0, Math.PI * 2);
    ctx.arc(VIEW_W - 60 - (i % 3) * 40, gy + 50, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoad(ctx, scroll) {
  ctx.fillStyle = '#232733';
  ctx.fillRect(ROAD_LEFT, 0, ROAD_RIGHT - ROAD_LEFT, VIEW_H);
  ctx.fillStyle = '#2e3342';
  ctx.fillRect(ROAD_LEFT + 8, 0, ROAD_RIGHT - ROAD_LEFT - 16, VIEW_H);
  // edge lines
  ctx.fillStyle = '#ffe14d';
  ctx.fillRect(ROAD_LEFT + 4, 0, 5, VIEW_H);
  ctx.fillRect(ROAD_RIGHT - 9, 0, 5, VIEW_H);
  // lane dashes
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const dashH = 44;
  const gap = 46;
  const period = dashH + gap;
  const off = scroll % period;
  for (let x = ROAD_LEFT + (ROAD_RIGHT - ROAD_LEFT) / 3; x < ROAD_RIGHT; x += (ROAD_RIGHT - ROAD_LEFT) / 3) {
    for (let y = -period + off; y < VIEW_H; y += period) {
      ctx.fillRect(x - 3, y, 6, dashH);
    }
  }
}

function drawHud(ctx, s) {
  ctx.fillStyle = 'rgba(6,8,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 20, 24);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(s.score).padStart(6, '0'), 20, 54);
  // lives, top-left under the score is crowded: lives sit left of centre
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffe14d';
  ctx.fillText('LIVES', 250, 24);
  for (let i = 0; i < START_LIVES; i++) {
    const lx = 258 + i * 34;
    if (i < s.lives) {
      ctx.fillStyle = '#ff5d5d';
      roundRect(ctx, lx, 32, 26, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#101c2e';
      ctx.fillRect(lx + 5, 36, 16, 6);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      roundRect(ctx, lx, 32, 26, 15, 4);
      ctx.stroke();
    }
  }
  // lap, top-right
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffe14d';
  ctx.fillText('LAP', VIEW_W - 20, 24);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(s.lap + ' / ' + TOTAL_LAPS, VIEW_W - 20, 54);
  // speed + boost, bottom bar
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#3ec6ff';
  ctx.fillText('SPEED ' + Math.round(s.speed * 0.24) + ' km/h', 20, VIEW_H - 42);
  ctx.fillText('BOOST', 20, VIEW_H - 18);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(96, VIEW_H - 30, 150, 12);
  ctx.fillStyle = s.boost > 25 ? '#3ec6ff' : '#ff5d5d';
  ctx.fillRect(96, VIEW_H - 30, 150 * (s.boost / 100), 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('SHARDS ' + s.coins, VIEW_W - 20, VIEW_H - 18);
  if (s.banner && s.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, s.bannerT * 2);
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px monospace';
    ctx.fillStyle = '#ffe14d';
    ctx.fillText(s.banner.text, VIEW_W / 2, 210);
    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(s.banner.sub, VIEW_W / 2, 248);
    ctx.globalAlpha = 1;
  }
  for (const p of s.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.t));
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, s, time) {
  ctx.fillStyle = 'rgba(6,8,20,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 58px monospace';
  ctx.fillText('COMET CIRCUIT', VIEW_W / 2, 170);
  ctx.fillStyle = '#3ec6ff';
  ctx.font = 'bold 58px monospace';
  ctx.fillText('RUSH', VIEW_W / 2, 232);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px monospace';
  ctx.fillText('Outrun the traffic. Grab star shards. Mind the oil.', VIEW_W / 2, 282);
  ctx.fillStyle = '#7dff6a';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('3 LAPS  •  3 LIVES  •  NEAR MISS +50  •  SHARD +25', VIEW_W / 2, 316);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px monospace';
  ctx.fillText('Steer:  ← →  or  A / D  •  Gas:  ↑ / W  •  Brake:  ↓ / S', VIEW_W / 2, 366);
  ctx.fillText('Boost: SPACE  •  Pause: P  •  Mouse: hold to steer', VIEW_W / 2, 394);
  const pulse = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('PRESS ENTER OR CLICK TO RACE', VIEW_W / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '15px monospace';
  ctx.fillText('Best score this session: ' + s.best, VIEW_W / 2, 512);
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(6,8,20,0.7)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px monospace';
  ctx.fillText('PAUSED', VIEW_W / 2, 300);
  ctx.font = '20px monospace';
  ctx.fillText('Press P or Enter to keep racing', VIEW_W / 2, 348);
}

function bigNumber(ctx, label, value, x, y, color) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(label, x, y);
  ctx.fillStyle = color || '#ffffff';
  ctx.font = 'bold 56px monospace';
  ctx.fillText(String(value), x, y + 62);
}

function drawOver(ctx, s, finished) {
  ctx.fillStyle = 'rgba(6,8,20,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (finished) {
    ctx.fillStyle = '#7dff6a';
    ctx.font = 'bold 54px monospace';
    ctx.fillText('RACE COMPLETE!', VIEW_W / 2, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px monospace';
    ctx.fillText('You conquered all 3 laps of the Comet Circuit.', VIEW_W / 2, 188);
  } else {
    ctx.fillStyle = '#ff5d5d';
    ctx.font = 'bold 54px monospace';
    ctx.fillText('GAME OVER', VIEW_W / 2, 150);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px monospace';
    ctx.fillText('Your comet ran out of lives on lap ' + s.lap + '.', VIEW_W / 2, 188);
  }
  bigNumber(ctx, 'FINAL SCORE', s.finalScore, VIEW_W / 2, 260, '#ffe14d');
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px monospace';
  const t = s.finalTime;
  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = (t % 60).toFixed(1).padStart(4, '0');
  ctx.fillText('Time  ' + mm + ':' + ss + '    Shards  ' + s.coins + '    Best  ' + s.best, VIEW_W / 2, 356);
  if (finished && s.finishBonus > 0) {
    ctx.fillStyle = '#3ec6ff';
    ctx.fillText('Time bonus  +' + s.finishBonus, VIEW_W / 2, 388);
  }
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 300);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('PRESS R OR ENTER TO RACE AGAIN', VIEW_W / 2, 470);
  ctx.globalAlpha = 1;
}

export function render(ctx, s, time) {
  ctx.save();
  if (s.shake > 0) {
    const m = s.shake * 14;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawBackground(ctx, s.track.scroll, time);
  drawRoad(ctx, s.track.scroll);
  for (const e of s.track.entities) {
    const x = laneCenter(e.lane);
    if (e.kind === 'car') {
      const wob = Math.sin(e.wobble + time * 0.8) * 6;
      drawCar(ctx, x + wob, e.y, e.w, e.h, e.color, 0, false, false);
    } else if (e.kind === 'coin' && !e.taken) {
      drawShard(ctx, x, e.y, time + e.spin);
    } else if (e.kind === 'pad' && !e.hit) {
      ctx.fillStyle = 'rgba(62,198,255,0.25)';
      roundRect(ctx, x - e.w / 2, e.y - e.h / 2, e.w, e.h, 8);
      ctx.fill();
      ctx.fillStyle = '#3ec6ff';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BOOST', x, e.y + 6);
    } else if (e.kind === 'slick' && !e.hit) {
      ctx.fillStyle = 'rgba(40,20,60,0.9)';
      ctx.beginPath();
      ctx.ellipse(x, e.y, e.w / 2, e.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(182,120,255,0.8)';
      ctx.beginPath();
      ctx.ellipse(x - 12, e.y - 4, 12, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 14, e.y + 6, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (s.state === 'race' || s.state === 'paused') {
    drawCar(ctx, s.playerX, PLAYER_Y, PLAYER_W, PLAYER_H, PLAYER_COLOR, s.playerTilt, true, s.invuln > 0);
  }
  if (s.crashFlash > 0) {
    ctx.fillStyle = 'rgba(255,40,40,' + (s.crashFlash * 0.5).toFixed(3) + ')';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  drawHud(ctx, s);
  if (s.state === 'title') drawTitle(ctx, s, time);
  if (s.state === 'paused') drawPause(ctx);
  if (s.state === 'over') drawOver(ctx, s, false);
  if (s.state === 'finish') drawOver(ctx, s, true);
  ctx.restore();
}
