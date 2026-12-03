// Comet Circuit Rush: the road and everything on it. Traffic cars, star
// shards, boost pads and oil slicks are spawned above the screen, scroll
// down with the road, and are retired below it. Spawning reads the lap's
// difficulty so later laps are denser and faster.
import {
  ROAD_LEFT, ROAD_RIGHT, VIEW_H, laneCenter, difficultyForLap, TRAFFIC_COLORS,
} from './config.js';
import { range, pick, chance } from './random.js';

export function createTrack(rng) {
  const entities = [];
  let spawnIn = 260;
  let scroll = 0;

  function clear() {
    entities.length = 0;
    spawnIn = 260;
    scroll = 0;
  }

  function spawnRow(lap) {
    const d = difficultyForLap(lap);
    const lanes = [0, 1, 2].sort(() => rng() - 0.5);
    const busy = chance(rng, 0.62) ? 2 : 1;
    for (let i = 0; i < busy; i++) {
      const lane = lanes[i];
      const roll = rng();
      if (roll < d.padChance) {
        entities.push({ kind: 'pad', lane, y: -70, w: 84, h: 46, hit: false });
      } else if (roll < d.padChance + d.slickChance) {
        entities.push({ kind: 'slick', lane, y: -70, w: 88, h: 40, hit: false });
      } else {
        entities.push({
          kind: 'car',
          lane,
          y: -110,
          w: 56,
          h: 92,
          speed: range(rng, d.trafficSpeedMin, d.trafficSpeedMax),
          color: pick(rng, TRAFFIC_COLORS),
          passed: false,
          wobble: range(rng, 0, Math.PI * 2),
        });
      }
    }
    if (chance(rng, d.coinChance)) {
      const lane = lanes[busy % 3];
      for (let k = 0; k < 3; k++) {
        entities.push({ kind: 'coin', lane, y: -60 - k * 64, w: 34, h: 34, taken: false, spin: rng() * Math.PI });
      }
    }
    spawnIn = range(rng, d.trafficGapMin, d.trafficGapMax);
  }

  // Advance the world by dt seconds at the player's road speed. Returns the
  // entities that scrolled past the player this frame (for near-miss checks).
  function update(dt, roadSpeed, lap, playerY) {
    scroll += roadSpeed * dt;
    spawnIn -= roadSpeed * dt;
    if (spawnIn <= 0) spawnRow(lap);
    const passedBy = [];
    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      const own = e.kind === 'car' ? e.speed : 0;
      e.y += (roadSpeed - own) * dt;
      if (e.kind === 'car' && !e.passed && e.y > playerY + 60) {
        e.passed = true;
        passedBy.push(e);
      }
      if (e.y - e.h > VIEW_H + 40) entities.splice(i, 1);
    }
    return passedBy;
  }

  function roadX() {
    return { left: ROAD_LEFT, right: ROAD_RIGHT };
  }

  return { entities, clear, update, roadX, laneCenter, get scroll() { return scroll; } };
}
