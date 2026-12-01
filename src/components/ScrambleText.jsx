// =====================================================================
// ScrambleText.jsx
// Shows random characters that "decode" into the real text,
// one character at a time from left to right.
//
// Props:
//   text     - the final text to show
//   start    - set to true when the animation should begin
//   delay    - seconds to wait before starting
//   duration - seconds the whole decode takes
// =====================================================================

import { useEffect, useState } from 'react';

// The random characters used while decoding
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/';

export default function ScrambleText({ text, start = true, delay = 0, duration = 1.4, className = '' }) {
  // The text currently shown on screen
  const [output, setOutput] = useState('');

  useEffect(() => {
    // Not started yet: show nothing
    if (!start) return;

    let frameId;

    // This runs on every animation frame
    const begin = () => {
      setOutput(''); // clear any old text from a previous play
      const startTime = performance.now();

      const tick = (now) => {
        // How far through the animation are we? (0 to 1)
        const progress = Math.min((now - startTime) / (duration * 1000), 1);

        // How many characters are already "decoded"?
        const revealed = Math.floor(progress * text.length);

        // Build the string: decoded characters first, random ones after
        let result = '';
        for (let i = 0; i < text.length; i++) {
          const letter = text[i];
          if (letter === ' ' || i < revealed) {
            result += letter;
          } else {
            result += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setOutput(result);

        // Keep going until finished
        if (progress < 1) frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);
    };

    // Wait for the delay, then begin
    const timeoutId = setTimeout(begin, delay * 1000);

    // Clean up if the text changes or the component disappears
    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
    };
  }, [text, start, delay, duration]);

  return (
    // The invisible copy keeps the layout the right size from the start
    <span className={`relative inline-block ${className}`}>
      <span className="invisible">{text}</span>
      <span className="absolute left-0 top-0 whitespace-nowrap" aria-hidden="true">
        {start ? output : ''}
      </span>
      {/* Screen readers read the real text */}
      <span className="sr-only">{text}</span>
    </span>
  );
}
