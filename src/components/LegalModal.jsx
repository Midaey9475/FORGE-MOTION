// =====================================================================
// LegalModal.jsx
// The pop-up for "Terms", "Privacy" and "Rental agreement".
// This website is a UI-only showcase, so there is nothing legal to show:
// the pop-up says so, and points visitors to the designer.
// Close it with the X, the dark background, or the Esc key.
// =====================================================================

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { DESIGNER } from '../data/site';

export default function LegalModal({ title, onClose }) {
  const closeButton = useRef(null);

  // Put keyboard focus on the close button when the pop-up opens
  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-40 flex items-center justify-center p-2 sm:p-4"
    >
      {/* Dark background: clicking it closes the pop-up */}
      <button
        onClick={onClose}
        aria-label="Close"
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-obsidian/70 backdrop-blur-[3px]"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-h-[calc(100dvh-1rem)] w-full max-w-lg overflow-y-auto overscroll-contain border border-ivory/15 bg-graphite/85 p-4 text-ivory backdrop-blur-md roomy:p-10 sm:p-8"
      >
        <button
          ref={closeButton}
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border border-titanium/40 text-xl leading-none transition-colors hover:border-champagne hover:text-champagne"
        >
          ×
        </button>

        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-champagne">{title}</div>
        <h3 className="mt-3 pr-10 text-xl font-semibold leading-tight roomy:text-3xl sm:text-2xl">This is a UI-only website.</h3>

        <p className="mt-3 text-sm leading-relaxed text-titanium roomy:mt-5 roomy:text-base">
          This page is a design and front-end showcase, so there are no real {title.toLowerCase()} to read. No bookings,
          payments or personal details are collected, stored or processed here.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-titanium roomy:mt-4 roomy:text-base">
          Want something like this for your own brand?{' '}
          <a
            href={DESIGNER.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ivory underline decoration-champagne/60 underline-offset-4 hover:text-champagne"
          >
            Contact {DESIGNER.name}
          </a>{' '}
          to forge your idea.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 roomy:mt-8 roomy:gap-3">
          <a
            href={DESIGNER.url}
            target="_blank"
            rel="noopener noreferrer"
            className="fm-btn flex items-center gap-3 bg-ivory text-obsidian transition-opacity hover:opacity-85"
          >
            Contact {DESIGNER.name} <span aria-hidden="true">&#8599;</span>
          </a>
          <button
            onClick={onClose}
            className="fm-btn border border-titanium/50 transition-colors hover:border-champagne hover:text-champagne"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
