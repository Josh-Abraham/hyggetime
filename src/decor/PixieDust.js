import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

const MAX_DPR = 1.5;
const MAX_DT = 0.1;
const FIRST_DELAY = [4, 15];
const GAP = [15, 45];
const DURATION = [3.5, 6];
const SWOOP_CHANCE = 0.3;
const GLINT_RATE = 120;
const GLINT_LIFE = [0.8, 1.6];
const MAX_GLINTS = 200;
const HEAD_SIZE = 0.012;
const HEAD_HALO = 0.035;
const GLINT_SIZE = [0.003, 0.006];
const GLINT_HALO = 4;
const DRIFT = 0.02;
const GRAVITY = 0.025;
const GOLD_SHARE = 0.4;
const SPRITE_PIXELS = 64;

const between = ([low, high]) => low + Math.random() * (high - low);

// Deterministic 0-1 value per number, so a glint's look never changes between frames
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const ease = (u) => {
  const t = Math.min(Math.max(u, 0), 1);
  return 0.5 * t * t * (3 - 2 * t) + 0.5 * t;
};

const bezier = ([p0, p1, p2, p3], t) => {
  const m = 1 - t;
  const a = m * m * m;
  const b = 3 * m * m * t;
  const c = 3 * m * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ];
};

const createSim = () => ({ simTime: 0, nextFlightAt: between(FIRST_DELAY), flight: null });

const createFlight = (band, startedAt) => {
  const [top, bottom] = band;
  const inBand = () => top + Math.random() * (bottom - top);
  const rightward = Math.random() < 0.5;
  const startX = rightward ? -0.08 : 1.08;
  const endX = rightward ? 1.08 : -0.08;
  const controlX = () => startX + (endX - startX) * (0.2 + Math.random() * 0.6);
  const swoop = Math.random() < SWOOP_CHANCE;
  const dipFirst = Math.random() < 0.5;
  const first = swoop ? (dipFirst ? bottom : top) : inBand();
  const second = swoop ? (dipFirst ? top : bottom) : inBand();
  return {
    startedAt,
    duration: between(DURATION),
    seed: Math.random() * 1000,
    points: [[startX, inBand()], [controlX(), first], [controlX(), second], [endX, inBand()]],
  };
};

let sprites = null;

const glowSprite = (inner) => {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_PIXELS;
  sprite.height = SPRITE_PIXELS;
  const ctx = sprite.getContext('2d');
  const half = SPRITE_PIXELS / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, `rgba(${inner}, 1)`);
  gradient.addColorStop(0.25, `rgba(${inner}, 0.55)`);
  gradient.addColorStop(1, `rgba(${inner}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SPRITE_PIXELS, SPRITE_PIXELS);
  return sprite;
};

const getSprites = () => {
  if (!sprites) sprites = { white: glowSprite('255, 250, 240'), gold: glowSprite('255, 205, 110') };
  return sprites;
};

const drawGlow = (ctx, sprite, x, y, side, alpha) => {
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, x - side / 2, y - side / 2, side, side);
};

const drawFlight = (ctx, flight, elapsed, w, h) => {
  const { white, gold } = getSprites();
  const { duration, seed, points } = flight;
  const newest = Math.floor(Math.min(elapsed, duration) * GLINT_RATE);
  const oldest = Math.max(0, Math.ceil((elapsed - GLINT_LIFE[1]) * GLINT_RATE), newest - MAX_GLINTS + 1);
  for (let k = oldest; k <= newest; k += 1) {
    const born = k / GLINT_RATE;
    const age = elapsed - born;
    const life = GLINT_LIFE[0] + (GLINT_LIFE[1] - GLINT_LIFE[0]) * hash(k + seed);
    if (age < life) {
      const [x, y] = bezier(points, ease(born / duration));
      const fade = 1 - age / life;
      const size = w * (GLINT_SIZE[0] + (GLINT_SIZE[1] - GLINT_SIZE[0]) * hash(k * 3.7 + seed + 2));
      drawGlow(
        ctx,
        hash(k * 5.3 + seed + 3) < GOLD_SHARE ? gold : white,
        x * w + (hash(k * 7.13 + seed + 1) - 0.5) * DRIFT * w,
        y * h + (hash(k * 9.31 + seed + 4) - 0.5) * DRIFT * w + GRAVITY * w * age * age,
        size * GLINT_HALO * (0.4 + 0.6 * fade),
        fade * fade * 0.9,
      );
    }
  }
  if (elapsed <= duration) {
    const [x, y] = bezier(points, ease(elapsed / duration));
    drawGlow(ctx, gold, x * w, y * h, HEAD_HALO * w, 0.55);
    drawGlow(ctx, white, x * w, y * h, HEAD_SIZE * w * 2, 1);
  }
};

const drawFrame = (canvas, sim, frameW, frameH) => {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(canvas.width / frameW, 0, 0, canvas.height / frameH, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.clearRect(0, 0, frameW, frameH);
  if (sim?.flight) drawFlight(ctx, sim.flight, sim.simTime - sim.flight.startedAt, frameW, frameH);
};

// A sparkle that crosses the frame now and then, trailing glints that fade and drift down. Sim time
// only advances while active, so pausing freezes both the flight and the countdown to the next one.
const PixieDust = ({
  w, h, band, active, visible,
}) => {
  const canvasRef = useRef(null);
  const simRef = useRef(null);
  const latest = useRef({ w, h, band });
  const backingW = Math.max(1, Math.round(w));
  const backingH = Math.max(1, Math.round(h));

  useEffect(() => {
    latest.current = { w, h, band };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.max(1, Math.round(backingW * dpr));
    canvas.height = Math.max(1, Math.round(backingH * dpr));
    // Resizing wipes the canvas; redraw so a paused flight stays on screen
    drawFrame(canvas, simRef.current, latest.current.w, latest.current.h);
  }, [backingW, backingH]);

  useEffect(() => {
    if (visible) return;
    simRef.current = null;
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  }, [visible]);

  useEffect(() => {
    if (!active) return undefined;
    let last = null;
    let frameId = 0;
    const tick = (now) => {
      frameId = requestAnimationFrame(tick);
      const dt = last === null ? 0 : Math.min((now - last) / 1000, MAX_DT);
      last = now;
      if (!simRef.current) simRef.current = createSim();
      const sim = simRef.current;
      sim.simTime += dt;
      if (!sim.flight) {
        if (sim.simTime < sim.nextFlightAt) return;
        sim.flight = createFlight(latest.current.band, sim.simTime);
      }
      if (sim.simTime - sim.flight.startedAt > sim.flight.duration + GLINT_LIFE[1]) {
        sim.flight = null;
        sim.nextFlightAt = sim.simTime + between(GAP);
      }
      drawFrame(canvasRef.current, sim, latest.current.w, latest.current.h);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="decor-pixie-dust"
      style={{ opacity: visible ? 1 : 0 }}
    />
  );
};

PixieDust.propTypes = {
  w: PropTypes.number.isRequired,
  h: PropTypes.number.isRequired,
  band: PropTypes.arrayOf(PropTypes.number).isRequired,
  active: PropTypes.bool.isRequired,
  visible: PropTypes.bool.isRequired,
};

export default PixieDust;
