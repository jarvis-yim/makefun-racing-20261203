// Comet Circuit Rush: screenshot staging. ?shot=start|play|rush|end builds
// one fixed scene from the game's own state and rendering, then freezes it
// so the capture is stable. Nothing here draws anything the game cannot
// draw while being played; it only sets up a state and lets the loop run a
// fixed number of steps.
import { laneCenter } from './config.js';
import { makeRng } from './random.js';

export function stageShot(race, params) {
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || 1);
  const rng = makeRng(seed * 7919 + 13);
  const track = race.track;

  function putCar(lane, y, color) {
    track.entities.push({
      kind: 'car', lane, y, w: 56, h: 92,
      speed: 200, color, passed: false, wobble: rng() * Math.PI * 2,
    });
  }

  function putCoins(lane, yTop) {
    for (let k = 0; k < 3; k++) {
      track.entities.push({ kind: 'coin', lane, y: yTop + k * 64, w: 34, h: 34, taken: false, spin: rng() * Math.PI });
    }
  }

  if (shot === 'start') {
    race.setState('title');
    race.setBest(2480);
    putCar(0, 180, '#ff5d5d');
    putCar(2, 330, '#3ec6ff');
    putCoins(1, 120);
    return { steps: 2, dt: 1 / 60 };
  }

  if (shot === 'play') {
    race.startRace();
    race.setScore(1250);
    race.setLap(2);
    race.setRaceTime(47.5);
    race.setSpeed(680);
    race.clearBanner();
    race.player.x = laneCenter(1);
    putCar(0, 150, '#ff5d5d');
    putCar(2, 260, '#ffb02e');
    putCar(1, 420, '#b678ff');
    putCoins(1, 90);
    track.entities.push({ kind: 'pad', lane: 0, y: 330, w: 84, h: 46, hit: false });
    return { steps: 2, dt: 1 / 60 };
  }

  if (shot === 'rush') {
    race.startRace();
    race.setScore(1980);
    race.setLap(3);
    race.setLives(2);
    race.setRaceTime(118.2);
    race.setSpeed(860);
    race.clearBanner();
    race.player.x = laneCenter(1) - 40;
    race.player.boost = 78;
    putCar(0, 120, '#3ec6ff');
    putCar(2, 200, '#ff5d5d');
    putCar(1, 300, '#7dff6a');
    putCar(0, 430, '#ffb02e');
    putCoins(2, 100);
    track.entities.push({ kind: 'slick', lane: 1, y: 380, w: 88, h: 40, hit: false });
    return { steps: 2, dt: 1 / 60 };
  }

  if (shot === 'end') {
    race.startRace();
    race.setScore(2480);
    race.setLap(3);
    race.setRaceTime(132.4);
    race.setFinal(2480, 132.4);
    race.setBest(2480);
    race.setState('over');
    race.clearBanner();
    putCar(2, 200, '#ff5d5d');
    return { steps: 2, dt: 1 / 60 };
  }

  return null;
}
