// Moonrise Dial — configuration: palette, timings, ring definitions.
// One slow rotating puzzle: three concentric rings turn a night scene into
// alignment. As the rings line up, dusk fades into deep night.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The dial sits slightly left of centre; the right side holds the words.
export const DIAL = { x: 470, y: 400, outerR: 300 };

// Rotation is deliberately slow: a full turn takes ~20 s of steady dragging,
// and the easing never lets a ring snap. Nothing in this game hurries.
export const MAX_RING_SPEED = 0.3; // radians per second, hard cap
export const RING_EASE = 0.045; // per-frame approach toward the target angle

// How long the breathing cue runs: three slow breaths.
export const BREATH_IN_S = 4;
export const BREATH_OUT_S = 6;
export const BREATH_COUNT = 3;

// Dusk -> deep night, as a function of progress (0 = scattered, 1 = aligned).
// Each stop is [skyTop, skyBottom, hill, starAlpha, dimAlpha].
export const DIM_STOPS = [
  { at: 0.0, skyTop: '#f7c98b', skyBottom: '#e8956d', hill: '#7a5a52', stars: 0.0, dim: 0.0 },
  { at: 0.5, skyTop: '#8d7bb0', skyBottom: '#c98a7d', hill: '#4c3a55', stars: 0.45, dim: 0.22 },
  { at: 1.0, skyTop: '#141a3a', skyBottom: '#2c3560', hill: '#1c2340', stars: 1.0, dim: 0.5 },
];

// One notch per ring; alignment means all three notches meet at the top.
export const NOTCH_ANGLE = -Math.PI / 2;

export const RINGS = [
  {
    id: 0, name: 'stars', rOuter: 300, rInner: 232,
    startAngle: 1.4, // scattered at the start, far from the top
    draw: 'stars',
  },
  {
    id: 1, name: 'hills', rOuter: 232, rInner: 158,
    startAngle: 1.7,
    draw: 'hills',
  },
  {
    id: 2, name: 'moon', rOuter: 158, rInner: 62,
    startAngle: 1.1,
    draw: 'moon',
  },
];

// A ring counts as settled when its notch is within this angle of the top.
export const SETTLE_TOLERANCE = 0.06; // radians, ~3.4 degrees

// The moon picture the rings assemble: a crescent over a sleeping village.
export const VILLAGE_WINDOWS = 9;

export const TEXT = {
  title: 'Moonrise Dial',
  subtitle: 'a slow puzzle for switching off',
  instruction: 'Drag a ring, or press 1 · 2 · 3 and turn it with ← →.\nLine up the three crescents at the top to raise the moon.',
  aligned: 'The moon is up.',
  breatheIn: 'Breathe in…',
  breatheOut: 'Breathe out…',
  goodnight: 'Goodnight.',
  again: 'Press R to turn the dial again.',
  progress: 'the night is gathering',
};
