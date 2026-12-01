// =====================================================================
// VehicleModal.jsx
// The pop-up for one vehicle: photo gallery, details, specs and the daily rate.
// Close it with the X, the dark background, or the Esc key.
// =====================================================================

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DIVISIONS, formatNaira } from '../data/vehicles';

export default function VehicleModal({ vehicle, onClose, onReserve }) {
  // Which photo is showing
  const [photo, setPhoto] = useState(0);
  const closeButton = useRef(null);

  const division = DIVISIONS.find((d) => d.id === vehicle.category);
  const count = vehicle.images.length;

  // Put keyboard focus on the close button when the pop-up opens
  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  // Next / previous photo (wraps around)
  const next = () => setPhoto((photo + 1) % count);
  const prev = () => setPhoto((photo - 1 + count) % count);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-40 flex items-center justify-center p-2 roomy:p-8 sm:p-4"
    >
      {/* Dark background: clicking it closes the pop-up */}
      <button
        onClick={onClose}
        aria-label="Close"
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-obsidian/80 backdrop-blur-sm"
      />

      {/* The pop-up itself */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={vehicle.name}
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid max-h-[calc(100dvh-1rem)] w-full max-w-6xl overflow-y-auto overscroll-contain border border-titanium/25 bg-graphite text-ivory land:grid-cols-[1fr_1fr] roomy:max-h-[92dvh] md:grid-cols-[1.3fr_1fr]"
      >
        {/* ---------- LEFT: photos ---------- */}
        <div className="relative min-h-[11rem] bg-obsidian roomy:min-h-[520px] short:min-h-[14rem]">
          <img
            key={vehicle.images[photo]}
            src={vehicle.images[photo]}
            alt={vehicle.name}
            className="absolute inset-0 h-full w-full object-cover"
            draggable="false"
          />

          {/* Photo arrows and dots (only if there is more than one photo) */}
          {count > 1 && (
            <>
              <button
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-obsidian/60 text-lg hover:bg-obsidian"
              >
                ‹
              </button>
              <button
                onClick={next}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-obsidian/60 text-lg hover:bg-obsidian"
              >
                ›
              </button>
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                {vehicle.images.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => setPhoto(i)}
                    aria-label={'Photo ' + (i + 1)}
                    className={'h-1.5 transition-all ' + (i === photo ? 'w-8 bg-champagne' : 'w-4 bg-ivory/50')}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* ---------- RIGHT: details ---------- */}
        <div className="flex min-w-0 flex-col p-4 roomy:p-10 sm:p-6">
          {/* Close button */}
          <button
            ref={closeButton}
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border border-titanium/40 bg-obsidian/60 text-xl leading-none transition-colors hover:border-champagne hover:text-champagne"
          >
            ×
          </button>

          <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-champagne">{division.label}</div>
          <h3 className="mt-3 pr-10 text-2xl font-semibold leading-tight roomy:text-4xl sm:text-3xl">{vehicle.name}</h3>
          <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-titanium">{vehicle.type}</div>

          <p className="mt-3 text-sm leading-relaxed text-titanium roomy:mt-5 roomy:text-base">{vehicle.description}</p>

          {/* Specs */}
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-titanium/20 pt-4 roomy:mt-6 roomy:gap-x-6 roomy:gap-y-4 roomy:pt-6">
            {vehicle.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">{spec.label}</dt>
                <dd className="mt-1 font-mono text-sm">{spec.value}</dd>
              </div>
            ))}
          </dl>

          {/* Price */}
          <div className="mt-4 border-t border-titanium/20 pt-4 roomy:mt-8 roomy:pt-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">Daily rate</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-3xl md:text-4xl">{formatNaira(vehicle.pricePerDay)}</span>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-titanium">/ day</span>
            </div>
            <p className="mt-2 text-xs text-titanium/80">Indicative rate. The final quote is confirmed at booking.</p>
          </div>

          {/* Buttons */}
          <div className="mt-4 flex flex-wrap gap-2 roomy:mt-8 roomy:gap-3">
            <button
              onClick={() => onReserve(vehicle)}
              className="fm-btn bg-ivory text-obsidian transition-opacity hover:opacity-85"
            >
              Reserve this vehicle
            </button>
            <button
              onClick={onClose}
              className="fm-btn border border-titanium/50 transition-colors hover:border-champagne hover:text-champagne"
            >
              Back to fleet
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
