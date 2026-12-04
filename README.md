<div align="center">

# UNITED COFFEE

### *"A slow ritual, poured with intent."*

An interactive 3D specialty coffee web experience crafted with **React 19**, **Three.js / React Three Fiber**, **GSAP ScrollTrigger**, **Framer Motion**, **Lenis**, and **Tailwind CSS v4** — taking visitors from green coffee seed to poured rosetta latte art in real time.

[![Live on GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-E2B878?style=for-the-badge&logo=github&logoColor=150C08)](https://sejalsoni30.github.io/United_Coffee/)
[![React 19](https://img.shields.io/badge/React-19-23130B?style=for-the-badge&logo=react&logoColor=E2B878)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F%209-23130B?style=for-the-badge&logo=threedotjs&logoColor=E2B878)](https://docs.pmnd.rs/react-three-fiber)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-23130B?style=for-the-badge&logo=tailwindcss&logoColor=E2B878)](https://tailwindcss.com/)

</div>

---

## The Experience

1. **Full-Bleed 3D Hero (`src/hero/`)**
   - Cup-filling preloader (`Loader.jsx`) synchronized with Three.js scene readiness.
   - Sequenced choreography: warm studio backdrop fade, depth-field roasted beans flying in, stoneware cup rising & spinning into place, **three glossy coffee ribbons with 130 droplets** sweeping around the rim, rising steam, mouse parallax, and scroll-linked rotation.
2. **The Art of Coffee — 6-Stage Scroll Journey (`ArtOfCoffeeSection.jsx` + `JourneyScene.jsx`)**
   - Pinned full-screen 3D pipeline scrubbed bidirectionally by scroll (`ScrollTrigger`), clickable 6-step pill bar, `Next stage`, and `Auto play / Pause`:
     - **01 · Coffee Bean Selection** — Sculpted Arabica bean with orbital companion beans.
     - **02 · Roasting** — Tumbling beans shifting *green → yellow → brown → dark* inside a drum roaster with burner flames, smoke, and live drum temp (`°C`) & roast-level readout.
     - **03 · Grinding** — Draining glass hopper, spinning 64 mm burrs, subtle chassis vibration, falling grounds, and a growing conical mound.
     - **04 · Espresso Extraction** — Locking walnut portafilter, golden pour stream, rising espresso + crema, and live shot timer & yield weight (`g`).
     - **05 · Milk Steaming & Latte Art** — Lowering steam wand, brushed steel pitcher tilting to pour, and progressive rosetta drawing across crema.
     - **06 · The Perfect Cup** — 360° rotating latte on a gold-trimmed basalt plinth.
3. **Create Your Perfect Cup (`PerfectCupSection.jsx` + `BrewScene.jsx`)**
   - Interactive brew bar for **Espresso**, **Cappuccino**, **Latte**, **Mocha**, and **Americano**.
   - Sequential layered pour inside a transmissive double-wall 3D glass with live step checkmarks and 360° drag/touch inspection.
4. **Our Coffee Origins (`OriginsSection.jsx` + `OriginsGlobeModel.jsx`)**
   - Interactive 3D globe highlighting **Ethiopia**, **Colombia**, **Brazil**, **Guatemala**, **India**, and **Indonesia** — selecting any origin smoothly rotates the globe and surfaces altitude, process, and tasting notes.
5. **Coffee Gallery (`GallerySection.jsx`)**
   - 12-column editorial bento grid (`16px` gaps) with **All / Beans / Roasting / Espresso / Milk / Served** filter chips, pointer-only 3D tilt (`±5°`), warm cursor spotlight, sibling dimming, GSAP inside-frame parallax, subtle hot-drink steam wisps, and responsive WebP images (`480w / 800w / 1200w`).
   - Fullscreen shared-layout viewer (`layoutId`) with click/pinch zoom, keyboard arrows, swipe, focus trap, and **"See how it's made"** jump straight to the matching journey stage.
6. **Dynamic Seasonal Footer & Flavor Pages (`Footer.jsx` + `FlavorPage.jsx`)**
   - Data-driven **Spring**, **Summer**, **Autumn**, and **Winter** flavor menus linking dynamically to `/seasons/:seasonId`, `/flavors/:slug`, and `/flavors`, complete with **"Try [Pairing] in Brew Bar"** deep-linking back to `#brew`.

---

## Tech Stack & Performance Architecture

| Layer | Choice | Notes |
|---|---|---|
| Framework | React 19 + Vite 6 | Code-split chunks (`vendor-three`, `vendor-motion`) |
| 3D & Shaders | Three.js, R3F 9, Drei 10 | Single shared `<Canvas>` (`SharedCanvas.jsx`) + `<View>` for process/brew/origins; off-screen `frameloop` pause |
| Motion | GSAP + ScrollTrigger, Framer Motion, Lenis | Smooth wheel scroll, compositor-only transforms, `prefers-reduced-motion` support |
| Styling & Fonts | Tailwind CSS v4 (`@tailwindcss/vite`) | Self-hosted `Cormorant Garamond` & `Manrope Variable` |
| Fallbacks & SEO | `webglSupport.js`, `StructuredData.jsx`, `404.html` | Static image fallbacks without WebGL, conditional JSON-LD, SPA deep-link routing on GitHub Pages |

---

## Project Structure

```text
d:\United_Coffee\
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── api/contact.js                 # Serverless email handler (Vercel / Resend / webhook)
├── public/                        # favicon.svg, og-image.jpg, 404.html, robots.txt, sitemap.xml
├── src/
│   ├── assets/gallery/            # Responsive WebP (480w, 800w, 1200w) + source editorial images
│   ├── hero/                      # Full-bleed 3D Hero (Hero.jsx, HeroScene.jsx, Stage.jsx, kit.jsx)
│   ├── components/
│   │   ├── canvas/                # SharedCanvas, StudioLighting, JourneyScene, BrewScene, 3D models & GLSL shaders
│   │   ├── layout/                # Loader, Navbar, Footer, ErrorBoundary
│   │   ├── sections/              # ArtOfCoffee, PerfectCup, Origins, Collection, Gallery, Story, Testimonials, Contact
│   │   ├── seo/                   # Conditional LocalBusiness / Organization JSON-LD
│   │   └── ui/                    # FilmGrain overlay
│   ├── data/content.js            # Single source of truth for brand data, stages, drinks, origins, gallery & seasonal flavors
│   ├── hooks/                     # useReducedMotion, useDeviceTier, useLenisScroll
│   ├── pages/                     # HomePage, FlavorPage, PrivacyPage, NotFoundPage
│   └── utils/paths.js             # Subpath-aware BASE_URL routing helpers
├── CREDITS.md                     # Asset & font licensing record
└── LAUNCH_CHECKLIST.md            # Remaining business fields & launch configuration checklist
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server (http://localhost:5173)
npm run dev

# 3. Build production bundle & preview locally (http://localhost:4173)
npm run build
npm run preview
```

To build for a GitHub Pages subpath locally:

```bash
# PowerShell
$env:VITE_BASE_PATH="/United_Coffee/"; npm run build
```

---

## Customizing Content & Going Live

- **Brand, Menu, Origins, Gallery & Seasonal Flavors:** Edit [src/data/content.js](src/data/content.js). Empty business fields (`""` or `[]`) are hidden automatically in the UI and structured data so no placeholder details ever leak to visitors.
- **Contact Form Delivery:**
  - **Vercel / Serverless:** Configure `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (or `CONTACT_WEBHOOK_URL`) from [.env.example](file:///d:/United_Coffee/.env.example) for `api/contact.js`.
  - **GitHub Pages / Static Hosting:** Set `VITE_CONTACT_ENDPOINT` (e.g., Formspree endpoint) as a build-time variable in GitHub Actions.
- **Launch Readiness & Credits:** Review [LAUNCH_CHECKLIST.md](file:///d:/United_Coffee/LAUNCH_CHECKLIST.md) and [CREDITS.md](file:///d:/United_Coffee/CREDITS.md).
