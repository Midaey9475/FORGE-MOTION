// =====================================================================
// Footer.jsx
// The footer, at the bottom of the booking chapter's scrolling area.
// It is a "glass" panel: see-through, with only a light blur, so the dimmed 3D scene
// still shows faintly behind it. It fades in as you scroll down to it, while the
// booking form fades away (BookingChapter works out the fade and passes it in as "fadeIn").
//
//   - a moving ticker of the three divisions
//   - the logo, links, contact details and social links
//   - a huge outlined wordmark, with a grunge tire-tread brush stroke painted behind it
//     (the tread "drives across" from left to right as it scrolls into view)
//   - legal links (each opens a pop-up), the 3D model credits, and a way back to the top
// All the words and links come from data/site.js
// =====================================================================

import { motion } from 'framer-motion';
import { BUSINESS, SOCIALS, LEGAL_LINKS, CREDITS, WHATSAPP_PUSH_MESSAGE } from '../data/site';
import { DIVISIONS } from '../data/vehicles';

// The chapters you can jump to from the footer: [label, chapter number]
const EXPLORE = [
  ['Intro', 0],
  ['Fleet', 1],
  ['Why us', 2],
  ['About', 3],
  ['Book', 4],
];

// The words that scroll along the ticker
const TICKER = [...DIVISIONS.map((d) => d.label), BUSINESS.tagline];

// ---------- The tire tread ----------
// /public/brand/tire-tread.svg is a "stencil": wherever it has a shape, we see the colour below it.
// So the colour is set here (a soft titanium that warms to champagne in the middle),
// and the SVG only supplies the shape of the brush stroke and the tread blocks.
const TREAD_STYLE = {
  WebkitMaskImage: 'url(/brand/tire-tread.svg)',
  maskImage: 'url(/brand/tire-tread.svg)',
  WebkitMaskSize: '100% 100%',
  maskSize: '100% 100%',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  background:
    'linear-gradient(90deg, rgba(137,147,156,0) 0%, rgba(137,147,156,0.30) 10%, rgba(197,167,121,0.26) 50%, rgba(137,147,156,0.30) 90%, rgba(137,147,156,0) 100%)',
};

// One copy of the ticker. We show two copies side by side and slide by half,
// so when it loops you cannot see the join.
function TickerRow() {
  return (
    <div className="flex shrink-0 items-center">
      {[0, 1].map((round) =>
        TICKER.map((word) => (
          <span key={round + word} className="flex items-center">
            <span className="px-5 roomy:px-8">{word}</span>
            <span className="text-champagne">&#10022;</span>
          </span>
        ))
      )}
    </div>
  );
}

// A small link style used in the columns
const LINK =
  'block py-1 font-mono text-xs uppercase tracking-[0.2em] text-titanium transition-colors hover:text-ivory';

export default function Footer({ footerRef, scrollRef, fadeIn, onNavigate, onFleet, onBackToTop, onLegal }) {
  const year = new Date().getFullYear();

  // The WhatsApp link opens a chat with a message already typed in
  const whatsappLink = `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(WHATSAPP_PUSH_MESSAGE)}`;

  return (
    <motion.footer
      ref={footerRef}
      style={{ opacity: fadeIn }}
      // -mt-8 lets the footer start slightly over the end of the form.
      // The room for the fixed "Designed by" box in the corner is inside the glass panel (its bottom padding),
      // so there is no empty strip under the footer.
      className="relative -mt-8 px-2 pb-2 roomy:px-4 roomy:pb-3 md:px-8"
    >
      {/* The glass panel: a faint white tint that is lighter at the top, a thin light border,
          a light blur, and a bright hairline along the top edge */}
      <div className="mx-auto max-w-[1500px] border border-ivory/15 bg-gradient-to-b from-ivory/[0.08] to-ivory/[0.02] shadow-[inset_0_1px_0_rgba(241,240,236,0.18)] backdrop-blur-[10px]">
        {/* ---------- Moving ticker ---------- */}
        <div className="overflow-hidden border-b border-ivory/10 py-4">
          <motion.div
            className="flex w-max font-mono text-xs uppercase tracking-[0.4em] text-titanium"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 55, ease: 'linear', repeat: Infinity }}
          >
            <TickerRow />
            <TickerRow />
          </motion.div>
        </div>

        {/* ---------- Main columns ---------- */}
        <div className="grid gap-8 px-4 py-10 roomy:gap-12 roomy:px-6 roomy:py-16 md:pl-12 md:pr-20 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <img
              src="/brand/logo-horizontal.png"
              alt={BUSINESS.name + ': ' + BUSINESS.descriptor}
              className="h-14 w-auto"
              draggable="false"
            />
            <p className="mt-6 max-w-sm text-base leading-relaxed text-titanium">
              Premium personal and commercial mobility. The right vehicle, backed by a higher standard.
            </p>
            <p className="mt-6 font-mono text-sm uppercase tracking-[0.3em] text-champagne">{BUSINESS.tagline}</p>
          </div>

          {/* Explore: jumps to a chapter */}
          <nav aria-label="Explore">
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-ivory">Explore</h3>
            {EXPLORE.map(([label, chapter]) => (
              <button key={label} onClick={() => onNavigate(chapter)} className={LINK + ' text-left'}>
                {label}
              </button>
            ))}
          </nav>

          {/* The three fleet divisions */}
          <nav aria-label="Fleet">
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-ivory">The Fleet</h3>
            {DIVISIONS.map((division) => (
              <button key={division.id} onClick={() => onFleet(division.id)} className={LINK + ' text-left'}>
                {division.label}
              </button>
            ))}
          </nav>

          {/* Contact */}
          <div>
            <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-ivory">Contact</h3>
            <a href={'tel:' + BUSINESS.phone.replace(/\s/g, '')} className={LINK}>
              {BUSINESS.phone}
            </a>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className={LINK}>
              WhatsApp
            </a>
            <a href={'mailto:' + BUSINESS.email} className={LINK + ' normal-case tracking-[0.05em]'}>
              {BUSINESS.email}
            </a>
            <address className="mt-4 text-base not-italic leading-relaxed text-titanium">
              {BUSINESS.address.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </address>
            <p className="mt-2 text-sm text-titanium/80">{BUSINESS.hours}</p>

            {/* Social links */}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs uppercase tracking-[0.2em] text-titanium transition-colors hover:text-champagne"
                >
                  {social.label} &#8599;
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- The giant wordmark, with the tire tread painted behind it ---------- */}
        {/* py-28 gives the tread's brush bands room above and below the letters */}
        <div className="relative overflow-hidden px-4 py-16 roomy:px-6 roomy:py-28 md:px-12">
          {/* The tread: it is drawn in from left to right, like a tyre driving across */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-[1600/360] w-[calc(100%-3rem)] -translate-x-1/2 -translate-y-1/2 md:w-[calc(100%-6rem)]"
            style={TREAD_STYLE}
            initial={{ clipPath: 'inset(0 100% 0 0)' }}
            whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
            viewport={{ root: scrollRef, once: true, amount: 0.3 }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* The wordmark: outline first, then it fills in as you scroll to it */}
          <motion.div
            aria-hidden="true"
            className="relative select-none whitespace-nowrap text-center font-display text-[min(clamp(2.25rem,9vw,9.5rem),calc((100vw-4rem)/8))] leading-none"
            style={{ WebkitTextStroke: '5px' , WebkitTextStrokeColor: 'rgba(137,147,156,0.9)' }}
            initial={{ color: 'rgba(241,240,236,0)', WebkitTextStrokeWidth: '1.2px', y: 60, opacity: 0 }}
            whileInView={{ color: 'rgba(241,240,236,0.07)', WebkitTextStrokeWidth: '1.2px', y: 0, opacity: 1 }}
            viewport={{ root: scrollRef, once: true, amount: 0.3 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {BUSINESS.name}
          </motion.div>
        </div>

        {/* ---------- Bottom bar ---------- */}
        <div className="px-4 pb-12 pt-2 roomy:px-6 roomy:pb-14 md:pl-12 md:pr-20">
          <div className="flex flex-col gap-6 border-t border-ivory/10 pt-6 md:flex-row md:items-center md:justify-between">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-titanium">
              &copy; {year} {BUSINESS.name}. All rights reserved.
            </div>

            {/* Each legal link opens a pop-up (App.jsx shows it) */}
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {LEGAL_LINKS.map((label) => (
                <button
                  key={label}
                  onClick={() => onLegal(label)}
                  className="font-mono text-[11px] uppercase tracking-[0.2em] text-titanium transition-colors hover:text-ivory"
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={onBackToTop}
              className="flex items-center gap-3 self-start font-mono text-[11px] uppercase tracking-[0.25em] text-titanium transition-colors hover:text-champagne md:self-auto"
            >
              Back to top <span aria-hidden="true">&uarr;</span>
            </button>
          </div>

          {/* Credits (the 3D model licence requires them) and the UI-only notice */}
          <p className="mt-6 max-w-4xl break-words text-xs leading-relaxed text-titanium/70">
            3D models:{' '}
            {CREDITS.map((credit, i) => (
              <span key={credit.title}>
                &ldquo;
                <a
                  href={credit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-titanium/40 hover:text-ivory"
                >
                  {credit.title}
                </a>
                &rdquo; by {credit.author}
                {i < CREDITS.length - 1 ? ', ' : ''}
              </span>
            ))}
            , licensed under{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-titanium/40 hover:text-ivory"
            >
              CC BY 4.0
            </a>
            . This website is a UI-only concept. The vehicle makes and models shown are for illustration, all trademarks
            belong to their owners, and no affiliation or endorsement is implied.
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
