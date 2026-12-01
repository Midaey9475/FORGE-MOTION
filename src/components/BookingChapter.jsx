// =====================================================================
// BookingChapter.jsx
// Chapter 5: "Your next move".
//   LEFT   - the headline and a live summary card (photo, dates, days, estimated total)
//   RIGHT  - the booking request form, on frosted glass over the dimmed 3D scene
//   BELOW  - the footer
// This is the one chapter that scrolls (the others fit on one screen).
//
// There is no backend yet, so "Request booking" prepares the message and lets the
// visitor send it by WhatsApp or email, or copy it. Nothing is sent automatically.
// =====================================================================

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import AnimatedHeading from './AnimatedHeading';
import ScrambleText from './ScrambleText';
import Footer from './Footer';
import { AnimatedNumber, Field, INPUT } from './booking/ui';
import { DIVISIONS, getVehicle, vehiclesIn, formatNaira } from '../data/vehicles';
import { BUSINESS } from '../data/site';

// ---------- Date helpers (dates are kept as "2026-12-24" text, like a date box uses) ----------
const pad2 = (n) => String(n).padStart(2, '0');
const toInput = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const fromInput = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const today = () => toInput(new Date());
const addDays = (s, n) => {
  const d = fromInput(s);
  d.setDate(d.getDate() + n);
  return toInput(d);
};
const daysBetween = (a, b) => Math.round((fromInput(b) - fromInput(a)) / 86400000);
const niceDate = (s) =>
  fromInput(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

// The quick rental lengths
const DURATIONS = [
  { days: 1, label: '1 day' },
  { days: 3, label: '3 days' },
  { days: 7, label: '1 week' },
  { days: 14, label: '2 weeks' },
  { days: 30, label: '1 month' },
];

// A short reference such as FM-261129-K7QD
function makeReference() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += letters[Math.floor(Math.random() * letters.length)];
  const now = new Date();
  return `FM-${String(now.getFullYear()).slice(2)}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${code}`;
}

// The small mono heading above each part of the form
function StepTitle({ number, children }) {
  return (
    <div className="mb-3 flex items-center gap-3 roomy:mb-5 roomy:gap-4">
      <span className="font-mono text-[11px] tracking-[0.2em] text-champagne">{number}</span>
      <span className="h-px w-8 bg-champagne/60" />
      <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-ivory">{children}</h3>
    </div>
  );
}

// ---------- The screen shown after "Request booking" ----------
function RequestReady({ result, onEdit }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      // Some browsers block copying; the visitor can still use the other buttons
    }
  };

  return (
    <motion.div
      key="ready"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="py-6 text-center md:py-10"
    >
      {/* A tick that draws itself */}
      <svg viewBox="0 0 80 80" className="mx-auto h-20 w-20" aria-hidden="true">
        <motion.circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="#c5a779"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        />
        <motion.path
          d="M 24 41 L 35 52 L 57 28"
          fill="none"
          stroke="#f1f0ec"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.7, ease: 'easeOut' }}
        />
      </svg>

      <h3 className="mt-6 text-3xl font-semibold md:text-4xl">Your request is ready.</h3>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-titanium">
        Nothing has been sent yet. Choose how you would like to send it to us, and we will confirm availability and your
        final quote.
      </p>

      <div className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-titanium">Reference</div>
      <div className="mt-1 font-mono text-2xl tracking-[0.15em] text-champagne">{result.ref}</div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a
          href={result.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="w-full bg-ivory px-7 py-3 font-mono text-xs uppercase tracking-[0.2em] text-obsidian transition-opacity hover:opacity-85 sm:w-auto"
        >
          Send on WhatsApp
        </a>
        <a
          href={result.mailto}
          className="w-full border border-titanium/50 px-7 py-3 font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:border-champagne hover:text-champagne sm:w-auto"
        >
          Send by email
        </a>
        <button
          onClick={copy}
          className="w-full border border-titanium/50 px-7 py-3 font-mono text-xs uppercase tracking-[0.2em] transition-colors hover:border-champagne hover:text-champagne sm:w-auto"
        >
          {copied ? 'Copied' : 'Copy request'}
        </button>
      </div>

      <button
        onClick={onEdit}
        className="mt-8 font-mono text-[11px] uppercase tracking-[0.25em] text-titanium underline decoration-titanium/40 underline-offset-4 hover:text-ivory"
      >
        Edit my request
      </button>
    </motion.div>
  );
}

// ---------- The chapter ----------
export default function BookingChapter({
  scrollRef,
  initialVehicleId,
  scrollTarget,
  onVehicleChange,
  onNavigate,
  onFleet,
  onBackToTop,
  onLegal,
}) {
  const footerRef = useRef(null);

  // ----- The scroll effect: the form fades away and the footer glass fades in -----
  // "footerProgress" goes from 0 (the footer's top edge has just appeared at the bottom of the screen)
  // to 1 (the footer's top edge has risen to about a third of the way up the screen).
  const { scrollYProgress: footerProgress } = useScroll({
    container: scrollRef,
    target: footerRef,
    offset: ['start end', 'start 35%'],
  });
  const formOpacity = useTransform(footerProgress, [0, 0.85], [1, 0]); //   the form fades out
  const formLift = useTransform(footerProgress, [0, 1], [0, -36]); //       and drifts up a little
  const footerFade = useTransform(footerProgress, [0.05, 0.75], [0, 1]); // the footer fades in
  // Once the form is almost invisible it must stop catching clicks
  const formClicks = useTransform(formOpacity, (o) => (o < 0.15 ? 'none' : 'auto'));

  // ----- What the visitor has chosen and typed -----
  const startVehicle = initialVehicleId ? getVehicle(initialVehicleId) : null;
  const [vehicleId, setVehicleId] = useState(initialVehicleId || null);
  const [tab, setTab] = useState(startVehicle ? startVehicle.category : 'car');
  const [pickupDate, setPickupDate] = useState(() => addDays(today(), 1));
  const [returnDate, setReturnDate] = useState(() => addDays(today(), 4));
  const [pickupTime, setPickupTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  // Has the visitor pressed "Request booking" yet? (errors only show after that)
  const [touched, setTouched] = useState(false);
  // The prepared request (set when the form is valid and submitted)
  const [result, setResult] = useState(null);

  // ----- Worked out from the above -----
  const vehicle = vehicleId ? getVehicle(vehicleId) : null;
  const rawDays = pickupDate && returnDate ? daysBetween(pickupDate, returnDate) : -1;
  const datesOk = Boolean(pickupDate) && Boolean(returnDate) && pickupDate >= today() && rawDays >= 0;
  const days = datesOk ? Math.max(rawDays, 1) : 0; // the same day counts as 1 day
  const total = vehicle && days ? vehicle.pricePerDay * days : 0;

  // The problem (if any) with each required field
  const errors = {
    vehicle: vehicle ? '' : 'Choose a vehicle.',
    pickupDate: !pickupDate ? 'Choose a pickup date.' : pickupDate < today() ? 'Pickup cannot be in the past.' : '',
    returnDate: !returnDate ? 'Choose a return date.' : returnDate < pickupDate ? 'Return must be on or after pickup.' : '',
    location: location.trim().length < 3 ? 'Tell us where to meet you.' : '',
    name: name.trim().length < 2 ? 'Enter your name.' : '',
    phone: phone.replace(/\D/g, '').length < 7 ? 'Enter a number we can reach you on.' : '',
    email: /^\S+@\S+\.\S+$/.test(email.trim()) ? '' : 'Enter a valid email address.',
  };
  const required = ['vehicle', 'pickupDate', 'returnDate', 'location', 'name', 'phone', 'email'];
  const ready = Math.round((required.filter((key) => !errors[key]).length / required.length) * 100);
  const show = (key) => (touched ? errors[key] : ''); // errors are hidden until the first attempt

  // ----- Tell the page which vehicle is chosen (the 3D stage can swap to it) -----
  useEffect(() => {
    onVehicleChange(vehicle);
  }, [vehicle, onVehicleChange]);

  // ----- "Contact" in the top bar scrolls straight down to the footer -----
  useEffect(() => {
    if (!scrollTarget || scrollTarget.to !== 'footer') return;
    const timer = setTimeout(() => {
      if (scrollRef.current && footerRef.current) {
        scrollRef.current.scrollTo({ top: footerRef.current.offsetTop - 80, behavior: 'smooth' });
      }
    }, 1100);
    return () => clearTimeout(timer);
  }, [scrollTarget, scrollRef]);

  // ----- Keep the scroll area focusable, so the keyboard can scroll it -----
  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current && scrollRef.current.focus({ preventScroll: true }), 900);
    return () => clearTimeout(timer);
  }, [scrollRef]);

  // ----- Changing the pickup date moves the return date with it (the length stays the same) -----
  const changePickup = (value) => {
    setPickupDate(value);
    if (value) setReturnDate(addDays(value, Math.max(rawDays, 1)));
  };

  // ----- Pressing "Request booking" -----
  const submit = (event) => {
    event.preventDefault();
    setTouched(true);

    // If something is wrong, scroll to the first problem and stop
    const firstProblem = required.find((key) => errors[key]);
    if (firstProblem) {
      const box = document.getElementById('fm-field-' + firstProblem);
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Everything is fine: write the message
    const ref = makeReference();
    const text = [
      `Hello ${BUSINESS.name}, I would like to request a booking.`,
      '',
      `Reference: ${ref}`,
      `Vehicle: ${vehicle.name}`,
      `Pickup: ${niceDate(pickupDate)}, ${pickupTime}`,
      `Pickup location: ${location.trim()}`,
      `Return: ${niceDate(returnDate)}`,
      `Duration: ${days} ${days === 1 ? 'day' : 'days'}`,
      `Estimated total: ${formatNaira(total)} (indicative)`,
      '',
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Email: ${email.trim()}`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter((line, i, all) => line !== '' || (i > 0 && all[i - 1] !== ''))
      .join('\n');

    setResult({
      ref,
      text,
      whatsapp: `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`,
      mailto: `mailto:${BUSINESS.email}?subject=${encodeURIComponent('Booking request ' + ref)}&body=${encodeURIComponent(text)}`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      transition={{ duration: 0.8, delay: 0.8 }} // wait a moment while the camera moves
      className="absolute inset-0 z-10 text-ivory"
    >
      {/* The scrolling area (the footer lives at the bottom of it) */}
      <div
        ref={scrollRef}
        tabIndex={-1}
        className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain outline-none [scrollbar-color:#89939c_transparent] [scrollbar-width:thin]"
      >
        <motion.section
          style={{ opacity: formOpacity, y: formLift, pointerEvents: formClicks, paddingTop: 'calc(var(--fm-top-plain) + 0.75rem)' }}
          // fm-frame keeps the form clear of the top bar and the chapter lines; [&>*]:min-w-0 stops wide content (like date boxes) from stretching the page sideways
          className="fm-frame mx-auto grid max-w-[1500px] gap-6 pb-20 roomy:gap-10 roomy:pb-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 [&>*]:min-w-0 roomy:md:!pr-20 roomy:md:!pl-12">
          {/* =============== LEFT: headline and live summary =============== */}
          {/* On small screens this wrapper "disappears" (contents) so its two parts can be ordered:
              1) headline  2) the form  3) the summary of what was picked, under the form.
              On big screens (lg) it is the left column again, headline first and summary under it. */}
          <aside className="contents lg:sticky lg:top-32 lg:block lg:self-start [@media(max-height:820px)]:lg:static">
            <div className="order-1 lg:order-none">
            <div className="fm-eyebrow">
              <ScrambleText text="05 — YOUR NEXT MOVE" start={true} delay={1.0} duration={1} />
            </div>

            <h2 className="fm-h1 mt-3 font-display roomy:mt-5">
              <AnimatedHeading lines={['YOUR NEXT', 'MOVE.']} effect="tracking" delay={1.1} />
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-titanium roomy:mt-5 roomy:text-base">
              Choose your vehicle, set your dates and tell us where to meet you. We confirm availability and your final
              quote.
            </p>
            </div>

            {/* The summary card: it updates as the visitor fills in the form */}
            <div className="order-3 max-w-md border border-titanium/20 bg-graphite/50 backdrop-blur-md lg:order-none lg:mt-8">
              <div className="relative aspect-[21/9] overflow-hidden bg-obsidian">
                <AnimatePresence mode="wait">
                  {vehicle ? (
                    <motion.img
                      key={vehicle.id}
                      src={vehicle.images[0]}
                      alt={vehicle.name}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 h-full w-full object-cover"
                      draggable="false"
                    />
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.3em] text-titanium"
                    >
                      Choose a vehicle
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="p-5">
                <div className="text-lg font-semibold">{vehicle ? vehicle.name : 'Your vehicle'}</div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-titanium">
                  {vehicle ? vehicle.type : 'Nothing selected yet'}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-titanium/20 pt-4">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">Pickup</dt>
                    <dd className="mt-1 text-sm">{pickupDate ? niceDate(pickupDate) : '—'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">Return</dt>
                    <dd className="mt-1 text-sm">{returnDate ? niceDate(returnDate) : '—'}</dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-titanium/20 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">
                      {days ? `${days} ${days === 1 ? 'day' : 'days'}` : 'Duration'}
                      {vehicle && days ? ` × ${formatNaira(vehicle.pricePerDay)}` : ''}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-3xl text-ivory">
                    {total ? <AnimatedNumber value={total} format={formatNaira} /> : '₦ —'}
                  </div>
                  <p className="mt-1 text-xs text-titanium/80">Indicative estimate. The final quote is confirmed by our team.</p>
                </div>
              </div>
            </div>
          </aside>

          {/* =============== RIGHT: the form =============== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 border border-titanium/20 bg-graphite/60 p-4 backdrop-blur-xl roomy:p-10 sm:p-6 lg:order-none"
          >
            <AnimatePresence mode="wait">
              {result ? (
                <RequestReady key="ready" result={result} onEdit={() => setResult(null)} />
              ) : (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* How complete the request is */}
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em]">
                    <span className="text-titanium">Reservation request</span>
                    <span className="text-champagne">{ready}% ready</span>
                  </div>
                  <div className="mt-3 h-px w-full bg-graphite">
                    <motion.div
                      className="h-px bg-champagne"
                      initial={false}
                      animate={{ width: ready + '%' }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>

                  {/* ---------- 01 VEHICLE ---------- */}
                  <div id="fm-field-vehicle" className="mt-10">
                    <StepTitle number="01">Vehicle</StepTitle>

                    {/* The three divisions */}
                    <div className="flex flex-wrap gap-2">
                      {DIVISIONS.map((division) => (
                        <button
                          type="button"
                          key={division.id}
                          onClick={() => setTab(division.id)}
                          className={
                            'border-b px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ' +
                            (tab === division.id
                              ? 'border-champagne text-ivory'
                              : 'border-titanium/25 text-titanium hover:text-ivory')
                          }
                        >
                          {division.label}
                        </button>
                      ))}
                    </div>

                    {/* The vehicles in that division */}
                    <div key={tab} className="mt-4 grid gap-3 sm:grid-cols-2">
                      {vehiclesIn(tab).map((v, i) => {
                        const chosen = v.id === vehicleId;
                        return (
                          <motion.button
                            type="button"
                            key={v.id}
                            onClick={() => setVehicleId(v.id)}
                            aria-pressed={chosen}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: i * 0.05 }}
                            className={
                              'flex items-center gap-3 border p-2 text-left transition-colors ' +
                              (chosen
                                ? 'border-champagne bg-ivory/5'
                                : 'border-titanium/25 hover:border-titanium/60')
                            }
                          >
                            <img
                              src={v.images[0]}
                              alt=""
                              className="h-12 w-16 shrink-0 object-cover"
                              loading="lazy"
                              draggable="false"
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold">{v.name}</span>
                              <span className="block font-mono text-[11px] text-titanium">
                                {formatNaira(v.pricePerDay)} / day
                              </span>
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                    <p className="mt-1 min-h-[1.25rem] text-sm text-[#e0917f]">{show('vehicle')}</p>
                  </div>

                  {/* ---------- 02 DATES AND PICKUP ---------- */}
                  <div className="mt-8">
                    <StepTitle number="02">Dates and pickup</StepTitle>

                    <div className="grid gap-x-6 sm:grid-cols-2">
                      <Field id="pickupDate" label="Pickup date" error={show('pickupDate')}>
                        <input
                          id="pickupDate"
                          type="date"
                          min={today()}
                          value={pickupDate}
                          onChange={(e) => changePickup(e.target.value)}
                          className={INPUT}
                        />
                      </Field>
                      <Field id="returnDate" label="Return date" error={show('returnDate')}>
                        <input
                          id="returnDate"
                          type="date"
                          min={pickupDate || today()}
                          value={returnDate}
                          onChange={(e) => setReturnDate(e.target.value)}
                          className={INPUT}
                        />
                      </Field>
                    </div>

                    {/* Quick rental lengths: they set the return date for you */}
                    <div className="mt-1">
                      <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">
                        Rental duration {days ? <span className="text-champagne">· {days} {days === 1 ? 'day' : 'days'}</span> : null}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {DURATIONS.map((option) => (
                          <button
                            type="button"
                            key={option.days}
                            onClick={() => pickupDate && setReturnDate(addDays(pickupDate, option.days))}
                            aria-pressed={days === option.days}
                            className={
                              'border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors ' +
                              (days === option.days
                                ? 'border-champagne bg-ivory/5 text-ivory'
                                : 'border-titanium/25 text-titanium hover:border-titanium/60 hover:text-ivory')
                            }
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 grid gap-x-6 sm:grid-cols-[0.6fr_1.4fr]">
                      <Field id="pickupTime" label="Pickup time">
                        <input
                          id="pickupTime"
                          type="time"
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          className={INPUT}
                        />
                      </Field>
                      <Field id="location" label="Pickup location" error={show('location')}>
                        <input
                          id="location"
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Hotel, address or area"
                          autoComplete="street-address"
                          className={INPUT}
                        />
                      </Field>
                    </div>
                  </div>

                  {/* ---------- 03 YOUR DETAILS ---------- */}
                  <div className="mt-6">
                    <StepTitle number="03">Your details</StepTitle>

                    <Field id="name" label="Full name" error={show('name')}>
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        className={INPUT}
                      />
                    </Field>

                    <div className="grid gap-x-6 sm:grid-cols-2">
                      <Field id="phone" label="Phone / WhatsApp" error={show('phone')}>
                        <input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          autoComplete="tel"
                          className={INPUT}
                        />
                      </Field>
                      <Field id="email" label="Email" error={show('email')}>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          autoComplete="email"
                          className={INPUT}
                        />
                      </Field>
                    </div>

                    <Field id="notes" label="Anything we should know? (optional)">
                      <textarea
                        id="notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className={INPUT + ' resize-none'}
                      />
                    </Field>
                  </div>

                  {/* ---------- Submit ---------- */}
                  <div className="mt-4 flex flex-col gap-5 border-t border-titanium/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-titanium">Estimated total</div>
                      <div className="mt-1 font-mono text-2xl">
                        {total ? <AnimatedNumber value={total} format={formatNaira} /> : '₦ —'}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="group relative w-full overflow-hidden bg-ivory px-4 py-3 font-mono text-xs uppercase tracking-[0.18em] text-obsidian sm:w-auto sm:px-9 sm:py-4 sm:tracking-[0.25em]"
                    >
                      {/* A gold bar slides across the button on hover */}
                      <span className="absolute inset-0 -translate-x-full bg-champagne transition-transform duration-500 ease-out group-hover:translate-x-0" />
                      <span className="relative">Request booking</span>
                    </button>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-titanium/80">
                    No payment is taken. We confirm availability and your final quote before anything is charged.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.section>

        {/* =============== THE FOOTER =============== */}
        <Footer
          footerRef={footerRef}
          scrollRef={scrollRef}
          fadeIn={footerFade}
          onLegal={onLegal}
          onNavigate={onNavigate}
          onFleet={onFleet}
          onBackToTop={onBackToTop}
        />
      </div>

      {/* A fade at the top, so the page scrolling under the logo and links stays tidy */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-obsidian via-obsidian/80 to-transparent"
        style={{ height: 'calc(var(--fm-top-plain) + 1rem)' }}
      />
    </motion.div>
  );
}
