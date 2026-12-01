// =====================================================================
// useChapterNav.js
// Lets people move between chapters with the mouse wheel, a swipe,
// or the arrow / page keys. One "step" = one chapter.
//
// enabled  - turn it off while a pop-up is open or the intro is playing
// canGoBack - optional. A function that says whether going BACK is allowed right now.
//             (The booking chapter scrolls, so going back is only allowed when it is scrolled to the top.)
// chapter  - the current chapter number
// count    - how many chapters there are
// onChange - called with the new chapter number
// =====================================================================

import { useEffect, useRef } from 'react';

// After a step, ignore further input for this long (milliseconds),
// so one flick of the wheel cannot skip several chapters
const LOCK_TIME = 1700;

export default function useChapterNav({ enabled, chapter, count, onChange, canGoBack }) {
  const lockedUntil = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    // Try to move one chapter forward (+1) or back (-1)
    const step = (direction) => {
      const now = performance.now();
      if (now < lockedUntil.current) return;

      const next = chapter + direction;
      if (next < 0 || next >= count) return;

      // A scrolling chapter keeps the wheel for itself until it is back at the top
      if (direction < 0 && canGoBack && !canGoBack()) return;

      lockedUntil.current = now + LOCK_TIME;
      onChange(next);
    };

    // On small screens a chapter's text can be taller than the screen, so its text box scrolls
    // (it is marked with data-scroll-area or has the class fm-scroll). That box keeps the wheel
    // and the swipe for itself until it reaches its top or bottom.
    const scrollBoxOf = (target) => (target && target.closest ? target.closest('.fm-scroll, [data-scroll-area]') : null);
    const canScroll = (box) => box && box.scrollHeight > box.clientHeight + 2;

    // Mouse wheel / trackpad
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 12) return; // ignore tiny movements
      const box = scrollBoxOf(e.target);
      if (canScroll(box)) {
        const atTop = box.scrollTop <= 1;
        const atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
      }
      step(e.deltaY > 0 ? 1 : -1);
    };

    // Touch screens: remember where the finger started, compare where it ended
    let touchStartY = null;
    let touchBox = null; //          the scrolling text box the finger started in (if any)
    let touchBoxTop = 0; //          and how far it was scrolled at that moment
    const onTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
      touchBox = canScroll(scrollBoxOf(e.target)) ? scrollBoxOf(e.target) : null;
      touchBoxTop = touchBox ? touchBox.scrollTop : 0;
    };
    const onTouchEnd = (e) => {
      if (touchStartY === null) return;
      const distance = touchStartY - e.changedTouches[0].clientY;
      touchStartY = null;
      // If the text box moved, the swipe was a scroll, not a chapter change
      if (touchBox && touchBox.scrollTop !== touchBoxTop) return;
      if (Math.abs(distance) > 60) step(distance > 0 ? 1 : -1);
    };

    // Keyboard (but not while someone is typing in a form field)
    const onKey = (e) => {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') step(1);
      if (e.key === 'ArrowUp' || e.key === 'PageUp') step(-1);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);

    // Clean up when the settings change
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, [enabled, chapter, count, onChange, canGoBack]);
}
