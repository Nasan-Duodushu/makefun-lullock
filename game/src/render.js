// Moonrise Dial — canvas rendering. One picture, drawn slowly:
// a dusk sky, a three-ring dial, and the night gathering as the rings align.

import {
  CANVAS_W, CANVAS_H, DIAL, DIM_STOPS, TEXT, VILLAGE_WINDOWS,
  BREATH_IN_S, BREATH_OUT_S,
} from './config.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))},${Math.round(lerp(ca[1], cb[1], t))},${Math.round(lerp(ca[2], cb[2], t))})`;
}

// Interpolate the dim stops by progress (0 = dusk, 1 = deep night).
export function dimAt(progress) {
  const stops = DIM_STOPS;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (progress >= a.at && progress <= b.at) {
      const t = (progress - a.at) / (b.at - a.at || 1);
      return {
        skyTop: mixHex(a.skyTop, b.skyTop, t),
        skyBottom: mixHex(a.skyBottom, b.skyBottom, t),
        hill: mixHex(a.hill, b.hill, t),
        stars: lerp(a.stars, b.stars, t),
        dim: lerp(a.dim, b.dim, t),
      };
    }
  }
  return stops[stops.length - 1];
}

function drawStar(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

// A crescent built from two arcs, filled only: the outer circle's long way
// around the left, then the inner circle's bite back along the right. No
// compositing tricks, so it never punches a hole through the scene below.
function drawCrescent(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 1.009, Math.PI * 2 - 1.009);
  ctx.arc(x + r * 0.45, y, r * 0.85, Math.PI * 2 - 1.473, 1.473, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, ring, dim) {
  const { x, y } = DIAL;
  const mid = (ring.rOuter + ring.rInner) / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ring.angle);
  // Ring band.
  ctx.beginPath();
  ctx.arc(0, 0, ring.rOuter, 0, Math.PI * 2);
  ctx.arc(0, 0, ring.rInner, 0, Math.PI * 2, true);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.10)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, ring.rOuter, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, ring.rInner, 0, Math.PI * 2);
  ctx.stroke();

  if (ring.draw === 'stars') {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.22;
      const px = Math.cos(a) * mid;
      const py = Math.sin(a) * mid;
      drawStar(ctx, px, py, i % 3 === 0 ? 7 : 4.5, 0.55 + 0.45 * dim.stars);
    }
  } else if (ring.draw === 'hills') {
    // A low hill silhouette running around the band: an outer wavy edge and
    // an inner wavy edge, filled as a band (never the whole disc), with lit
    // village windows sitting on it.
    const hillAt = (a) => mid + Math.sin(a * 3 + 0.8) * 9 - 4;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = hillAt(a) + 13;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = 48; i >= 0; i--) {
      const a = (i / 48) * Math.PI * 2;
      const r = hillAt(a) - 13;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = dim.hill;
    ctx.fill();
    for (let i = 0; i < VILLAGE_WINDOWS; i++) {
      const a = (i / VILLAGE_WINDOWS) * Math.PI * 2 + 0.5;
      const r = hillAt(a);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = `rgba(255, 214, 130, ${0.25 + 0.65 * (1 - dim.dim)})`;
      ctx.fillRect(-3, -4, 6, 8);
      ctx.restore();
    }
  } else if (ring.draw === 'moon') {
    // Moon phases around the band: new, crescent, half, gibbous, full.
    const phases = [0.15, 0.35, 0.5, 0.7, 0.95];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.6;
      const px = Math.cos(a) * mid;
      const py = Math.sin(a) * mid;
      const p = phases[i];
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = '#f6ead0';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(20, 26, 58, 0.85)';
      ctx.beginPath();
      ctx.arc(13 * (1 - p) * 1.6 - 4, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // The crescent notch: this ring's mark, drawn at local angle 0 so it
  // rides around with the ring. All three notches meet at the top to win.
  const nx = Math.cos(0) * mid;
  const ny = Math.sin(0) * mid;
  drawCrescent(ctx, nx, ny, 12, '#ffd98a');
  ctx.restore();

  // A small gold tick at the top of the dial: the meeting place.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(0, -DIAL.outerR - 16);
  ctx.lineTo(-7, -DIAL.outerR - 2);
  ctx.lineTo(7, -DIAL.outerR - 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, puzzle, phase, breath) {
  const dim = dimAt(puzzle.progress);
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, dim.skyTop);
  sky.addColorStop(1, dim.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Background stars, fading in as the night gathers.
  if (dim.stars > 0.02) {
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 173) % 1240) + 20;
      const sy = ((i * 97) % 700) + 20;
      drawStar(ctx, sx, sy, 2 + (i % 3), dim.stars * 0.8);
    }
  }

  // The dial.
  for (const ring of puzzle.rings) drawRing(ctx, ring, dim);

  // The moon, rising in the middle as the rings align.
  const moonY = lerp(430, 330, puzzle.progress);
  const moonAlpha = 0.25 + 0.75 * puzzle.progress;
  ctx.save();
  ctx.globalAlpha = moonAlpha;
  drawCrescent(ctx, DIAL.x, moonY, 30, '#fbeecb');
  ctx.restore();

  // The dimming veil: the whole scene darkens smoothly with progress.
  if (dim.dim > 0.01) {
    ctx.fillStyle = `rgba(10, 14, 40, ${dim.dim * 0.55})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  drawSidePanel(ctx, puzzle, phase, breath, dim);
}

function drawSidePanel(ctx, puzzle, phase, breath, dim) {
  const px = 830;
  const ink = puzzle.progress > 0.7 ? '#e8e4f2' : '#3a2c33';
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText(TEXT.title, px, 150);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.globalAlpha = 0.8;
  ctx.fillText(TEXT.subtitle, px, 184);
  ctx.globalAlpha = 1;
  ctx.font = '19px Georgia, serif';
  const lines = TEXT.instruction.split('\n');
  lines.forEach((line, i) => ctx.fillText(line, px, 250 + i * 28));

  // Progress: a thin line that fills as the night gathers.
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, 340);
  ctx.lineTo(px + 330, 340);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(px, 340);
  ctx.lineTo(px + 330 * puzzle.progress, 340);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(TEXT.progress, px, 368);

  if (phase === 'breathing' || phase === 'done') {
    // The breathing circle, swelling and shrinking with the breath.
    const total = BREATH_IN_S + BREATH_OUT_S;
    const t = breath.elapsed % total;
    const inhale = t < BREATH_IN_S;
    const bt = inhale ? t / BREATH_IN_S : (t - BREATH_IN_S) / BREATH_OUT_S;
    const r = inhale ? lerp(46, 92, bt) : lerp(92, 46, bt);
    const cx = px + 165;
    const cy = 520;
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '26px Georgia, serif';
    ctx.textAlign = 'center';
    if (phase === 'breathing') {
      ctx.fillText(inhale ? TEXT.breatheIn : TEXT.breatheOut, cx, cy + 9);
    } else {
      ctx.fillText(TEXT.goodnight, cx, cy + 9);
    }
    ctx.textAlign = 'left';
    ctx.font = 'italic 17px Georgia, serif';
    if (phase === 'done') ctx.fillText(TEXT.again, px, 660);
  } else if (puzzle.solved) {
    ctx.font = '26px Georgia, serif';
    ctx.fillText(TEXT.aligned, px, 520);
  }
  ctx.restore();
}
