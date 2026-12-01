// =====================================================================
// RoadWaveBackground.jsx
// A premium SVG backdrop: a road that rolls away like a wave toward a
// glowing horizon. It sits BEHIND the (transparent) 3D canvas.
//
// How it works:
//   - Each lane line is a curve drawn from the near edge (bottom of the
//     screen) to a vanishing point. The lines get closer together and
//     fainter as they go away, which gives the feeling of depth.
//   - A slow sine wave runs along every line so the road "breathes".
//   - The paths are redrawn every frame by changing the "d" attribute
//     directly (no React re-render), so it stays light.
//   - "speed" controls how fast the road flows. The intro runs it fast
//     (the car is driving in), then it eases down once the car is parked.
//
// EDIT THE NUMBERS in CONFIG to change the look. Nothing else needs to change.
// =====================================================================

import { useEffect, useRef } from 'react';

// Size of the drawing (it scales to fill the screen, see preserveAspectRatio below)
const W = 1920;
const H = 1080;

const CONFIG = {
  vanishing: { x: 560, y: 420 }, // where the road disappears (the horizon). Left = glow sits behind the headline
  lanes: 15, // how many lines (more = denser)
  roadWidthNear: 3000, // how wide the road is at the bottom edge
  bend: 300, // how much the road curves sideways toward the lower right
  waveHeight: 46, // how tall the rolling waves are (in pixels, at the near edge)
  waveLength: 2.2, // how many waves fit between the horizon and the viewer
  points: 70, // smoothness of each line
};

// Pre-compute the lane positions once: -1 (far left) to +1 (far right)
const LANES = Array.from({ length: CONFIG.lanes }, (_, i) => (i / (CONFIG.lanes - 1)) * 2 - 1);

// Build the "d" attribute for one lane at a given moment.
// lane = -1..1, phase = how far the wave has travelled
function lanePath(lane, phase) {
  const { vanishing: vp, roadWidthNear, bend, waveHeight, waveLength, points } = CONFIG;
  const bottomY = H + 160; // go a little past the bottom so lines never end on screen
  let d = '';

  for (let i = 0; i <= points; i++) {
    // depth: 0 = at the horizon, 1 = at the viewer
    const t = i / points;
    // perspective: things change faster when they are close
    const depth = Math.pow(t, 1.9);

    // The road bends: its centre drifts to the right as it comes toward us
    const centre = vp.x + bend * Math.pow(t, 1.4) + 380 * t;

    // The lane's sideways spread grows with depth
    const x = centre + lane * (roadWidthNear / 2) * depth;

    // Vertical position runs from the horizon to below the screen
    let y = vp.y + (bottomY - vp.y) * depth;

    // The rolling wave (taller near the viewer, flat at the horizon).
    // Each lane is slightly out of step so the road ripples like fabric.
    const wave = Math.sin((t * waveLength - phase) * Math.PI * 2 + lane * 1.1);
    y += wave * waveHeight * depth;

    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
  }
  return d;
}

export default function RoadWaveBackground({ parked = false }) {
  // One ref per lane path, so we can redraw them every frame
  const laneRefs = useRef([]);
  const dashRef = useRef(null);
  const glowRef = useRef(null);

  // The current flow speed (we ease toward the target speed)
  const speed = useRef(1.6);
  const target = useRef(1.6);

  // Update the target speed whenever "parked" changes
  useEffect(() => {
    target.current = parked ? 0.12 : 1.6;
  }, [parked]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let phase = 0;
    let dash = 0;
    let last = performance.now();
    let lastDraw = 0;
    let frameId;

    // Draw the lines once at the start (also what reduced-motion visitors see)
    const draw = () => {
      LANES.forEach((lane, i) => {
        const el = laneRefs.current[i];
        if (el) el.setAttribute('d', lanePath(lane, phase));
      });
      if (dashRef.current) dashRef.current.setAttribute('d', lanePath(0, phase));
    };
    draw();
    if (reduced) return;

    const tick = (now) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;

      // Ease the speed toward its target (smooth slow-down when the car parks)
      speed.current += (target.current - speed.current) * Math.min(delta * 1.4, 1);

      phase += delta * 0.05 * speed.current; // wave travel
      dash += delta * 220 * speed.current; // centre-line dashes rushing past

      // Redraw about 30 times a second while the car moves, 15 once it is parked.
      // (The eye cannot tell, and it keeps the 3D scene running smoothly.)
      const gap = speed.current > 0.5 ? 33 : 66;
      if (now - lastDraw >= gap) {
        lastDraw = now;
        draw();
        if (dashRef.current) dashRef.current.style.strokeDashoffset = String(-dash);
      }

      // The horizon glow pulses very gently
      if (glowRef.current) glowRef.current.style.opacity = String(0.85 + Math.sin(now / 2200) * 0.1);

      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const { vanishing: vp } = CONFIG;

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${W} ${H}`}
      // "slice" = fill the whole screen and crop the edges (no empty bars)
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        {/* The base: deep Obsidian with a faint Graphite lift near the horizon */}
        <radialGradient id="rw-base" cx={vp.x / W} cy={vp.y / H} r="0.95">
          <stop offset="0" stopColor="#252D35" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#171C22" />
          <stop offset="1" stopColor="#0B0E12" />
        </radialGradient>

        {/* Horizon glow: a warm Champagne light where the road meets the sky */}
        <radialGradient id="rw-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#C5A779" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#C5A779" stopOpacity="0.14" />
          <stop offset="1" stopColor="#C5A779" stopOpacity="0" />
        </radialGradient>

        {/* Lines fade out toward the horizon (top) and shine toward the viewer (bottom) */}
        <linearGradient id="rw-line" gradientUnits="userSpaceOnUse" x1="0" y1={vp.y} x2="0" y2={H}>
          <stop offset="0" stopColor="#C5A779" stopOpacity="0" />
          <stop offset="0.35" stopColor="#C5A779" stopOpacity="0.38" />
          <stop offset="1" stopColor="#E3CFA6" stopOpacity="0.85" />
        </linearGradient>

        {/* A cooler Titanium version for the in-between lines */}
        <linearGradient id="rw-line-cool" gradientUnits="userSpaceOnUse" x1="0" y1={vp.y} x2="0" y2={H}>
          <stop offset="0" stopColor="#89939C" stopOpacity="0" />
          <stop offset="0.4" stopColor="#89939C" stopOpacity="0.26" />
          <stop offset="1" stopColor="#89939C" stopOpacity="0.5" />
        </linearGradient>

        {/* Silk ribbons: fade in and out along their length, like the swoosh in the logo */}
        <linearGradient id="rw-ribbon" gradientUnits="userSpaceOnUse" x1="-100" y1="0" x2="1700" y2="0">
          <stop offset="0" stopColor="#C5A779" stopOpacity="0" />
          <stop offset="0.45" stopColor="#C5A779" stopOpacity="0.2" />
          <stop offset="1" stopColor="#C5A779" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rw-rim" gradientUnits="userSpaceOnUse" x1="-100" y1="0" x2="2000" y2="0">
          <stop offset="0" stopColor="#E3CFA6" stopOpacity="0" />
          <stop offset="0.3" stopColor="#E3CFA6" stopOpacity="0.75" />
          <stop offset="0.75" stopColor="#C5A779" stopOpacity="0.35" />
          <stop offset="1" stopColor="#C5A779" stopOpacity="0" />
        </linearGradient>

        {/* Darkens the bottom so the car's floor shadow reads well */}
        <linearGradient id="rw-floor" gradientUnits="userSpaceOnUse" x1="0" y1={H * 0.74} x2="0" y2={H}>
          <stop offset="0" stopColor="#0B0E12" stopOpacity="0" />
          <stop offset="1" stopColor="#0B0E12" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      {/* 1. Base colour */}
      <rect width={W} height={H} fill="url(#rw-base)" />

      {/* 2. Horizon glow (a wide soft ellipse, then a brighter small core) */}
      <g ref={glowRef}>
        <ellipse cx={vp.x} cy={vp.y} rx="720" ry="200" fill="url(#rw-glow)" />
        <ellipse cx={vp.x} cy={vp.y} rx="260" ry="46" fill="url(#rw-glow)" />
      </g>

      {/* 2b. Two big swoosh ribbons that echo the logo: one low and one high.
          They float very gently (see the style block at the bottom). */}
      <g className="rw-float rw-float-a" fill="none">
        <path
          d="M -100 430 C 300 390 560 190 1000 75 C 1250 15 1450 15 1700 -40 C 1400 40 1250 80 1020 150 C 640 260 380 440 -100 460 Z"
          fill="url(#rw-ribbon)"
        />
        <path d="M -100 430 C 300 390 560 190 1000 75 C 1250 15 1450 15 1700 -40" stroke="url(#rw-rim)" strokeWidth="1.8" />
      </g>
      <g className="rw-float rw-float-b" fill="none">
        <path
          d="M -100 1020 C 300 990 540 800 920 705 C 1250 620 1550 650 2050 560 C 1600 700 1300 720 980 810 C 640 905 420 1085 -100 1090 Z"
          fill="url(#rw-ribbon)"
        />
        <path d="M -100 1020 C 300 990 540 800 920 705 C 1250 620 1550 650 2050 560" stroke="url(#rw-rim)" strokeWidth="2.2" />
      </g>

      {/* 3. The lane lines. Every other line is Champagne, the rest Titanium (sparing gold). */}
      <g fill="none" strokeLinecap="round">
        {LANES.map((lane, i) => {
          const isEdge = i === 0 || i === LANES.length - 1;
          const gold = i % 4 === 0;
          return (
            <path
              key={i}
              ref={(el) => (laneRefs.current[i] = el)}
              stroke={gold ? 'url(#rw-line)' : 'url(#rw-line-cool)'}
              strokeWidth={isEdge ? 2.4 : gold ? 1.6 : 1}
            />
          );
        })}

        {/* 4. The centre line: dashed, rushing toward you */}
        <path
          ref={dashRef}
          stroke="url(#rw-line)"
          strokeWidth="3"
          strokeDasharray="38 62"
          opacity="0.9"
        />
      </g>

      {/* 5. Dark floor at the bottom, so the car sits on something */}
      <rect y={H * 0.74} width={W} height={H * 0.26} fill="url(#rw-floor)" />

      {/* Gentle floating motion for the ribbons (switched off for people who prefer less motion) */}
      <style>{`
        .rw-float { animation: rw-drift 11s ease-in-out infinite alternate; }
        .rw-float-b { animation-duration: 14s; animation-direction: alternate-reverse; }
        @keyframes rw-drift { from { transform: translateY(-10px); } to { transform: translateY(10px); } }
        @media (prefers-reduced-motion: reduce) { .rw-float { animation: none; } }
      `}</style>
    </svg>
  );
}
