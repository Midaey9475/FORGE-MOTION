// =====================================================================
// ExperienceChapter.jsx
// Chapter 3: "Freedom to move".
// The Lexus drives in place (wheels turning, road streaming past, camera drifting)
// while four reasons to rent with FORGE MOTION appear ONE AT A TIME.
// A speedometer-style gauge keeps track: its needle climbs slowly through each reason
// and swings back when the cycle starts again. The old reason rolls away like a turning
// drum and the next one rolls in. Hover to pause, or click a bar / the gauge to jump.
//
// RESPONSIVE: the gauge gets smaller on phones and is left out on very narrow screens
// (it keeps running in the background, so the reasons still change by themselves, and the
// four bars below still let you jump). On short screens the intro sentence goes first.
// If the screen is still too small, the text area scrolls.
// =====================================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionValue, useTransform, useReducedMotion } from 'framer-motion';
import ScrambleText from './ScrambleText';
import AnimatedHeading from './AnimatedHeading';
import { EXPERIENCE, PILLARS } from '../data/experience';

// How long each reason stays open before the next one (seconds)
const STEP_SECONDS = 6.2;

// ---------------------------------------------------------------------
// SpeedGauge: a round gauge inspired by a modern car speedometer.
//   - a 270 degree dial with fine tick marks (the ticks of the open reason glow gold)
//   - a gold needle that climbs slowly through the open reason's part of the dial
//     (this is also the countdown to the next reason)
//   - when the last reason ends, the needle swings back to the start, like a shift
//   - the number at the bottom shows which reason is open
//
// "progress" is a number from 0 (start of the dial) to 1 (end of the dial).
// The needle and the gold arc both follow it.
// ---------------------------------------------------------------------

// The dial runs from -135 to +135 degrees (0 degrees = straight up).
// This is the curved line it is drawn along (radius 36, centre 50,50).
const ARC = 'M 24.54 75.46 A 36 36 0 1 1 75.46 75.46';

function SpeedGauge({ active, total, paused, seconds, onAdvance, onClick }) {
  const reduceMotion = useReducedMotion();

  // The value that drives everything on the gauge
  const progress = useMotionValue(0);
  const needleAngle = useTransform(progress, (v) => -135 + 270 * v);
  const arcFill = useTransform(progress, (v) => Math.max(0, Math.min(1, v))); // never below 0 or above 1

  // Keep the latest "go to the next reason" function, without restarting the needle
  const advance = useRef(onAdvance);
  useEffect(() => {
    advance.current = onAdvance;
  });

  // Move the needle: first swing it to the start of the open reason (if it is somewhere else),
  // then let it climb slowly to the end of that reason. When it gets there, show the next reason.
  useEffect(() => {
    if (paused) return; // hovering: the needle stays where it is

    const start = active / total;
    const end = (active + 1) / total;
    let cancelled = false;
    let controls;

    const run = async () => {
      const now = progress.get();

      // The needle is not in this reason's part of the dial yet (it wrapped round, or someone clicked)
      if (now < start - 0.002 || now > end + 0.002) {
        if (reduceMotion) {
          progress.set(start);
        } else {
          // A spring gives the needle a little bounce, like a real gauge
          controls = animate(progress, start, { type: 'spring', stiffness: 80, damping: 11 });
          await controls;
          if (cancelled) return;
        }
      }

      // Climb to the end of this reason's part of the dial, taking the right amount of time
      const from = progress.get();
      const share = Math.max(end - from, 0) * total; // 1 = the whole reason is left, 0.5 = half
      controls = animate(progress, end, {
        duration: seconds * share,
        ease: 'linear',
        onComplete: () => {
          if (!cancelled) advance.current();
        },
      });
    };

    run();

    // Stop the needle when something changes (a click, hovering, leaving the chapter)
    return () => {
      cancelled = true;
      if (controls) controls.stop();
    };
  }, [active, paused, total, seconds, progress, reduceMotion]);

  // The tick marks around the dial (5 small steps for every reason)
  const ticks = useMemo(() => {
    const perStep = 5;
    const count = total * perStep;
    return Array.from({ length: count + 1 }, (_, k) => {
      const angle = ((-135 + (270 * k) / count) * Math.PI) / 180;
      const major = k % perStep === 0; // the big ticks mark the start / end of each reason
      const inner = major ? 41.5 : 43.5;
      const outer = 47.5;
      return {
        k,
        major,
        x1: 50 + inner * Math.sin(angle),
        y1: 50 - inner * Math.cos(angle),
        x2: 50 + outer * Math.sin(angle),
        y2: 50 - outer * Math.cos(angle),
        // does this tick belong to the open reason?
        lit: k >= active * perStep && k <= (active + 1) * perStep,
      };
    });
  }, [total, active]);

  return (
    <button
      onClick={onClick}
      aria-label="Show the next reason"
      className="relative h-16 w-16 shrink-0 slim:hidden roomy:h-24 roomy:w-24 short:h-14 short:w-14"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0">
        {/* The tick marks */}
        {ticks.map((t) => (
          <line
            key={t.k}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.lit ? '#c5a779' : '#89939c'}
            strokeOpacity={t.lit ? 1 : 0.45}
            strokeWidth={t.major ? 1.6 : 0.9}
          />
        ))}

        {/* The dark track, and the gold arc that fills up behind the needle */}
        <path d={ARC} fill="none" stroke="#252d35" strokeWidth="3" strokeLinecap="round" />
        <motion.path
          d={ARC}
          fill="none"
          stroke="#c5a779"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ pathLength: arcFill }}
        />
      </svg>

      {/* The needle (this whole layer turns around the middle of the gauge) */}
      <motion.div className="absolute inset-0" style={{ rotate: needleAngle }}>
        <span className="absolute left-1/2 top-[15%] h-[35%] w-[2px] -translate-x-1/2 rounded-full bg-ivory shadow-[0_0_8px_rgba(197,167,121,0.9)]" />
      </motion.div>

      {/* The hub in the middle */}
      <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-graphite ring-1 ring-champagne" />

      {/* Which reason is open, in the gap at the bottom of the dial */}
      <span className="absolute inset-x-0 bottom-[5%] text-center font-mono leading-none">
        <span className="text-sm text-ivory">0{active + 1}</span>
        <span className="text-[9px] text-titanium">/0{total}</span>
      </span>
    </button>
  );
}

export default function ExperienceChapter({ onBack, onNext, onReserve, onViewFleet }) {
  // Which reason is showing, and whether the automatic advance is paused (mouse over the reason)
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // People who prefer less motion get a simple fade instead of the rolling drum
  const reduceMotion = useReducedMotion();

  // Show reason number i
  const goTo = (i) => setActive(i);

  // Show the next reason (the gauge calls this when its needle reaches the end of a reason)
  const next = () => setActive((a) => (a + 1) % PILLARS.length);

  // The rolling-drum animation for the text: it rolls in from below and rolls away upwards
  const roll = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, rotateX: -75, y: 28 },
        animate: { opacity: 1, rotateX: 0, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
        exit: { opacity: 0, rotateX: 75, y: -28, transition: { duration: 0.3, ease: 'easeIn' } },
      };

  const pillar = PILLARS[active];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      transition={{ duration: 0.8, delay: 0.8 }} // wait a moment while the camera moves
      className="fm-frame pointer-events-none absolute inset-0 z-10 flex flex-col text-ivory"
    >
      {/* Soft dark fade on the left so the text stays readable */}
      <div className="absolute inset-y-0 left-0 -z-10 w-full bg-gradient-to-r from-obsidian/85 via-obsidian/30 to-transparent land:w-3/5 md:w-3/5" />

      {/* data-scroll-area tells the swipe / wheel code that this box scrolls (see useChapterNav.js) */}
      <div className="fm-scroll" data-scroll-area>
        <div className="my-auto max-w-xl land:max-w-[62%]">
          {/* ---------- Headline ---------- */}
          <div className="fm-eyebrow">
            <ScrambleText text={EXPERIENCE.eyebrow} start={true} delay={1.0} duration={1} />
          </div>

          <h2 className="fm-h1 mt-3 font-display roomy:mt-5">
            <AnimatedHeading lines={[EXPERIENCE.headlineTop, EXPERIENCE.headlineBottom]} effect="wave" delay={1.1} />
          </h2>

          <p className="mt-3 max-w-md text-base leading-relaxed text-titanium roomy:mt-5 roomy:text-lg short:hidden">
            {EXPERIENCE.intro}
          </p>

          {/* ---------- The reasons: one at a time, tracked by the gauge ---------- */}
          <div
            className="pointer-events-auto mt-4 roomy:mt-8 short:mt-3"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="flex items-start gap-3 roomy:gap-5">
              <SpeedGauge
                active={active}
                total={PILLARS.length}
                paused={paused}
                seconds={STEP_SECONDS}
                onAdvance={next}
                onClick={next}
              />

              {/* A fixed-height box, so the buttons below never move when the text changes */}
              <div className="min-h-[6.5rem] min-w-0 flex-1 roomy:min-h-[8.5rem] short:min-h-0" style={{ perspective: 900 }}>
                <AnimatePresence mode="wait">
                  <motion.div key={pillar.id} {...roll} style={{ transformOrigin: '50% 50%' }}>
                    <div className="pt-1 font-mono text-xs uppercase tracking-[0.14em] text-ivory roomy:text-sm roomy:tracking-[0.2em]">
                      {pillar.title}
                    </div>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-titanium roomy:mt-3 roomy:text-base">{pillar.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Four short bars: click one to jump to that reason */}
            <div className="mt-1 flex gap-2 slim:ml-0 ml-[4.75rem] roomy:ml-[7.25rem] short:ml-[4.25rem]">
              {PILLARS.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => goTo(i)}
                  aria-label={'Show reason ' + (i + 1) + ': ' + p.title}
                  className="group flex h-5 w-10 items-center"
                >
                  <span
                    className={
                      'block h-px w-full transition-colors duration-500 ' +
                      (i === active ? 'bg-champagne' : 'bg-titanium/40 group-hover:bg-titanium')
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          {/* ---------- Buttons ---------- */}
          <div className="pointer-events-auto mt-4 flex flex-wrap gap-2 roomy:mt-7 roomy:gap-3 short:mt-2">
            <button
              onClick={onReserve}
              className="fm-btn bg-ivory text-obsidian transition-opacity hover:opacity-85"
            >
              Reserve a vehicle
            </button>
            <button
              onClick={onViewFleet}
              className="fm-btn border border-titanium/50 transition-colors hover:border-champagne hover:text-champagne"
            >
              View the fleet
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
