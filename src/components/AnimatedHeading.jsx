// =====================================================================
// AnimatedHeading.jsx
// A big headline that plays one of several entrance effects.
// Every chapter can use a different effect, so the page never feels repeated.
//
// Props:
//   lines   - the headline, one string per line, for example ['CHOOSE YOUR', 'MACHINE.']
//   effect  - which animation to play:
//               'zoom'     a zoom punch: huge and blurred, slams down to size with a small bounce
//               'wave'     the letters rise one after another in a wave and settle
//               'outline'  the letters are drawn as an outline, then fill in solid
//               'tracking' the letters start far apart and pull together
//   delay   - seconds to wait before the first line starts
//   stagger - seconds between one line and the next
// =====================================================================

import { motion, useReducedMotion } from 'framer-motion';

// A smooth "fast then slow" curve
const EASE = [0.22, 1, 0.36, 1];

// ---------- ZOOM PUNCH ----------
function ZoomLine({ text, delay }) {
  return (
    <motion.span
      className="block"
      style={{ transformOrigin: 'left center' }}
      initial={{ opacity: 0, scale: 2.4, filter: 'blur(14px)' }}
      animate={{
        opacity: [0, 1, 1],
        scale: [2.4, 0.94, 1], // slams past its size, then settles back
        filter: ['blur(14px)', 'blur(0px)', 'blur(0px)'],
      }}
      transition={{ duration: 0.85, delay, times: [0, 0.6, 1], ease: 'easeOut' }}
    >
      {text}
    </motion.span>
  );
}

// ---------- WAVE ----------
function WaveLine({ text, delay }) {
  return (
    <span className="block whitespace-pre">
      {/* Screen readers read the real text; the animated letters are hidden from them */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split('').map((letter, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 70 }}
            animate={{
              opacity: [0, 1, 1, 1],
              y: [70, -26, 8, 0], // up past the line, a small dip, then settle: a ripple
            }}
            transition={{ duration: 0.9, delay: delay + i * 0.05, times: [0, 0.5, 0.8, 1], ease: 'easeOut' }}
          >
            {letter === ' ' ? '\u00A0' : letter}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

// ---------- OUTLINE TO FILL ----------
function OutlineLine({ text, delay }) {
  return (
    <motion.span
      className="block"
      // The outline colour stays the same; only its thickness and the fill change
      style={{ WebkitTextStrokeColor: '#f1f0ec' }}
      initial={{
        color: 'rgba(241,240,236,0)',
        WebkitTextStrokeWidth: '1.6px',
        // The line is hidden from the right, then "drawn" from left to right.
        // (The negative numbers keep the speed lines at the edges from being cut off.)
        clipPath: 'inset(-20% 100% -20% -10%)',
      }}
      animate={{
        color: 'rgba(241,240,236,1)',
        WebkitTextStrokeWidth: '0px',
        clipPath: 'inset(-20% -10% -20% -10%)',
      }}
      transition={{
        clipPath: { duration: 1, delay, ease: EASE }, //                  draw the outline
        color: { duration: 0.8, delay: delay + 0.9 }, //                  then fill it in
        WebkitTextStrokeWidth: { duration: 0.8, delay: delay + 0.9 }, //  and thin the outline away
      }}
    >
      {text}
    </motion.span>
  );
}

// ---------- TRACKING ----------
function TrackingLine({ text, delay }) {
  return (
    <motion.span
      className="block"
      initial={{ opacity: 0, letterSpacing: '0.45em' }}
      animate={{ opacity: 1, letterSpacing: '0em' }}
      transition={{ duration: 1.2, delay, ease: EASE }}
    >
      {text}
    </motion.span>
  );
}

const EFFECTS = { zoom: ZoomLine, wave: WaveLine, outline: OutlineLine, tracking: TrackingLine };

export default function AnimatedHeading({ lines, effect = 'zoom', delay = 1.1, stagger = 0.3 }) {
  // People who prefer less motion just get a simple fade
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return lines.map((text, i) => (
      <motion.span
        key={text}
        className="block"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: delay + i * stagger }}
      >
        {text}
      </motion.span>
    ));
  }

  const Line = EFFECTS[effect] || ZoomLine;
  return lines.map((text, i) => <Line key={text} text={text} delay={delay + i * stagger} />);
}
