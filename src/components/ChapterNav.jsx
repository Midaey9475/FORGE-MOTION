// =====================================================================
// ChapterNav.jsx
// The small "Back" and "Next" hints at the bottom centre of the screen.
// App.jsx shows one of these on every chapter and fills in the right words.
// Pass only the buttons you want.
//
// RESPONSIVE: only shown on roomy screens. On phones and short screens it would sit on top of
// the text, and people can swipe, use the chapter lines on the right, or use the menu instead.
// =====================================================================

import { motion } from 'framer-motion';

export default function ChapterNav({ revealed, onBack, onNext, nextLabel = 'Next' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: revealed ? 1 : 0 }}
      transition={{ duration: 0.9, delay: 1.6 }}
      className="pointer-events-none absolute bottom-3 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-3 roomy:flex"
    >
      {/* Back: a line pointing up, with a label under it */}
      {onBack && (
        <button onClick={onBack} aria-label="Previous chapter" className="pointer-events-auto flex flex-col items-center">
          <span className="block h-5 w-px bg-gradient-to-t from-champagne to-transparent" />
          <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-titanium hover:text-ivory">Back</span>
        </button>
      )}

      {/* Next: a label, with a line pointing down under it */}
      {onNext && (
        <button onClick={onNext} aria-label={'Next chapter: ' + nextLabel} className="pointer-events-auto flex flex-col items-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-titanium hover:text-ivory">{nextLabel}</span>
          <span className="mt-1 block h-5 w-px bg-gradient-to-b from-champagne to-transparent" />
        </button>
      )}
    </motion.div>
  );
}
