// =====================================================================
// FleetChapter.jsx
// Chapter 2: "Choose your machine".
// A simple, calm view that sits on top of the 3D scene:
//   - the headline and the three divisions on the left
//   - when the category has a 3D model (Lexus, Hilux), the 3D vehicle is visible on the right
//   - otherwise a photo of a featured vehicle fades in on the right
// The "Explore the fleet" button opens the full vehicle list.
//
// RESPONSIVE: on tall (portrait) screens everything stacks in one column, and the photo of a
// vehicle without a 3D model becomes a dimmed backdrop. On short screens the extras go first
// (the description at 400 high or less, the featured-vehicle box at 400 high or less).
// =====================================================================

import { motion, AnimatePresence } from 'framer-motion';
import ScrambleText from './ScrambleText';
import AnimatedHeading from './AnimatedHeading';
import { DIVISIONS, getVehicle, vehiclesIn, formatNaira } from '../data/vehicles';

// Fades the photo's edges into the dark background so it blends with the page
const PHOTO_MASK = 'radial-gradient(ellipse closest-side at 50% 50%, black 50%, transparent 100%)';

export default function FleetChapter({ category, has3D, onCategoryChange, onExplore, onOpenVehicle, onBack, onNext }) {
  // The selected division and its featured vehicle
  const division = DIVISIONS.find((d) => d.id === category);
  const featured = getVehicle(division.featured);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      transition={{ duration: 0.8, delay: 0.8 }} // wait a moment while the camera swings round
      className="fm-frame fm-frame-tabs pointer-events-none absolute inset-0 z-10 flex flex-col text-ivory"
    >
      {/* Soft dark fade on the left so the text stays readable */}
      <div className="absolute inset-y-0 left-0 -z-10 w-full bg-gradient-to-r from-obsidian/85 via-obsidian/30 to-transparent land:w-3/5 md:w-3/5" />

      {/* ---------- LEFT: headline, divisions, button ---------- */}
      <div className="fm-scroll">
        <div className="my-auto max-w-xl land:max-w-[58%]">
          <div className="fm-eyebrow">
            <ScrambleText text="02 — THE FLEET" start={true} delay={1.0} duration={1} />
          </div>

          <h2 className="fm-h1 mt-3 font-display [--fm-h1-design:clamp(2rem,4.6vw,4.2rem)] roomy:mt-5">
            <AnimatedHeading lines={["CHOOSE YOUR", "MACHINE."]} effect="zoom" delay={1.1} />
          </h2>

          {/* Short line about the selected division (fades when it changes) */}
          <AnimatePresence mode="wait">
            <motion.p
              key={category}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5 }}
              className="mt-3 max-w-md text-base leading-relaxed text-titanium roomy:mt-5 roomy:text-lg short:mt-2 short:text-sm tiny:hidden"
            >
              {division.fleetBlurb}
            </motion.p>
          </AnimatePresence>

          {/* The three divisions */}
          <ul className="pointer-events-auto mt-4 space-y-0 roomy:mt-8 roomy:space-y-1 short:mt-2">
            {DIVISIONS.map((d, i) => {
              const active = d.id === category;
              return (
                <li key={d.id}>
                  <button
                    onClick={() => onCategoryChange(d.id)}
                    className="group flex w-full items-center gap-3 py-1.5 text-left roomy:gap-5 roomy:py-3 short:py-1"
                  >
                    <span className="font-mono text-[11px] tracking-[0.2em] text-titanium">0{i + 1}</span>
                    {/* A short line that grows when the division is selected */}
                    <span
                      className={
                        'h-px transition-all duration-500 ' +
                        'shrink-0 ' + (active ? 'w-6 bg-champagne roomy:w-10' : 'w-3 bg-titanium/50 group-hover:w-5 roomy:w-4 roomy:group-hover:w-6')
                      }
                    />
                    <span
                      className={
                        'font-mono text-xs uppercase tracking-[0.12em] transition-colors roomy:text-sm roomy:tracking-[0.2em] ' +
                        (active ? 'text-ivory' : 'text-titanium group-hover:text-ivory')
                      }
                    >
                      {d.label}
                    </span>
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-titanium/70 min-[400px]:inline">
                      {vehiclesIn(d.id).length} vehicles
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="pointer-events-auto mt-4 roomy:mt-8 short:mt-3">
            <button
              onClick={onExplore}
              className="fm-btn bg-ivory text-obsidian transition-opacity hover:opacity-85"
            >
              Explore the fleet
            </button>
          </div>
        </div>
      </div>

      {/* ---------- RIGHT: photo of the featured vehicle (only when there is no 3D model ready) ---------- */}
      <AnimatePresence mode="wait">
        {!has3D && (
          <motion.button
            key={featured.id}
            onClick={() => onOpenVehicle(featured)}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40, transition: { duration: 0.3 } }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            // Landscape and big screens: the photo fills the right side. Tall small screens: a dimmed
            // backdrop behind the text (the featured box above still opens the vehicle).
            className="pointer-events-none absolute inset-0 -z-10 opacity-30 land:pointer-events-auto land:inset-auto land:bottom-[var(--fm-bottom)] land:right-[var(--fm-tr)] land:top-[var(--fm-top)] land:z-0 land:w-[58%] land:opacity-100 roomy:pointer-events-auto roomy:inset-auto roomy:z-0 roomy:w-[58%] roomy:opacity-100 roomy:bottom-28 roomy:right-0 roomy:top-40"
            aria-label={'View ' + featured.name}
          >
            <img
              src={featured.images[0]}
              alt={featured.name}
              className="h-full w-full object-cover"
              style={{ maskImage: PHOTO_MASK, WebkitMaskImage: PHOTO_MASK }}
              draggable="false"
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ---------- BOTTOM: what you are looking at ----------
          Tall screens (phones): at the bottom left, the same place as the specs in the first chapter.
          Landscape and big screens: at the bottom right. Left out when there is no room for it. */}
      <div className="pointer-events-auto absolute bottom-[var(--fm-bottom)] left-[max(var(--fm-px),env(safe-area-inset-left,0px))] text-left compact:land:left-auto compact:land:right-[calc(max(var(--fm-px),env(safe-area-inset-right,0px))+var(--fm-tr))] compact:land:bottom-[calc(var(--fm-bottom)+0.5rem)] compact:land:text-right tiny:hidden portrait:short:hidden roomy:bottom-20 roomy:left-auto roomy:right-12 roomy:text-right">
        <FeaturedInfo featured={featured} has3D={has3D} onOpenVehicle={onOpenVehicle} />
      </div>
    </motion.div>
  );
}

// The "what you are looking at" box: vehicle name, price and a link that opens its pop-up
function FeaturedInfo({ featured, has3D, onOpenVehicle }) {
  return (
    <button onClick={() => onOpenVehicle(featured)} className="group block [text-align:inherit]">
      <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-titanium">
        {has3D ? 'Signature vehicle · 3D' : 'Featured'}
      </div>
      <div className="mt-1 font-mono text-xs uppercase tracking-[0.15em] text-ivory transition-colors group-hover:text-champagne roomy:text-sm">
        {featured.name} &nbsp;→
      </div>
      <div className="mt-1 font-mono text-[11px] tracking-[0.15em] text-titanium">
        From {formatNaira(featured.pricePerDay)} / day
      </div>
    </button>
  );
}
