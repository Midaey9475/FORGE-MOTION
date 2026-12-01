// =====================================================================
// App.jsx
// The page: a full-screen 3D canvas with the chapters on top of it.
//   Chapter 0 = hero   1 = fleet   2 = why us (the experience)   3 = about us   4 = booking + footer
// Mouse wheel / swipe / arrow keys, the numbers on the right, and the Back / Next hints move between chapters.
// Test buttons only show if the address ends with ?debug
// =====================================================================

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import Experience from './Experience';
import Hero from './components/Hero';
import TopBar from './components/TopBar';
import FleetChapter from './components/FleetChapter';
import ExperienceChapter from './components/ExperienceChapter';
import AboutChapter from './components/AboutChapter';
import BookingChapter from './components/BookingChapter';
import DesignerBadge from './components/DesignerBadge';
import LegalModal from './components/LegalModal';
import ChapterTracker from './components/ChapterTracker';
import ChapterNav from './components/ChapterNav';
import FleetBrowser from './components/FleetBrowser';
import VehicleModal from './components/VehicleModal';
import RoadWaveBackground from './components/RoadWaveBackground';
import useChapterNav from './hooks/useChapterNav';
import { MODELS } from './vehicleModels';
import { getVehicle } from './data/vehicles';

// How many chapters exist so far (more are added as we build them)
const CHAPTER_COUNT = 5;

// The camera shot for each chapter (same order as the chapters)
const CHAPTER_SHOTS = ['hero', 'fleet', 'experience', 'about', 'booking'];

// The names shown on the wheel dial (same order)
const CHAPTER_LABELS = ['Intro', 'Fleet', 'Why us', 'About', 'Book'];

// Debug buttons: [label, command name]
const DEBUG_BUTTONS = [
  ['Replay intro', 'intro'],
  ['Front', 'front'],
  ['Three-quarter', 'threeQuarter'],
  ['Rim', 'rim'],
  ['Hero', 'hero'],
  ['Fleet', 'fleet'],
  ['Experience', 'experience'],
  ['About', 'about'],
  ['Booking', 'booking'],
  ['Side', 'side'],
];

// ---------------------------------------------------------------------
// LoaderProgress: the bar and the percentage on the loading screen.
// Both are drawn from ONE number ("shown"), so they can never disagree.
// "shown" glides toward the real progress, so it counts up smoothly
// instead of jumping. It waits at 99% until the loading screen leaves,
// because "100% loaded" is not the same as "ready": the 3D scene still
// has to start. (Showing 100% while nothing happens looked like a freeze.)
// ---------------------------------------------------------------------
function LoaderProgress({ progress }) {
  const [shown, setShown] = useState(0);
  const target = useRef(0);

  useEffect(() => {
    target.current = Math.min(progress, 99);
  }, [progress]);

  useEffect(() => {
    let frameId;
    const tick = () => {
      // Move 12% of the remaining distance each frame (fast at first, gentle at the end)
      setShown((now) => {
        const gap = target.current - now;
        return Math.abs(gap) < 0.1 ? target.current : now + gap * 0.12;
      });
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <>
      <div className="mt-4 h-px w-48 max-w-[60vw] bg-graphite short:mt-3 roomy:mt-8">
        {/* No CSS transition here: "shown" already moves smoothly */}
        <div className="h-px bg-champagne" style={{ width: shown + '%' }} />
      </div>
      <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-titanium roomy:mt-4">
        Loading {Math.round(shown)}%
      </div>
    </>
  );
}

export default function App() {
  // "command" tells the 3D scene what to do. A new id makes the same button work twice.
  const [command, setCommand] = useState({ name: 'intro', id: 0 });

  // Has the intro started playing? (the loading screen hides then)
  const [introStarted, setIntroStarted] = useState(false);

  // Has the intro reached the point where the hero text should appear?
  const [revealed, setRevealed] = useState(false);

  // Is the car parked at the end of the intro?
  const [parked, setParked] = useState(false);

  // Which category tab is selected (car, truck or bus)
  const [category, setCategory] = useState('car');

  // Which chapter we are on (0 = hero, 1 = fleet, 2 = why us, 3 = about, 4 = booking)
  const [chapter, setChapter] = useState(0);

  // True for a moment while the camera moves between chapters (the road speeds up)
  const [moving, setMoving] = useState(false);

  // Is the full vehicle list open? Which vehicle's pop-up is open?
  const [browserOpen, setBrowserOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  // Which legal pop-up is open: 'Terms', 'Privacy', 'Rental agreement' or null
  const [legal, setLegal] = useState(null);

  // The vehicle picked for the booking (kept even if the visitor leaves the chapter and comes back)
  const [bookingVehicleId, setBookingVehicleId] = useState(null);

  // Asks the booking chapter to scroll down to the footer (the "Contact" link uses this)
  const [scrollTarget, setScrollTarget] = useState(null);

  // The booking chapter scrolls, so we keep a reference to its scrolling area
  const bookingScroll = useRef(null);

  // Which 3D vehicles have finished loading (the Lexus loads with the page)
  const [readyModels, setReadyModels] = useState({ car: true });

  // Which 3D vehicle is on stage ("car" = Lexus, "truck" = Hilux)
  const [stageModel, setStageModel] = useState('car');

  // Loading progress of the 3D model (0 to 100)
  const { progress } = useProgress();

  // Show the debug buttons only when the address has ?debug in it
  const debug = new URLSearchParams(window.location.search).has('debug');

  // useCallback keeps these functions the same between renders (so the 3D scene doesn't restart)
  const handleIntroStart = useCallback(() => setIntroStarted(true), []);
  const handleReveal = useCallback(() => setRevealed(true), []);
  const handleIntroDone = useCallback(() => setParked(true), []);
  const handleModelReady = useCallback((key) => setReadyModels((prev) => (prev[key] ? prev : { ...prev, [key]: true })), []);

  // Does this category have a 3D model that is ready to show?
  const has3DModel = (cat) => Boolean(MODELS[cat]) && Boolean(readyModels[cat]);

  // Decide which vehicle should be on stage:
  //   - the hero always shows the Lexus
  //   - the fleet chapter shows the vehicle of the selected category (once it has loaded)
  //   - otherwise it keeps whatever is already on stage
  // (Worked out while the page draws, instead of in an effect. This is the pattern React recommends
  //  for "state that depends on other state", and it removes the red warning in the editor.)
  // (Every chapter except the Fleet shows the Lexus.)
  // In the booking chapter, a truck is shown if the visitor picked the Hilux (the other vehicles have no 3D model).
  const bookingCategory = bookingVehicleId ? getVehicle(bookingVehicleId)?.category : null;
  const wantedStage =
    chapter === 4
      ? bookingCategory === 'truck' && readyModels.truck
        ? 'truck'
        : 'car'
      : chapter !== 1
        ? 'car'
        : MODELS[category] && readyModels[category]
          ? category
          : stageModel;
  if (wantedStage !== stageModel) setStageModel(wantedStage);

  // A counter gives every command a new id, so the same button works twice
  const commandCount = useRef(0);
  const moveTimer = useRef(null);

  // Move to another chapter: send the camera there and speed up the road for a moment
  const goToChapter = useCallback(
    (next) => {
      if (next < 0 || next >= CHAPTER_COUNT || next === chapter) return;
      setChapter(next);
      setCommand({ name: CHAPTER_SHOTS[next], id: ++commandCount.current });

      setMoving(true);
      clearTimeout(moveTimer.current);
      moveTimer.current = setTimeout(() => setMoving(false), 1900);
    },
    [chapter]
  );

  // The booking chapter keeps the mouse wheel for scrolling, until it is back at the top
  const canGoBack = useCallback(
    () => chapter !== 4 || !bookingScroll.current || bookingScroll.current.scrollTop <= 2,
    [chapter]
  );

  // Wheel, swipe and arrow keys move between chapters
  // (switched off during the intro and while a list or pop-up is open)
  useChapterNav({
    enabled: parked && !browserOpen && !selected && !legal,
    chapter,
    count: CHAPTER_COUNT,
    onChange: goToChapter,
    canGoBack,
  });

  // The Esc key closes the pop-up first, then the list
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (legal) setLegal(null);
      else if (selected) setSelected(null);
      else if (browserOpen) setBrowserOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legal, selected, browserOpen]);

  // Open the booking chapter. If a vehicle is given, it is already chosen in the form.
  const openBooking = (vehicle) => {
    if (vehicle) setBookingVehicleId(vehicle.id);
    setSelected(null);
    setBrowserOpen(false);
    setScrollTarget(null);
    goToChapter(4);
  };

  // "Contact": open the booking chapter and scroll down to the footer
  const openContact = () => {
    setScrollTarget({ to: 'footer', id: Date.now() });
    goToChapter(4);
  };

  // Footer links: "Book" scrolls the form back to the top, the others change chapter
  const navigateFromFooter = (chapterNumber) => {
    if (chapterNumber === 4) {
      if (bookingScroll.current) bookingScroll.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      goToChapter(chapterNumber);
    }
  };

  // Footer fleet links: pick the division and open the Fleet chapter
  const openFleet = (categoryId) => {
    setCategory(categoryId);
    goToChapter(1);
  };

  // The booking form tells us which vehicle is chosen
  const handleBookingVehicle = useCallback((vehicle) => setBookingVehicleId(vehicle ? vehicle.id : null), []);

  const send = (name) => {
    // Replaying the intro hides everything again first
    if (name === 'intro') {
      setRevealed(false);
      setParked(false);
      setChapter(0);
      setBrowserOpen(false);
      setSelected(null);
    }
    if (name === 'hero') setChapter(0);
    if (name === 'fleet') setChapter(1);
    if (name === 'experience') setChapter(2);
    if (name === 'about') setChapter(3);
    if (name === 'booking') setChapter(4);
    setCommand({ name, id: ++commandCount.current });
  };

  // The 3D vehicle shows in the hero and the Experience, and in the fleet chapter for categories that have a 3D model.
  // (Categories without one show a photo instead.)
  // It stays hidden until the intro starts (this also hides any flash while loading).
  const show3D = introStarted && (chapter !== 1 || has3DModel(category));

  return (
    <div className="relative h-full w-full overflow-hidden bg-obsidian">
      {/* The SVG road-wave backdrop (behind the 3D scene). It speeds up while the camera moves. */}
      <RoadWaveBackground parked={parked && !moving && chapter !== 2} />

      {/* The 3D scene fills the whole screen. Its background is transparent,
          so the road-wave shows through behind the car. */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        // In the booking chapter the 3D scene is dimmed, so it sits quietly behind the form
        animate={{ opacity: show3D ? (chapter === 4 ? 0.5 : 1) : 0 }}
        transition={{ duration: 0.8 }}
      >
        <Canvas dpr={[1, 2]} camera={{ fov: 35, position: [0, 0.8, 6.2], near: 0.1, far: 80 }}>
          {/* Suspense = wait here until the model has finished loading */}
          <Suspense fallback={null}>
            <Experience
              command={command}
              parked={parked}
              stageModel={stageModel}
              cruising={chapter === 2}
              wanted={chapter === 4 && bookingCategory ? bookingCategory : category}
              onReveal={handleReveal}
              onIntroDone={handleIntroDone}
              onIntroStart={handleIntroStart}
              onModelReady={handleModelReady}
            />
          </Suspense>
        </Canvas>
      </motion.div>

      {/* A soft dark vignette around the edges for a cinematic feel */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(16,20,25,0.75)_100%)]" />

      {/* Logo, links and category tabs (on every chapter) */}
      <TopBar
        revealed={revealed}
        chapter={chapter}
        category={category}
        onCategoryChange={setCategory}
        onNavigate={goToChapter}
        onContact={openContact}
        onReserve={() => openBooking()}
      />

      {/* The chapters. AnimatePresence lets each one fade out before it is removed. */}
      <AnimatePresence>
        {chapter === 0 && (
          <Hero
            key="hero"
            revealed={revealed}
            category={category}
            onExplore={() => goToChapter(1)}
            onReserve={() => openBooking()}
          />
        )}
        {chapter === 1 && (
          <FleetChapter
            key="fleet"
            category={category}
            has3D={has3DModel(category)}
            onCategoryChange={setCategory}
            onExplore={() => setBrowserOpen(true)}
            onOpenVehicle={setSelected}
            onBack={() => goToChapter(0)}
            onNext={() => goToChapter(2)}
          />
        )}
        {chapter === 3 && (
          <AboutChapter key="about" onReserve={() => openBooking()} onViewFleet={() => goToChapter(1)} />
        )}
        {chapter === 2 && (
          <ExperienceChapter
            key="experience"
            onBack={() => goToChapter(1)}
            onReserve={() => openBooking()}
            onViewFleet={() => goToChapter(1)}
          />
        )}
        {chapter === 4 && (
          <BookingChapter
            key="booking"
            scrollRef={bookingScroll}
            initialVehicleId={bookingVehicleId}
            scrollTarget={scrollTarget}
            onVehicleChange={handleBookingVehicle}
            onNavigate={navigateFromFooter}
            onFleet={openFleet}
            onBackToTop={() => goToChapter(0)}
            onLegal={setLegal}
          />
        )}
      </AnimatePresence>

      {/* The chapter numbers on the right-hand side: the open one has a longer gold line */}
      <ChapterTracker chapter={chapter} labels={CHAPTER_LABELS} revealed={revealed} onChange={goToChapter} />

      {/* Back / Next hints at the bottom centre (the words change with the chapter) */}
      {chapter !== 4 && (
        <ChapterNav
          revealed={revealed}
          onBack={chapter > 0 ? () => goToChapter(chapter - 1) : undefined}
          onNext={chapter < CHAPTER_COUNT - 1 ? () => goToChapter(chapter + 1) : undefined}
          nextLabel={chapter === 0 ? 'Scroll' : CHAPTER_LABELS[chapter + 1]}
        />
      )}

      {/* The "Designed by Ak_Forge" glass box in the bottom-right corner */}
      <DesignerBadge revealed={revealed} />

      {/* The full vehicle list */}
      <AnimatePresence>
        {browserOpen && (
          <FleetBrowser
            key="browser"
            category={category}
            onCategoryChange={setCategory}
            onClose={() => setBrowserOpen(false)}
            onSelect={setSelected}
          />
        )}
      </AnimatePresence>

      {/* The Terms / Privacy / Rental agreement pop-up (it says this is a UI-only website) */}
      <AnimatePresence>{legal && <LegalModal key={legal} title={legal} onClose={() => setLegal(null)} />}</AnimatePresence>

      {/* The vehicle pop-up */}
      <AnimatePresence>
        {selected && (
          <VehicleModal key={selected.id} vehicle={selected} onClose={() => setSelected(null)} onReserve={openBooking} />
        )}
      </AnimatePresence>


      {/* Loading screen: it stays until the intro actually starts, so nothing flashes before it */}
      <AnimatePresence>
        {!introStarted && (
          <motion.div
            key="loader"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-obsidian"
          >
            <img src="/brand/logo-stacked.png" alt="Forge Motion" className="w-56 max-h-[40dvh] max-w-[70vw] object-contain md:w-72" draggable="false" />
            <LoaderProgress progress={progress} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Debug buttons (only with ?debug) */}
      {debug && (
        <div className="absolute bottom-24 left-1/2 z-30 flex -translate-x-1/2 gap-2">
          {DEBUG_BUTTONS.map(([label, name]) => (
            <button
              key={name}
              onClick={() => send(name)}
              className="border border-titanium/40 bg-graphite/70 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-ivory hover:border-champagne"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
