// Moonrise Dial — the session loop. Three phases, no rush:
// play (turn the rings) -> breathing (three slow breaths) -> done.

import { CANVAS_W, CANVAS_H, BREATH_IN_S, BREATH_OUT_S, BREATH_COUNT } from './config.js';
import { createPuzzle, updatePuzzle, resetPuzzle } from './puzzle.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, setQuiet, chime } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const puzzle = createPuzzle();
let phase = 'play'; // play | breathing | done
let breath = { elapsed: 0, count: 0 };
let lastSettled = [false, false, false];
let lastTime = performance.now();

attachInput(canvas, puzzle, {
  onRestart: () => {
    resetPuzzle(puzzle);
    phase = 'play';
    breath = { elapsed: 0, count: 0 };
    lastSettled = [false, false, false];
  },
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (phase === 'play') {
    updatePuzzle(puzzle, dt);
    // A soft chime the first moment each ring settles into place.
    puzzle.rings.forEach((ring, i) => {
      if (ring.settled && !lastSettled[i]) chime();
      lastSettled[i] = ring.settled;
    });
    setQuiet(puzzle.progress);
    if (puzzle.solved) {
      phase = 'breathing';
      breath = { elapsed: 0, count: 0 };
    }
  } else if (phase === 'breathing') {
    breath.elapsed += dt;
    const total = BREATH_IN_S + BREATH_OUT_S;
    if (breath.elapsed >= total * BREATH_COUNT) phase = 'done';
  }

  drawScene(ctx, puzzle, phase, breath);
  requestAnimationFrame(frame);
}

// Expose the session for staged screenshots (shots.js drives these states).
window.__lullock = {
  puzzle,
  setPhase: (p) => { phase = p; },
  setBreath: (elapsed) => { breath = { elapsed, count: 0 }; },
  getPhase: () => phase,
};

// A staged screenshot state can be picked from the URL, e.g. ?shot=2-mid,
// the way shots.json lists them. Applied once the first frame has drawn.
const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) {
  setTimeout(() => {
    if (window.__lullockShots) window.__lullockShots.applyShot(shotParam);
  }, 300);
}

requestAnimationFrame(frame);
