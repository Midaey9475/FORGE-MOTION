// =====================================================================
// Hero.jsx
// The text and controls that sit on top of the 3D scene.
// Nothing here appears until "revealed" becomes true (the 3D intro triggers it).
//
// RESPONSIVE: the text is kept inside the free area of the screen (see .fm-frame in index.css).
// When the screen is short, the extras go first: the specs at the bottom (400 high or less),
// then the description (300 high or less). The headline and the two buttons always stay.
// If the screen is so small that even those do not fit, the text area scrolls.
// =====================================================================

import { motion, AnimatePresence } from 'framer-motion';
import ScrambleText from './ScrambleText';
import { FLEET } from '../data/fleet';

// A small helper that fades an element in (and slides it a little) once "revealed" is true
function fade(revealed, delay = 0, y = 16) {
  return {
    initial: { opacity: 0, y },
    animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
  };
}

export default function Hero({ revealed, category, onExplore, onReserve }) {
  // The text and specs for the selected category
  const item = FLEET[category];

  return (
    // pointer-events-none = clicks pass through to the 3D scene, except on the buttons.
    // "fm-frame fm-frame-tabs" leaves room for the TopBar, the chapter lines and the corner badge.
    // The exit animation fades Hero out when the page moves to the next chapter.
    <motion.div
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="fm-frame fm-frame-tabs pointer-events-none absolute inset-0 z-10 flex flex-col text-ivory"
    >
      {/* Soft dark fade on the left so the text stays readable over the car */}
      <div className="absolute inset-y-0 left-0 -z-10 w-full bg-gradient-to-r from-obsidian/85 via-obsidian/30 to-transparent land:w-3/5 md:w-3/5" />

      {/* ---------- MAIN TEXT (left, vertically centred) ---------- */}
      <div className="fm-scroll">
        <div className="my-auto land:max-w-[62%]">
          {/* Small line above the headline: the fleet division */}
          <div className="fm-eyebrow">
            <ScrambleText text={item.division.toUpperCase()} start={revealed} delay={0.2} duration={1} />
          </div>

          {/* The big headline, decoded line by line */}
          <h1 className="fm-h1 mt-3 font-display [--fm-h1-design:clamp(2.2rem,5.4vw,5rem)] roomy:mt-5">
            <span className="block">
              <ScrambleText text="MOVE WITH" start={revealed} delay={0.4} duration={1.3} />
            </span>
            <span className="block">
              <ScrambleText text="DISTINCTION." start={revealed} delay={0.8} duration={1.5} />
            </span>
          </h1>

          {/* Short description: fades when the category changes */}
          <motion.div {...fade(revealed, 1.0)}>
            <AnimatePresence mode="wait">
              <motion.p
                key={category}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, transition: { duration: 0.25 } }}
                transition={{ duration: 0.5 }}
                className="mt-3 max-w-md text-base leading-relaxed text-titanium roomy:mt-6 roomy:text-lg short:mt-2 short:text-sm micro:hidden"
              >
                {item.blurb}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          {/* Buttons: only the first one is filled, so the page stays calm */}
          <motion.div {...fade(revealed, 1.2)} className="pointer-events-auto mt-4 flex flex-wrap gap-2 roomy:mt-8 roomy:gap-3 short:mt-3">
            <button
              onClick={onExplore}
              className="fm-btn bg-ivory text-obsidian transition-opacity hover:opacity-85"
            >
              Explore the fleet
            </button>
            <button
              onClick={onReserve}
              className="fm-btn border border-titanium/50 transition-colors hover:border-champagne hover:text-champagne"
            >
              Reserve a vehicle
            </button>
          </motion.div>
        </div>
      </div>

      {/* ---------- BOTTOM: vehicle specs ---------- */}
      {/* (Left out on short screens, where there is no room for it.) */}
      <motion.div {...fade(revealed, 1.4)} className="pt-2 roomy:pb-2 tiny:hidden">
        <AnimatePresence mode="wait">
          {/* key={category} makes this block fade out and back in when the category changes */}
          <motion.div
            key={category}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.5 }}
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-titanium">
              Featured &mdash; {item.name}
            </div>

            <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-2 roomy:mt-3 roomy:gap-x-12 roomy:gap-y-3 short:hidden">
              {item.specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">{spec.label}</dt>
                  <dd className="mt-1 font-mono text-sm text-ivory md:text-base">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </AnimatePresence>
      </motion.div>

    </motion.div>
  );
}
