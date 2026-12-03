// Comet Circuit Rush: boot and frame loop. Sizes the canvas to the window
// while keeping the game's 960x640 view, steps the race on a clamped delta,
// and renders every frame. In ?shot= mode it steps a fixed number of frames
// and then stops, so a screenshot captures one stable scene.
import { VIEW_W, VIEW_H } from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRace } from './race.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261203);
const rng = makeRng(seed);
const audio = createAudio();
const input = createInput(canvas);
const race = createRace(rng, audio);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale);
  canvas.height = Math.round(VIEW_H * scale);
  canvas.style.width = canvas.width + 'px';
  canvas.style.height = canvas.height + 'px';
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

const shot = stageShot(race, params);
let shotStepsLeft = shot ? shot.steps : 0;
let last = performance.now();
let elapsed = 0;

function describeState(s) {
  if (s.state === 'title') return 'Comet Circuit Rush. Title screen. Press Enter to race.';
  if (s.state === 'race') return 'Racing. Score ' + s.score + ', lap ' + s.lap + ' of 3, lives ' + s.lives + '.';
  if (s.state === 'paused') return 'Paused. Score ' + s.score + '.';
  if (s.state === 'over') return 'Game over. Final score ' + s.finalScore + '.';
  return 'Race complete. Final score ' + s.finalScore + '.';
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  elapsed += dt;
  const stepDt = shot ? shot.dt : dt;
  race.update(stepDt, input);
  input.endFrame();
  const s = race.snapshot();
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  render(ctx, s, elapsed);
  statusEl.textContent = describeState(s);
  if (shot) {
    shotStepsLeft -= 1;
    if (shotStepsLeft <= 0) return;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
