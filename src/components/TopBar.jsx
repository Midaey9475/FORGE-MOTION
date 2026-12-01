// =====================================================================
// TopBar.jsx
// The logo, the navigation links and the Car / Truck / Coastal Bus selector.
// It stays on screen in every chapter (it used to live inside Hero).
//
// RESPONSIVE:
//   - Big screens (1024 wide and 521 high or more): the links sit in the bar, as before.
//   - Everything smaller: the links fold into a small car-key button that opens a panel
//     (the locked padlock on the key glows when the menu is shut, the unlocked one when it is open).
//   - Under 520 wide the logo becomes just the emblem, to leave room next to the key.
//   - The Car / Truck / Bus tabs sit
//       * under the bar on tall (portrait) screens,
//       * inside the bar, between the logo and the menu, on wide-and-short (landscape) screens,
//       * and are left out on screens too small to hold them (the Fleet chapter has the same choice).
//   - The logo grows and shrinks with the screen (see --fm-logo-h in index.css).
// =====================================================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES } from '../data/fleet';

// A small helper that fades an element in (and slides it a little) once "revealed" is true
function fade(revealed, delay = 0, y = 16) {
  return {
    initial: { opacity: 0, y },
    animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
  };
}

// The Car / Truck / Coastal Bus buttons (the same buttons are used in two places, see below)
function CategoryTabs({ category, onCategoryChange, layoutId }) {
  return (
    <div className="flex gap-0.5 border border-titanium/30 bg-graphite/50 p-0.5 backdrop-blur roomy:gap-1 roomy:p-1">
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          onClick={() => onCategoryChange(c.id)}
          className={
            'relative px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors min-[400px]:tracking-[0.18em] roomy:px-4 roomy:py-2 roomy:text-[11px] ' +
            (category === c.id ? 'text-ivory' : 'text-titanium hover:text-ivory')
          }
        >
          {/* The highlight that slides between tabs (layoutId makes it glide) */}
          {category === c.id && (
            <motion.span layoutId={layoutId} className="absolute inset-0 border-b border-champagne bg-ivory/10" />
          )}
          <span className="relative">{c.label}</span>
        </button>
      ))}
    </div>
  );
}

// The menu button: a small car key fob. It has two tiny padlocks on it.
//   menu closed -> the LOCKED padlock glows gold
//   menu open   -> the UNLOCKED padlock glows gold
function KeyFobIcon({ open }) {
  const glow = { filter: 'drop-shadow(0 0 2.5px rgba(197,167,121,0.95))' };
  const lit = '#c5a779'; //  champagne
  const dim = 'rgba(137,147,156,0.45)'; // titanium, faded
  return (
    <svg viewBox="0 0 24 44" className="block h-[1.7rem] w-auto" fill="none" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
      {/* the key ring */}
      <circle cx="12" cy="4.2" r="2.6" stroke="currentColor" opacity="0.8" />
      {/* the fob body */}
      <rect x="3.5" y="9" width="17" height="33" rx="8.5" stroke="currentColor" opacity="0.9" />
      {/* locked padlock (top) */}
      <g stroke={open ? dim : lit} style={open ? { transition: 'all .4s' } : { ...glow, transition: 'all .4s' }}>
        <rect x="8.5" y="19" width="7" height="5.2" rx="1" />
        <path d="M10 19v-1.8a2 2 0 0 1 4 0V19" />
      </g>
      {/* unlocked padlock (bottom): the hoop is lifted and open on one side */}
      <g stroke={open ? lit : dim} style={open ? { ...glow, transition: 'all .4s' } : { transition: 'all .4s' }}>
        <rect x="8.5" y="31" width="7" height="5.2" rx="1" />
        <path d="M10 31v-2.6a2 2 0 0 1 4 0" />
      </g>
    </svg>
  );
}

export default function TopBar({ revealed, chapter, category, onCategoryChange, onNavigate, onContact, onReserve }) {
  // Is the small-screen menu panel open?
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the menu with the Esc key, and whenever the chapter changes
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Run an action and close the menu (used by every link in the panel)
  const choose = (action) => () => {
    setMenuOpen(false);
    action();
  };

  // The links, in one list so the bar and the panel always agree
  const LINKS = [
    { label: 'Fleet', chapter: 1, action: () => onNavigate(1) },
    { label: 'Why Us', chapter: 2, action: () => onNavigate(2) },
    { label: 'About', chapter: 3, action: () => onNavigate(3) },
    { label: 'Contact', action: onContact },
  ];

  // The tabs only exist in the first two chapters
  const tabsVisible = revealed && chapter <= 1 && !menuOpen;

  return (
    // The bar itself lets clicks through, only the logo, links and tabs catch them
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 text-ivory">
      {/* ---------- TOP BAR ---------- */}
      <motion.header
        {...fade(revealed, 0, -16)}
        className="pointer-events-auto relative z-10 flex items-center justify-between gap-2 roomy:items-start roomy:gap-6"
        style={{
          paddingTop: 'var(--fm-bar-pt)',
          paddingLeft: 'max(var(--fm-px), env(safe-area-inset-left, 0px))',
          paddingRight: 'max(var(--fm-px), env(safe-area-inset-right, 0px))',
          minHeight: 'calc(var(--fm-bar-pt) + max(var(--fm-bar-h), 2.1rem))',
        }}
      >
        {/* Logo: click to go back to the start */}
        <button onClick={() => onNavigate(0)} aria-label="Back to the start" className="min-w-0 shrink">
          {/* Narrow screens (under 520 wide): just the gold emblem, so there is room next to the menu key.
              Wider screens: the full logo with the words. */}
          <img
            src="/brand/emblem.png"
            alt="Forge Motion"
            className="block w-auto max-w-full min-[520px]:hidden"
            style={{ height: 'calc(var(--fm-logo-h) * 0.85)' }}
            draggable="false"
          />
          <img
            src="/brand/logo-horizontal.png"
            alt="Forge Motion: Premium Mobility & Rentals"
            className="hidden w-auto max-w-full min-[520px]:block"
            style={{ height: 'var(--fm-logo-h)' }}
            draggable="false"
          />
        </button>

        {/* Landscape (wide and short) screens: the tabs sit in the bar, between logo and menu */}
        <motion.div
          {...fade(tabsVisible, 0.25, -12)}
          style={{ pointerEvents: tabsVisible ? 'auto' : 'none' }}
          className="hidden min-w-0 shrink-0 min-[480px]:land:compact:block"
        >
          <CategoryTabs category={category} onCategoryChange={onCategoryChange} layoutId="category-pill-bar" />
        </motion.div>

        {/* Big screens: the links in the bar */}
        <nav className="hidden items-center gap-[clamp(1.25rem,2.2vw,2rem)] wide-nav:flex">
          {LINKS.map((link) => (
            <button
              key={link.label}
              onClick={link.action}
              className={
                'font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:text-ivory ' +
                (link.chapter === chapter ? 'text-ivory' : 'text-titanium')
              }
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={onReserve}
            className={
              'border px-5 py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:border-ivory hover:bg-ivory hover:text-obsidian ' +
              (chapter === 4 ? 'border-champagne text-champagne' : 'border-ivory/40')
            }
          >
            Reserve
          </button>
        </nav>

        {/* Smaller screens: a small car-key button that opens the menu panel */}
        <button
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="fm-menu-panel"
          aria-label={menuOpen ? 'Close the menu (unlocked)' : 'Open the menu (locked)'}
          className={
            'flex shrink-0 items-center justify-center border transition-colors wide-nav:hidden ' +
            (menuOpen ? 'border-champagne/70 text-ivory' : 'border-ivory/30 text-titanium hover:border-ivory/60')
          }
          style={{ height: 'max(var(--fm-logo-h), 2.1rem)', maxHeight: '2.75rem', aspectRatio: '1 / 1' }}
        >
          <KeyFobIcon open={menuOpen} />
        </button>

        {/* The panel */}
        <AnimatePresence>
          {menuOpen && (
            <>
              {/* A see-through layer behind the panel: clicking it closes the menu */}
              <motion.button
                key="menu-backdrop"
                aria-label="Close the menu"
                tabIndex={-1}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 -z-10 cursor-default bg-obsidian/60 backdrop-blur-[2px]"
              />
              <motion.div
                key="menu-panel"
                id="fm-menu-panel"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-[max(var(--fm-px),env(safe-area-inset-right,0px))] top-full mt-1 w-[min(17rem,calc(100vw-2*var(--fm-px)))] overflow-y-auto overscroll-contain border border-ivory/15 bg-obsidian/95 shadow-2xl backdrop-blur-md"
                style={{ maxHeight: 'calc(100dvh - var(--fm-bar-pt) - max(var(--fm-bar-h), 2.1rem) - 0.75rem)' }}
              >
                <ul>
                  {LINKS.map((link) => (
                    <li key={link.label} className="border-b border-ivory/10">
                      <button
                        onClick={choose(link.action)}
                        className={
                          'flex w-full items-center justify-between px-4 py-3 text-left font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:text-ivory short:py-2 ' +
                          (link.chapter === chapter ? 'text-ivory' : 'text-titanium')
                        }
                      >
                        {link.label}
                        {link.chapter === chapter && <span className="h-px w-4 bg-champagne" />}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      onClick={choose(onReserve)}
                      className={
                        'flex w-full items-center justify-between px-4 py-3 text-left font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:text-ivory short:py-2 ' +
                        (chapter === 4 ? 'text-champagne' : 'text-ivory')
                      }
                    >
                      Reserve
                      <span aria-hidden="true">&rarr;</span>
                    </button>
                  </li>
                </ul>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ---------- CATEGORY SELECTOR ---------- */}
      {/* Big screens: top right, under the links. Tall small screens: a row under the bar. */}
      {/* (It fades away after the Fleet chapter, where it has no use.) */}
      <motion.div
        {...fade(tabsVisible, 0.25, -12)}
        style={{
          pointerEvents: tabsVisible ? 'auto' : 'none',
          paddingLeft: 'max(var(--fm-px), env(safe-area-inset-left, 0px))',
          paddingRight: 'max(var(--fm-px), env(safe-area-inset-right, 0px))',
        }}
        className="mt-1 hidden justify-end portrait:flex tiny:hidden roomy:mt-3 roomy:flex"
      >
        <CategoryTabs category={category} onCategoryChange={onCategoryChange} layoutId="category-pill" />
      </motion.div>
    </div>
  );
}
