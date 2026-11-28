// Moonrise Dial — puzzle state: three rings, their angles, alignment.
// A ring's angle is where its crescent notch currently points. The puzzle
// is solved when every notch rests at the top of the dial.

import {
  RINGS, NOTCH_ANGLE, SETTLE_TOLERANCE, MAX_RING_SPEED, RING_EASE,
} from './config.js';

function wrapAngle(a) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

export function createPuzzle() {
  return {
    rings: RINGS.map((r) => ({
      ...r,
      angle: r.startAngle,
      target: r.startAngle,
      settled: false,
    })),
    solved: false,
    // progress 0..1: how close the three notches are to meeting at the top.
    progress: 0,
  };
}

// How far one ring's notch is from the top, 0 (there) to 1 (opposite side).
export function ringDistance(ring) {
  return Math.abs(wrapAngle(ring.angle - NOTCH_ANGLE)) / Math.PI;
}

export function ringSettled(ring) {
  return Math.abs(wrapAngle(ring.angle - NOTCH_ANGLE)) <= SETTLE_TOLERANCE;
}

export function updatePuzzle(puzzle, dt) {
  let total = 0;
  for (const ring of puzzle.rings) {
    // Ease toward the target angle, never faster than the gentle cap:
    // a big gap moves at the capped speed, a small gap closes in one step.
    const diff = wrapAngle(ring.target - ring.angle);
    const step = Math.max(-MAX_RING_SPEED * dt, Math.min(MAX_RING_SPEED * dt, diff));
    ring.angle = wrapAngle(ring.angle + step);
    ring.settled = ringSettled(ring);
    total += 1 - ringDistance(ring);
  }
  const raw = total / puzzle.rings.length;
  // Progress eases toward the raw value so the dimming never jumps.
  puzzle.progress += (raw - puzzle.progress) * RING_EASE;
  if (puzzle.rings.every((r) => r.settled)) puzzle.solved = true;
  return puzzle;
}

// Rotate one ring by a delta (radians), clamped to the gentle speed.
export function nudgeRing(puzzle, ringId, delta) {
  const ring = puzzle.rings[ringId];
  if (!ring) return;
  ring.target = wrapAngle(ring.target + delta);
}

// Set a ring's angle directly (used by the staged screenshot states).
export function setRingAngle(puzzle, ringId, angle) {
  const ring = puzzle.rings[ringId];
  if (!ring) return;
  ring.angle = wrapAngle(angle);
  ring.target = ring.angle;
  ring.settled = ringSettled(ring);
  puzzle.progress = puzzle.rings.reduce((s, r) => s + (1 - ringDistance(r)), 0) / puzzle.rings.length;
  puzzle.solved = puzzle.rings.every((r) => r.settled);
}

export function resetPuzzle(puzzle) {
  for (const ring of puzzle.rings) {
    ring.angle = ring.startAngle;
    ring.target = ring.startAngle;
    ring.settled = false;
  }
  puzzle.solved = false;
  puzzle.progress = 0;
}
