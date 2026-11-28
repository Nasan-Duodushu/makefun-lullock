// Moonrise Dial — staged screenshot states. The screenshots the judge sees
// must show the session as it goes: the start, the dimmed middle, and the
// closing breathing cue. Each stage sets the puzzle to a fixed, honest state
// the game itself can reach, then waits for the render to settle.

import { setRingAngle } from './puzzle.js';

export const SHOTS = [
  {
    name: '1-start',
    describe: 'bright dusk, rings scattered, the dial waiting',
    apply(puzzle, api) {
      api.setPhase('play');
      setRingAngle(puzzle, 0, 1.4);
      setRingAngle(puzzle, 1, 1.7);
      setRingAngle(puzzle, 2, 1.1);
    },
  },
  {
    name: '2-mid',
    describe: 'two rings near the top, the scene half-dimmed',
    apply(puzzle, api) {
      api.setPhase('play');
      setRingAngle(puzzle, 0, -1.57);
      setRingAngle(puzzle, 1, -1.62);
      setRingAngle(puzzle, 2, 0.7);
    },
  },
  {
    name: '3-end',
    describe: 'the moon is up, deep night, the breathing circle swelling',
    apply(puzzle, api) {
      setRingAngle(puzzle, 0, -1.5708);
      setRingAngle(puzzle, 1, -1.5708);
      setRingAngle(puzzle, 2, -1.5708);
      api.setPhase('breathing');
      api.setBreath(2.0); // mid-inhale: the circle is wide, the words read
    },
  },
];

export function applyShot(name) {
  const api = window.__lullock;
  if (!api) return false;
  const shot = SHOTS.find((s) => s.name === name);
  if (!shot) return false;
  shot.apply(api.puzzle, api);
  return true;
}

window.__lullockShots = { applyShot, SHOTS };
