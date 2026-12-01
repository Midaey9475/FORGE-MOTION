// =====================================================================
// booking/ui.jsx
// Small building blocks for the booking form: a labelled field,
// the shared input style, and a number that counts up and down smoothly.
// =====================================================================

import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';

// The look shared by every text box: just a line underneath, which turns gold when you click in.
// ([color-scheme:dark] makes the date and time pickers dark too.)
export const INPUT =
  'w-full border-0 border-b border-titanium/40 bg-transparent py-2 text-base text-ivory outline-none transition-colors placeholder:text-titanium/50 focus:border-champagne [color-scheme:dark]';

// A label above something, with an error message below it
export function Field({ id, label, error, children, className = '' }) {
  return (
    <div id={'fm-field-' + id} className={className}>
      <label htmlFor={id} className="block font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {/* The error slot keeps its height so the form does not jump around */}
      <p className="mt-1 min-h-[1.25rem] text-sm text-[#e0917f]" role={error ? 'alert' : undefined}>
        {error}
      </p>
    </div>
  );
}

// A number that glides from its old value to its new one.
// "format" turns the number into text, for example 950000 -> "₦950,000".
export function AnimatedNumber({ value, format }) {
  const number = useMotionValue(value);
  const text = useTransform(number, (v) => format(Math.round(v)));

  useEffect(() => {
    const controls = animate(number, value, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [value, number]);

  return <motion.span>{text}</motion.span>;
}
