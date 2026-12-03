// Comet Circuit Rush: the race itself. Owns the state machine (title,
// racing, paused, crashed, finished, over), the player car, collisions,
// scoring and laps. Rendering lives in render.js; this file only decides.
import {
  VIEW_W, VIEW_H, PLAYER_Y, PLAYER_W, PLAYER_H, ROAD_LEFT, ROAD_RIGHT,
  BASE_SPEED, MAX_SPEED, ACCEL, BRAKE, DRAG, BOOST_SPEED, BOOST_DRAIN,
  BOOST_REFILL, STEER_SPEED, STEER_ACCEL, LAP_LENGTH, TOTAL_LAPS,
  START_LIVES, MAX_LIVES, COIN_SCORE, NEAR_MISS_SCORE, LAP_BONUS,
  FINISH_TIME_BONUS_PER_SEC, CRASH_INVULN, SLICK_SPIN, laneCenter,
} from './config.js';
import { createTrack } from './track.js';
import { makeRng } from './random.js';

export function createRace(rng, audio) {
  const track = createTrack(rng);
  const player = { x: (ROAD_LEFT + ROAD_RIGHT) / 2, vx: 0, tilt: 0, boost: 100 };
  let state = 'title';
  let speed = 0;
  let score = 0;
  let coins = 0;
  let lives = START_LIVES;
  let lap = 1;
  let lapDist = 0;
  let raceTime = 0;
  let distance = 0;
  let invuln = 0;
  let spin = 0;
  let shake = 0;
  let boostActive = false;
  let banner = null;
  let bannerT = 0;
  let popups = [];
  let best = 0;
  let finalScore = 0;
  let finalTime = 0;
  let finishBonus = 0;
  let crashFlash = 0;

  function showBanner(text, sub, dur) {
    banner = { text, sub: sub || '' };
    bannerT = dur || 1.6;
  }

  function addPopup(text, x, y, color) {
    popups.push({ text, x, y, t: 1.1, color: color || '#ffffff' });
  }

  function resetRun() {
    track.clear();
    player.x = laneCenter(1);
    player.vx = 0;
    player.tilt = 0;
    player.boost = 100;
    speed = 0;
    score = 0;
    coins = 0;
    lives = START_LIVES;
    lap = 1;
    lapDist = 0;
    raceTime = 0;
    distance = 0;
    invuln = 0;
    spin = 0;
    shake = 0;
    boostActive = false;
    banner = null;
    popups = [];
    crashFlash = 0;
  }

  function startRace() {
    resetRun();
    state = 'race';
    showBanner('LAP 1', 'Reach the comet gate — 3 laps!', 1.8);
    audio.unlock();
    audio.click();
  }

  function crash(car) {
    if (invuln > 0) return;
    lives -= 1;
    invuln = CRASH_INVULN;
    spin = 0;
    shake = 0.55;
    crashFlash = 0.5;
    speed = Math.max(180, speed * 0.35);
    audio.crash();
    addPopup('CRASH!', player.x, PLAYER_Y - 70, '#ff5d5d');
    if (car) car.y = VIEW_H + 200;
    if (lives <= 0) {
      finalScore = Math.floor(score);
      finalTime = raceTime;
      state = 'over';
      audio.setEngine(0, false);
    }
  }

  function finishRace() {
    finishBonus = Math.max(0, Math.floor((90 - raceTime) * FINISH_TIME_BONUS_PER_SEC));
    score += finishBonus;
    finalScore = Math.floor(score);
    finalTime = raceTime;
    if (finalScore > best) best = finalScore;
    state = 'finish';
    audio.finish();
    audio.setEngine(0, false);
  }

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh;
  }

  function update(dt, input) {
    if (bannerT > 0) bannerT -= dt;
    if (crashFlash > 0) crashFlash -= dt;
    if (shake > 0) shake -= dt * 1.4;
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].t -= dt;
      popups[i].y -= 34 * dt;
      if (popups[i].t <= 0) popups.splice(i, 1);
    }

    if (state === 'title') {
      track.update(dt, 260, 1, PLAYER_Y);
      if (input.startPressed() || (input.pointer.down && input.pointer.x !== null)) {
        startRace();
      }
      return;
    }

    if (state === 'paused') {
      if (input.pausePressed() || input.startPressed()) {
        state = 'race';
        audio.click();
      }
      return;
    }

    if (state === 'over' || state === 'finish') {
      track.update(dt, 120, 1, PLAYER_Y);
      if (input.restartPressed() || input.startPressed()) startRace();
      return;
    }

    // state === 'race'
    raceTime += dt;
    if (invuln > 0) invuln -= dt;
    if (spin > 0) spin -= dt;

    const wantBoost = input.boost() && player.boost > 1 && speed > BASE_SPEED * 0.6;
    boostActive = wantBoost;
    const targetTop = boostActive ? BOOST_SPEED : MAX_SPEED;
    if (input.accelerate()) speed += ACCEL * dt;
    else speed -= DRAG * dt;
    if (input.brake()) speed -= BRAKE * dt;
    if (boostActive) {
      speed += 620 * dt;
      player.boost = Math.max(0, player.boost - BOOST_DRAIN * dt);
    } else {
      player.boost = Math.min(100, player.boost + BOOST_REFILL * dt);
    }
    speed = Math.max(0, Math.min(targetTop, speed));
    if (speed < 60 && input.accelerate()) speed = Math.max(speed, 160);

    // Steering, reversed while spinning on an oil slick.
    let steer = 0;
    if (input.steerLeft()) steer -= 1;
    if (input.steerRight()) steer += 1;
    if (input.pointer.down && input.pointer.x !== null) {
      const dx = input.pointer.x - player.x;
      if (Math.abs(dx) > 14) steer = dx > 0 ? 1 : -1;
    }
    if (spin > 0) steer = -steer;
    const targetVx = steer * STEER_SPEED;
    const rate = steer === 0 ? STEER_ACCEL * 1.6 : STEER_ACCEL;
    player.vx += Math.max(-rate * dt, Math.min(rate * dt, targetVx - player.vx));
    player.x += player.vx * dt;
    player.tilt += ((player.vx / STEER_SPEED) * 0.22 - player.tilt) * Math.min(1, dt * 10);
    const minX = ROAD_LEFT + PLAYER_W / 2 + 4;
    const maxX = ROAD_RIGHT - PLAYER_W / 2 - 4;
    if (player.x < minX) { player.x = minX; player.vx = Math.max(0, player.vx); }
    if (player.x > maxX) { player.x = maxX; player.vx = Math.min(0, player.vx); }

    const roadSpeed = speed;
    const passedBy = track.update(dt, roadSpeed, lap, PLAYER_Y);
    distance += roadSpeed * dt;
    lapDist += roadSpeed * dt;
    score += roadSpeed * dt * 0.02;

    if (lapDist >= LAP_LENGTH) {
      lapDist -= LAP_LENGTH;
      if (lap >= TOTAL_LAPS) {
        finishRace();
        return;
      }
      lap += 1;
      score += LAP_BONUS;
      audio.lap();
      showBanner('LAP ' + lap, 'Bonus +' + LAP_BONUS, 1.6);
    }

    for (const car of passedBy) {
      const carX = laneCenter(car.lane) + Math.sin(car.wobble + raceTime * 0.8) * 6;
      const gap = Math.abs(carX - player.x);
      if (gap < 130) {
        score += NEAR_MISS_SCORE;
        audio.nearMiss();
        addPopup('NEAR MISS +' + NEAR_MISS_SCORE, player.x, PLAYER_Y - 80, '#7dff6a');
      }
    }

    for (const e of track.entities) {
      const ex = laneCenter(e.lane) + (e.kind === 'car' ? Math.sin(e.wobble + raceTime * 0.8) * 6 : 0);
      if (e.kind === 'car') {
        if (invuln <= 0 && overlap(player.x, PLAYER_Y, PLAYER_W - 10, PLAYER_H - 12, ex, e.y, e.w - 8, e.h - 10)) {
          crash(e);
          if (state !== 'race') return;
        }
      } else if (e.kind === 'coin' && !e.taken) {
        if (overlap(player.x, PLAYER_Y, PLAYER_W, PLAYER_H, ex, e.y, e.w, e.h)) {
          e.taken = true;
          coins += 1;
          score += COIN_SCORE;
          audio.coin();
          addPopup('+' + COIN_SCORE, ex, e.y - 10, '#ffe14d');
        }
      } else if (e.kind === 'pad' && !e.hit) {
        if (overlap(player.x, PLAYER_Y, PLAYER_W, PLAYER_H, ex, e.y, e.w, e.h)) {
          e.hit = true;
          player.boost = 100;
          speed = Math.min(BOOST_SPEED, speed + 260);
          audio.lap();
          addPopup('BOOST!', ex, e.y - 10, '#3ec6ff');
        }
      } else if (e.kind === 'slick' && !e.hit) {
        if (overlap(player.x, PLAYER_Y, PLAYER_W - 6, PLAYER_H - 6, ex, e.y, e.w, e.h)) {
          e.hit = true;
          spin = SLICK_SPIN;
          speed = Math.max(200, speed * 0.6);
          audio.crash();
          addPopup('OIL!', ex, e.y - 10, '#b678ff');
        }
      }
    }

    if (input.pausePressed()) {
      state = 'paused';
      audio.setEngine(0, false);
      return;
    }
    audio.setEngine(speed / BOOST_SPEED, boostActive);
  }

  function snapshot() {
    return {
      state, speed, score: Math.floor(score), coins, lives, lap, raceTime,
      distance: Math.floor(distance), invuln, spin, shake, boostActive,
      boost: Math.floor(player.boost), banner, bannerT, popups,
      playerX: player.x, playerTilt: player.tilt, best, finalScore, finalTime,
      finishBonus, crashFlash, track,
    };
  }

  return {
    createRng: makeRng,
    startRace, update, snapshot, resetRun,
    get state() { return state; },
    setState(s) { state = s; },
    setSpeed(v) { speed = v; },
    clearBanner() { banner = null; bannerT = 0; },
    setScore(v) { score = v; },
    setLives(v) { lives = v; },
    setLap(v) { lap = v; },
    setRaceTime(v) { raceTime = v; },
    setFinal(v, t) { finalScore = v; finalTime = t; },
    setBest(v) { best = v; },
    track,
    player,
  };
}
