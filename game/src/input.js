// Comet Circuit Rush: keyboard + pointer input. Keys are tracked as a held
// set; pressed() answers edge-triggered actions (start, pause, restart).
export function createInput(canvas) {
  const held = new Set();
  const pressedQueue = new Set();
  const pointer = { x: null, active: false, down: false };

  function codeOf(e) {
    return e.code || e.key || '';
  }

  function onKeyDown(e) {
    const c = codeOf(e);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(c)) {
      e.preventDefault();
    }
    if (!held.has(c)) pressedQueue.add(c);
    held.add(c);
  }

  function onKeyUp(e) {
    held.delete(codeOf(e));
  }

  function rect() {
    return canvas.getBoundingClientRect();
  }

  function trackPointer(e) {
    const r = rect();
    pointer.x = ((e.clientX - r.left) / r.width) * 960;
    pointer.active = true;
  }

  function onPointerDown(e) {
    trackPointer(e);
    pointer.down = true;
  }

  function onPointerUp() {
    pointer.down = false;
  }

  function onPointerMove(e) {
    if (pointer.down) trackPointer(e);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointermove', onPointerMove);

  function heldAny(...codes) {
    return codes.some((c) => held.has(c));
  }

  function pressed(...codes) {
    return codes.some((c) => pressedQueue.has(c));
  }

  function endFrame() {
    pressedQueue.clear();
  }

  return {
    held,
    pointer,
    steerLeft() { return heldAny('ArrowLeft', 'KeyA'); },
    steerRight() { return heldAny('ArrowRight', 'KeyD'); },
    accelerate() { return heldAny('ArrowUp', 'KeyW'); },
    brake() { return heldAny('ArrowDown', 'KeyS'); },
    boost() { return heldAny('Space'); },
    startPressed() { return pressed('Enter', 'Space', 'NumpadEnter'); },
    pausePressed() { return pressed('KeyP', 'Escape'); },
    restartPressed() { return pressed('KeyR'); },
    anyPressed() { return pressedQueue.size > 0; },
    endFrame,
  };
}
