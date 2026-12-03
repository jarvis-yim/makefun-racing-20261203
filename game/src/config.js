// Comet Circuit Rush: tuning constants. One clear job: every number that
// shapes how the race feels lives here, so balancing never touches logic.
export const VIEW_W = 960;
export const VIEW_H = 640;

export const ROAD_LEFT = 250;
export const ROAD_RIGHT = 710;
export const ROAD_TOP = 0;
export const ROAD_BOTTOM = VIEW_H;
export const LANE_COUNT = 3;

export function laneCenter(lane) {
  const roadW = ROAD_RIGHT - ROAD_LEFT;
  return ROAD_LEFT + (roadW * (lane + 0.5)) / LANE_COUNT;
}

export const PLAYER_Y = 520;
export const PLAYER_W = 56;
export const PLAYER_H = 92;

export const BASE_SPEED = 420;
export const MAX_SPEED = 980;
export const ACCEL = 520;
export const BRAKE = 900;
export const DRAG = 140;
export const BOOST_SPEED = 1250;
export const BOOST_DRAIN = 42;
export const BOOST_REFILL = 6;

export const STEER_SPEED = 560;
export const STEER_ACCEL = 2600;

export const LAP_LENGTH = 9000;
export const TOTAL_LAPS = 3;
export const START_LIVES = 3;
export const MAX_LIVES = 5;

export const COIN_SCORE = 25;
export const NEAR_MISS_SCORE = 50;
export const LAP_BONUS = 500;
export const FINISH_TIME_BONUS_PER_SEC = 10;

export const CRASH_INVULN = 2.0;
export const SLICK_SPIN = 0.9;

export const TRAFFIC_COLORS = ['#ff5d5d', '#ffb02e', '#3ec6ff', '#b678ff', '#7dff6a'];
export const PLAYER_COLOR = '#ffe14d';

export function difficultyForLap(lap) {
  return {
    trafficGapMin: Math.max(150, 330 - lap * 55),
    trafficGapMax: Math.max(320, 560 - lap * 60),
    trafficSpeedMin: 150 + lap * 35,
    trafficSpeedMax: 260 + lap * 45,
    coinChance: 0.55,
    padChance: 0.12,
    slickChance: lap >= 2 ? 0.14 : 0.05,
  };
}
