// =====================================================================
// ChapterTracker.jsx
// The small list of chapter numbers on the right-hand side of the screen.
// The open chapter has a longer gold line. Click a number to jump to it.
// Hover a number to see the chapter's name.
//
// RESPONSIVE: on small screens the numbers are left out and only the short lines stay
// (the open chapter still has the longer gold line). That needs about 2rem instead of 6rem,
// so it never covers the text. It also stays between the top bar and the bottom of the screen.
// =====================================================================

import { motion } from 'framer-motion';

// 3 -> "03"
const pad = (n) => String(n).padStart(2, '0');

export default function ChapterTracker({ chapter, labels, revealed, onChange }) {
  return (
    <motion.nav
      aria-label="Chapters"
      initial={{ opacity: 0, x: 20 }}
      animate={revealed ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: 0.9, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
      // Big screens: centred on the right edge. Small screens: centred in the free space under the top bar.
      className="absolute right-[max(0.25rem,env(safe-area-inset-right,0px))] top-[var(--fm-top)] bottom-[var(--fm-bottom)] z-20 flex items-center roomy:inset-y-auto roomy:right-8 roomy:top-1/2 roomy:block roomy:-translate-y-1/2"
    >
      <ul className="flex flex-col gap-0 roomy:gap-5">
        {labels.map((label, i) => {
          const active = i === chapter;
          return (
            <li key={label}>
              <button
                onClick={() => onChange(i)}
                aria-label={`Go to chapter ${i + 1}: ${label}`}
                aria-current={active ? 'step' : undefined}
                className="group relative flex items-center justify-end gap-3 py-[0.45rem] pl-2 roomy:justify-start roomy:py-0 roomy:pl-0"
              >
                {/* The chapter's name, shown on hover, to the left of the number */}
                <span className="pointer-events-none absolute right-full mr-4 hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100 roomy:block">
                  {label}
                </span>

                {/* The number (not shown on small screens) */}
                <span
                  className={
                    'hidden font-mono text-xs tracking-[0.15em] transition-colors duration-300 roomy:block ' +
                    (active ? 'text-champagne' : 'text-titanium group-hover:text-ivory')
                  }
                >
                  {pad(i + 1)}
                </span>

                {/* The line grows longer (and turns gold) for the open chapter */}
                <span
                  className={
                    'block h-px transition-[width,background-color] duration-500 ease-out ' +
                    (active ? 'w-4 bg-champagne roomy:w-11' : 'w-2 bg-titanium/60 roomy:w-5')
                  }
                />
              </button>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
