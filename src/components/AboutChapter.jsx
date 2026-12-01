// =====================================================================
// AboutChapter.jsx
// Chapter 4: "Beyond mobility. A higher standard."
// A calm chapter: the Lexus waits on the road, seen from behind,
// while the brand story and the four promises appear.
//
// RESPONSIVE: this is the busiest chapter, so on small screens the extras go first:
//   the second story paragraph (820 high or less), the story and the tagline (480 high or less),
//   the promise descriptions (400 high or less). If it still does not fit, the text area scrolls.
// =====================================================================

import { motion } from 'framer-motion';
import ScrambleText from './ScrambleText';
import AnimatedHeading from './AnimatedHeading';
import { ABOUT, PROMISES } from '../data/about';

export default function AboutChapter({ onReserve, onViewFleet }) {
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
            <ScrambleText text={ABOUT.eyebrow} start={true} delay={1.0} duration={1} />
          </div>

          <h2 className="fm-h1 mt-3 font-display [--fm-h1-cap:8.5dvh] [--fm-h1-design:clamp(2.25rem,4.2vw,4rem)] roomy:mt-4">
            <AnimatedHeading lines={[ABOUT.headlineTop, ABOUT.headlineBottom]} effect="outline" delay={1.1} />
          </h2>

          {/* The second half of the headline, in a calmer style */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 1.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 flex items-center gap-3 roomy:mt-3 roomy:gap-4"
          >
            <span className="h-px w-8 shrink-0 bg-champagne roomy:w-12" />
            <span className="text-lg font-light tracking-wide text-ivory roomy:text-2xl">{ABOUT.subtitle}</span>
          </motion.div>

          {/* ---------- Story ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 2.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-xl space-y-3 text-sm leading-relaxed text-titanium roomy:mt-4 roomy:text-[0.95rem] short:hidden"
          >
            {ABOUT.paragraphs.map((text, i) => (
              // On short screens (under 820px high) only the first paragraph is shown, so everything fits
              <p key={text} className={i > 0 ? '[@media(max-height:820px)]:hidden' : ''}>
                {text}
              </p>
            ))}
          </motion.div>

          {/* ---------- The four promises ---------- */}
          <div className="mt-4 grid max-w-xl grid-cols-1 gap-x-8 gap-y-3 roomy:mt-5 roomy:gap-y-3 sm:grid-cols-2 short:mt-3 short:gap-y-2">
            {PROMISES.map((promise, i) => (
              <div key={promise.title}>
                {/* A thin gold line that draws itself in */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.9, delay: 2.4 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="h-px w-full bg-champagne/60"
                />
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 2.5 + i * 0.15 }}
                >
                  <div className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-ivory roomy:mt-2 roomy:tracking-[0.25em]">
                    {promise.title}
                  </div>
                  <p className="mt-1 text-sm leading-snug text-titanium roomy:mt-1 roomy:text-[0.95rem] [@media(max-height:700px)]:max-[639px]:hidden tiny:hidden">{promise.text}</p>
                </motion.div>
              </div>
            ))}
          </div>

          {/* ---------- Buttons ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 3.1 }}
            className="pointer-events-auto mt-4 flex flex-wrap gap-2 roomy:mt-5 roomy:gap-3 short:mt-3"
          >
            <button
              onClick={onReserve}
              className="fm-btn bg-ivory text-obsidian transition-opacity hover:opacity-85"
            >
              Start your booking
            </button>
            <button
              onClick={onViewFleet}
              className="fm-btn border border-titanium/50 transition-colors hover:border-champagne hover:text-champagne"
            >
              View the fleet
            </button>
          </motion.div>
        </div>
      </div>

      {/* ---------- Bottom right: the tagline ---------- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 3.3 }}
        className="absolute bottom-20 right-12 hidden text-right roomy:block"
      >
        <div className="font-mono text-sm uppercase tracking-[0.3em] text-champagne">{ABOUT.signature}</div>
        <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-titanium">
          Forge Motion &middot; Premium Mobility &amp; Rentals
        </div>
      </motion.div>
    </motion.div>
  );
}
