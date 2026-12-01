// =====================================================================
// FleetBrowser.jsx
// The full list of vehicles, opened by "Explore the fleet".
// Tabs switch between the three divisions. Clicking a card opens its pop-up.
// =====================================================================

import { motion } from 'framer-motion';
import { DIVISIONS, vehiclesIn, formatNaira } from '../data/vehicles';

export default function FleetBrowser({ category, onCategoryChange, onClose, onSelect }) {
  // The vehicles in the selected division
  const vehicles = vehiclesIn(category);
  const division = DIVISIONS.find((d) => d.id === category);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="absolute inset-0 z-30 flex flex-col bg-obsidian/95 text-ivory backdrop-blur-md"
    >
      {/* ---------- HEADER ---------- */}
      <div className="flex items-start justify-between gap-3 px-4 pt-3 roomy:px-12 roomy:pt-8 sm:px-6">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-champagne">The Fleet</div>
          <h2 className="mt-1 font-display text-lg roomy:mt-2 roomy:text-4xl sm:text-2xl">CHOOSE YOUR MACHINE</h2>
        </div>

        <button
          onClick={onClose}
          aria-label="Close the fleet"
          className="flex h-9 w-9 shrink-0 items-center justify-center border roomy:h-11 roomy:w-11 border-titanium/40 text-xl leading-none transition-colors hover:border-champagne hover:text-champagne"
        >
          ×
        </button>
      </div>

      {/* ---------- DIVISION TABS ---------- */}
      <div className="mt-3 flex gap-2 overflow-x-auto px-4 roomy:mt-6 roomy:px-12 sm:px-6">
        {DIVISIONS.map((d) => {
          const active = d.id === category;
          return (
            <button
              key={d.id}
              onClick={() => onCategoryChange(d.id)}
              className={
                'shrink-0 border-b px-3 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors roomy:px-4 roomy:py-3 roomy:tracking-[0.2em] ' +
                (active
                  ? 'border-champagne text-ivory'
                  : 'border-titanium/25 text-titanium hover:text-ivory')
              }
            >
              {d.label} <span className="ml-1 text-titanium/70">({vehiclesIn(d.id).length})</span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 max-w-2xl px-4 text-sm text-titanium roomy:mt-5 roomy:px-12 roomy:text-base sm:px-6 short:hidden">{division.fleetBlurb}</p>

      {/* ---------- VEHICLE CARDS (this area scrolls) ---------- */}
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-14 roomy:mt-6 roomy:px-12 roomy:pb-10 sm:px-6">
        {/* key={category} replays the entrance animation when the tab changes */}
        <div key={category} className="grid gap-x-6 gap-y-6 sm:grid-cols-2 roomy:gap-y-10 lg:grid-cols-3">
          {vehicles.map((v, i) => (
            <motion.button
              key={v.id}
              onClick={() => onSelect(v)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              className="group text-left"
            >
              {/* Photo */}
              <div className="relative aspect-[16/10] overflow-hidden bg-graphite">
                <img
                  src={v.images[0]}
                  alt={v.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  draggable="false"
                />
                {/* Badge for the vehicle that has the full 3D model */}
                {v.has3D && (
                  <span className="absolute left-3 top-3 border border-champagne/60 bg-obsidian/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                    Signature · 3D
                  </span>
                )}
              </div>

              {/* Name, type and price */}
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-semibold tracking-wide transition-colors group-hover:text-champagne">
                    {v.name}
                  </div>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-titanium">{v.type}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-mono text-sm">{formatNaira(v.pricePerDay)}</div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-titanium">/ day</div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
