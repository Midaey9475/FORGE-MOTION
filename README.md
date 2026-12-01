# FORGE MOTION

**Premium Mobility & Rentals** — a single-page, cinematic website for a vehicle rental business in Ibadan, Nigeria.

The page never scrolls like a normal website. Instead it moves through five full-screen **chapters**, while a real-time 3D vehicle drives, turns and settles behind the text. Visitors can browse the fleet, read why FORGE MOTION is different, and send a booking request over WhatsApp or email.

> *Move with distinction.*

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Editing the content](#editing-the-content)
- [3D models](#3d-models)
- [How the booking form works](#how-the-booking-form-works)
- [Responsive design](#responsive-design)
- [Brand](#brand)
- [Build and deploy](#build-and-deploy)
- [Before you launch](#before-you-launch)
- [Credits and licences](#credits-and-licences)

---

## Features

**Five chapters in one screen**

| # | Chapter | What it does |
|---|---------|--------------|
| 01 | Intro | Cinematic 3D intro, headline, and the featured vehicle's key specs |
| 02 | Fleet | Three divisions (Luxury, Commercial, Passenger). Opens the full fleet browser and vehicle pop-ups |
| 03 | Why us | An auto-advancing gauge walks through the reasons to rent (click a bar or the gauge to jump) |
| 04 | About | The brand story and four promises: Prestige, Reliability, Versatility, Convenience |
| 05 | Book | A booking form with a live price summary, then the footer |

**Navigation:** mouse wheel or trackpad, swipe on touch screens, `↑ ↓` / `Page Up` / `Page Down`, the chapter lines on the right edge, or the top bar links. `Esc` closes pop-ups.

**Other highlights**

- Real-time 3D vehicles (Lexus LX 600 and Toyota Hilux) with animated wheels, glowing lights, and a Car / Truck / Coastal Bus category switch.
- Animated road-wave background, scrambled-text and "speed-line" headlines.
- Fleet browser and vehicle detail pop-ups, with Naira day rates and an automatic quote estimate.
- Booking requests are prepared as a ready-to-send **WhatsApp** or **email** message (nothing is sent to a server).
- Terms, Privacy and Rental Agreement pop-ups.
- Fully responsive, from large desktops down to **250px wide** and **250px high** screens, including phones in landscape (see [Responsive design](#responsive-design)).

---

## Tech stack

| Area | Tools |
|------|-------|
| Framework | [React 19](https://react.dev) + [Vite](https://vite.dev) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) (theme and variants live in `src/index.css`) |
| 3D | [three.js](https://threejs.org), [@react-three/fiber](https://r3f.docs.pmnd.rs), [@react-three/drei](https://drei.docs.pmnd.rs) |
| Animation | [GSAP](https://gsap.com) (3D camera timeline) and [Framer Motion](https://www.framer.com/motion/) (interface) |
| Fonts | Faster One (display), Inter Variable (body), IBM Plex Mono (labels), loaded through `@fontsource` |

There is no backend, no database and no router. The site is plain static files.

---

## Getting started

**You need:** [Node.js](https://nodejs.org) 20.19 or newer (or 22.12 or newer), and npm.

```bash
# 1. Install the packages
npm install

# 2. Start the development server (opens at http://localhost:5173)
npm run dev
```

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the development server with hot reload |
| `npm run build` | Creates the production site in `dist/` |
| `npm run preview` | Serves the `dist/` build locally, to test it before uploading |
| `npm run lint` | Checks the code with ESLint |

**Test buttons:** add `?debug` to the address (for example `http://localhost:5173/?debug`) to show small buttons that jump between chapters and replay the intro.

> The site needs a browser with **WebGL** (all current browsers). The 3D files are large (see [3D models](#3d-models)), so the very first load can take a moment on slow connections. A loading screen covers it.

---

## Project structure

```
forge-motion/
├── index.html                 Page title, icons, viewport settings
├── public/                    Files served as they are
│   ├── brand/                 Logos, emblem, favicons, tyre-tread graphic
│   ├── fleet/                 Vehicle photos (.webp)
│   └── models/                3D models (.glb) and their wheel data (.info.json)
└── src/
    ├── main.jsx               Starts React
    ├── App.jsx                The brain: which chapter is open, pop-ups, the loader
    ├── Experience.jsx         The 3D scene, the intro and the camera moves per chapter
    ├── Vehicle.jsx            Loads a 3D vehicle, spins the wheels, sets the glow
    ├── vehicleModels.js       Settings for each 3D vehicle (size, wheels, paint)
    ├── carConfig.js           Measurements of the Lexus model
    ├── index.css              Brand colours, fonts, and the responsive system
    ├── hooks/
    │   └── useChapterNav.js   Wheel, swipe and keyboard control (one step = one chapter)
    ├── data/                  ★ All the words, prices and details (edit these)
    │   ├── site.js            Phone, WhatsApp, email, address, socials, credits
    │   ├── vehicles.js        Every vehicle: name, photos, specs, price per day
    │   ├── fleet.js           Built from vehicles.js for the intro (no need to edit)
    │   ├── experience.js      Words for chapter 03
    │   └── about.js           Words for chapter 04
    └── components/
        ├── TopBar.jsx         Logo, links, category tabs, small-screen key menu
        ├── Hero.jsx           Chapter 01
        ├── FleetChapter.jsx   Chapter 02
        ├── FleetBrowser.jsx   The full-screen fleet list
        ├── VehicleModal.jsx   One vehicle's details pop-up
        ├── ExperienceChapter.jsx   Chapter 03
        ├── AboutChapter.jsx   Chapter 04
        ├── BookingChapter.jsx Chapter 05: the form and the quote
        ├── Footer.jsx         Contact, links, credits
        ├── LegalModal.jsx     Terms / Privacy / Rental agreement pop-ups
        ├── ChapterTracker.jsx The chapter lines on the right edge
        ├── ChapterNav.jsx     "Back / Next" hints (large screens)
        ├── DesignerBadge.jsx  The "Designed by" badge
        ├── RoadWaveBackground.jsx, AnimatedHeading.jsx, ScrambleText.jsx
        └── booking/ui.jsx     Small form pieces used by the booking chapter
```

`src/components/WheelDial.jsx` is an older chapter-picker that is not used right now.

---

## Editing the content

Almost everything a client would want to change is in **`src/data/`**. No other code needs to change.

| To change… | Edit |
|------------|------|
| Phone, WhatsApp number, email, address, opening hours, social links | `src/data/site.js` |
| A vehicle's name, description, specs, photos or day rate | `src/data/vehicles.js` |
| Add or remove a vehicle | `src/data/vehicles.js` (`category` must be `car`, `truck` or `bus`) |
| Division names and short descriptions | `DIVISIONS` in `src/data/vehicles.js` |
| The "Why us" reasons | `src/data/experience.js` |
| The brand story and four promises | `src/data/about.js` |
| Brand colours | `@theme` block in `src/index.css` |

**Vehicle photos** live in `public/fleet/`. Use `.webp`, name them like `vehicle-name-1.webp`, and list them in the vehicle's `images` (the first one is the main photo).

The WhatsApp number in `site.js` is digits only, with the country code first and no `+` or spaces (for example `2349094756569`).

---

## 3D models

| Vehicle | Category | File |
|---------|----------|------|
| Lexus LX 600 | Car / Luxury Mobility | `public/models/lexus-lx-600.glb` |
| Toyota Hilux | Truck / Commercial Mobility | `public/models/toyota-hilux.glb` (repainted in the brand Graphite colour in code) |

- The **Coastal Bus** category has no 3D model, so it shows a photo instead.
- The `.info.json` files describe the wheel parts of each model.
- `lexus-lx-600.A-plain.glb` and `lexus-lx-600.B-quantized.glb` are alternative exports of the Lexus model kept for reference. The site loads `lexus-lx-600.glb`.
- The models total about 37 MB in `public/models`. Remove the files you do not use if you want a lighter project.

**Adding another 3D vehicle:** put the `.glb` in `public/models/`, then add an entry in `src/vehicleModels.js` (size, centre, wheel positions, optional paint and glow). The entry's key must match a category tab.

---

## How the booking form works

The form (chapter 05) checks the details, shows a live estimate (day rate × number of days), and then prepares a **booking request message** with a reference number. The visitor chooses **Send on WhatsApp** or **Send by email**, or copies the message.

- **Nothing is sent automatically** and nothing is stored: there is no server.
- The message goes to the WhatsApp number and email set in `src/data/site.js`.
- The estimate is indicative only. The page tells visitors that the team confirms the final quote.

If you later want requests saved or emailed automatically, you will need a small backend or a form service, and a change in `BookingChapter.jsx`.

---

## Responsive design

The page is locked to one screen (the page itself does not scroll), so every chapter has to **fit the screen, width and height**. It is built to work from **250px wide and 250px high** up to large desktops, and in portrait and landscape.

How it works (all in `src/index.css`):

1. **Fluid root size.** The root font size shrinks on small screens (16px down to 12px, following the tighter of width or height). Because almost every size is in `rem`, the whole interface scales together.
2. **Screen-shape variants.** Use these like Tailwind's `md:`:

   | Variant | Applies when |
   |---------|--------------|
   | `roomy` | at least 768 wide and 521 high (a normal desktop or tablet) |
   | `compact` | anything that is not `roomy` |
   | `land` / `portrait` | landscape-ish / tall screens |
   | `short` / `tiny` / `micro` | 520 / 400 / 300 high or less |
   | `slim` | 340 wide or less |
   | `wide-nav` | 1024 wide and 521 high or more (room for the full top menu) |

3. **Shared layout pieces.** `.fm-frame` keeps text clear of the top bar, the chapter lines, the corner badge and phone notches. `.fm-h1` makes headlines that can never be wider than the screen. `.fm-btn` is the shared button. `.fm-scroll` is a chapter's text area: it only scrolls if a screen is too small for all the text.
4. **Extras go first.** On short screens the less important things hide first (for example specs and descriptions), so the headline and buttons always stay.
5. **Small-screen top bar.** Under 520px wide the logo becomes just the emblem. Below 1024px (or on short screens) the links fold into a small **car-key button**: the locked padlock glows gold when the menu is closed, and the unlocked one when it is open.
6. **3D camera.** The camera widens on narrow screens and slides the vehicle down on tall ones, so it is never cut off.

When you add new content, use `rem` sizes and these variants, and test at a tall phone (390×844), a small phone (320×568), a landscape phone (844×390), and a tiny screen (250×250).

---

## Brand

| Name | Colour | Use |
|------|--------|-----|
| Obsidian | `#101419` | Main background |
| Graphite | `#252d35` | Surfaces, truck paint |
| Champagne | `#c5a779` | Accent, used sparingly |
| Titanium | `#89939c` | Quiet text and borders |
| Ivory | `#f1f0ec` | Light text |

Logos are in `public/brand/`: the full horizontal logo, a stacked logo (loading screen), and the gold emblem (small screens).

---

## Build and deploy

```bash
npm run build      # creates the dist/ folder
npm run preview    # optional: test the build locally
```

Upload the contents of `dist/` to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, or normal web hosting). There are no server settings and no routes to configure.

Tips:
- Serve the site over **HTTPS** (hosts above do this for you).
- Turn on compression (gzip or Brotli) on the host. The 3D files are the biggest part of the download.

---

## Before you launch

Some content is **draft or placeholder** and must be confirmed. These are also flagged in the code comments.

- [ ] **Fleet line-up** in `vehicles.js` is a *proposed* list, not confirmed inventory. Keep only vehicles the business has or plans to have.
- [ ] **Prices** (Naira per day) are placeholders. Replace them with real rates.
- [ ] **Specs** are general. Check them against the real vehicles.
- [ ] **Photos** in `public/fleet/` are placeholders. Use your own, or properly licensed images.
- [ ] **Opening hours** in `site.js` are a placeholder. Keep only if true.
- [ ] **Social links** in `site.js`: check each one, or delete the ones you do not use.
- [ ] **Promises** in `experience.js` and `about.js` (inspections, flexible rentals, support) are draft copy. Change anything that is not true.
- [ ] **Terms, Privacy and Rental agreement** pop-ups are short placeholders. Replace them with real legal text.
- [ ] **Vehicle names and trademarks** are for illustration and no partnership is implied. Check this is acceptable for your business.
- [ ] **Test the booking flow** end to end (WhatsApp and email) with the real number and address.

---

## Credits and licences

**3D models** (licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), which **requires** a visible credit on the site; keep the credit in the footer):

- *LEXUS LX 600* by Es-star kings, on [Sketchfab](https://sketchfab.com/3d-models/lexus-lx-600-3780684a306b4549af6a258036d7ab27)
- *2022 Toyota Hilux* by BHP3D, on [Sketchfab](https://sketchfab.com/3d-models/2022-toyota-hilux-82bd37c5065040098fb0b86e07fcb959)

**Design and development:** Ak_Forge.

This is a UI-only concept presentation of a rental business. The vehicle makes and models shown are for illustration, all trademarks belong to their owners, and no affiliation or endorsement is implied.