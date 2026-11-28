// Moonrise Dial — input. Drag a ring to turn it, slowly; or pick a ring
// with 1 / 2 / 3 and turn it with the arrow keys. R starts the dial again.
// Nothing here moves fast: every drag is scaled down to a gentle turn.

import { DIAL } from './config.js';
import { nudgeRing } from './puzzle.js';
import { ensureAudio } from './audio.js';

export function attachInput(canvas, puzzle, hooks) {
  let dragging = null; // { ringId, lastAngle }
  let selected = 1; // middle ring is the default keyboard pick

  function ringAt(px, py) {
    const dx = px - DIAL.x;
    const dy = py - DIAL.y;
    const r = Math.hypot(dx, dy);
    for (const ring of puzzle.rings) {
      if (r >= ring.rInner && r <= ring.rOuter) return ring.id;
    }
    return null;
  }

  function pointerAngle(e) {
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (canvas.width / rect.width);
    const py = (e.clientY - rect.top) * (canvas.height / rect.height);
    return { px, py, angle: Math.atan2(py - DIAL.y, px - DIAL.x) };
  }

  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    const { px, py, angle } = pointerAngle(e);
    const ringId = ringAt(px, py);
    if (ringId !== null) {
      dragging = { ringId, lastAngle: angle };
      selected = ringId;
      canvas.setPointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const { angle } = pointerAngle(e);
    let delta = angle - dragging.lastAngle;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    // A drag turns the ring at a quarter of the hand's speed: slow on purpose.
    nudgeRing(puzzle, dragging.ringId, delta * 0.25);
    dragging.lastAngle = angle;
  });

  const endDrag = () => { dragging = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '3') {
      selected = Number(e.key) - 1;
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      ensureAudio();
      const dir = e.key === 'ArrowLeft' ? -1 : 1;
      nudgeRing(puzzle, selected, dir * 0.05);
      e.preventDefault();
      return;
    }
    if (e.key === 'r' || e.key === 'R') hooks.onRestart();
  });

  return { getSelected: () => selected };
}
