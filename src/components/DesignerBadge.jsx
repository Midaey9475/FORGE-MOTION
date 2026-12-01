// =====================================================================
// DesignerBadge.jsx
// The small glass box fixed to the bottom right of every page:
//   "Designed by Ak_Forge [logo]"
// Clicking it opens the designer's portfolio in a new tab.
//
// RESPONSIVE: it gets smaller on phones. On very small or very short screens only the logo
// stays (the words are still there for screen readers), so the badge never covers the content.
// =====================================================================

import { motion } from 'framer-motion';
import { DESIGNER } from '../data/site';

export default function DesignerBadge({ revealed }) {
  return (
    <motion.a
      href={DESIGNER.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Designed by ${DESIGNER.name}. Opens the portfolio in a new tab.`}
      initial={{ opacity: 0, y: 20 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.9, delay: 2, ease: [0.22, 1, 0.36, 1] }}
      // The glass look: a see-through white tint, a thin light border and a soft blur
      className="group fixed bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] right-[max(0.5rem,env(safe-area-inset-right,0px))] z-30 flex items-center gap-2 border border-ivory/15 bg-ivory/[0.06] px-2.5 py-1.5 backdrop-blur-md transition-colors hover:border-champagne/60 hover:bg-ivory/[0.1] roomy:bottom-5 roomy:right-6 roomy:gap-3 roomy:px-4 roomy:py-2.5"
    >
      <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-titanium transition-colors group-hover:text-ivory max-[339px]:sr-only tiny:sr-only roomy:not-sr-only roomy:text-[10px] roomy:tracking-[0.2em]">
        Designed by <span className="text-ivory">{DESIGNER.name}</span>
      </span>
      <img
        src={DESIGNER.icon}
        alt=""
        className="h-2.5 w-auto transition-transform duration-500 group-hover:scale-110 roomy:h-3"
        draggable="false"
      />
    </motion.a>
  );
}
