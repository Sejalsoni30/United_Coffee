# UNITED COFFEE — Launch Checklist

Every empty (`[ ]`) business field from your brief has been cleanly hidden in the UI and omitted from structured data. Fill these in `src/data/content.js` when ready to launch:

## 1. Business Details (`src/data/content.js` -> `BUSINESS`)
- [ ] **Business type** (`businessType`): specify e.g. `"Café & Roastery"`, `"Specialty Roastery"`, or `"Online Coffee Store"`
- [ ] **Email** (`email`): public contact email address
- [ ] **Phone / WhatsApp** (`phone`, `whatsapp`): contact number and WhatsApp ordering number
- [ ] **Address** (`address`): physical street address (also enables `CafeOrCoffeeShop` address in JSON-LD)
- [ ] **Opening hours** (`openingHours`): e.g. `"Mo-Su 07:30-20:00"`
- [ ] **Google Maps link** (`googleMapsUrl`): direct maps URL for Directions button
- [ ] **Social links** (`socials.instagram`, `socials.facebook`, `socials.x`)
- [ ] **Domain** (`domain`): production domain (also update absolute URLs in `public/sitemap.xml` and `public/robots.txt`)

## 2. Products, Menu Prices & Story (`src/data/content.js`)
- [ ] **Currency & drink prices** (`BUSINESS.currency`, `BREW_EXPERIENCE.drinks[].price`, `BUSINESS.orderingUrl`): enables prices and "Order" button in *Create Your Perfect Cup*
- [ ] **Real products** (`COLLECTION.products`): populate `{ id, name, roast, origin, tastingNotes, weight, price, orderUrl }` to reveal the *Signature Collection* section
- [ ] **Real origins** (`ORIGINS.countries`): verify or replace the default 6 showcase origins (`Ethiopia`, `Colombia`, `Brazil`, `Guatemala`, `India`, `Indonesia`) with your exact sourced lots
- [ ] **Real brand story** (`STORY.paragraphs`): add your authentic story paragraphs to the light cream *Our Story* section
- [ ] **Real customer reviews** (`TESTIMONIALS.reviews`): add permissioned customer quotes (`{ id, name, role, quote }`) to reveal the *Customer Experience* section

## 3. Optional Pre-Rendered Fluid & Studio Assets
- [ ] **Blender liquid splash renders (optional):** Currently powered by real-time GLSL liquid shaders (`CoffeeShaders.js`). To layer Blender fluid renders on the Hero, place:
  - Transparent VP9 `.webm` at `public/media/hero-splash.webm` -> set `BUSINESS.mediaOverrides.heroSplashWebm`
  - Transparent HEVC `.mov` (Safari fallback) at `public/media/hero-splash.mov` -> set `BUSINESS.mediaOverrides.heroSplashMovSafari`
- [ ] **Studio photography (optional):** Replace `src/assets/gallery/gal-1.jpg`..`gal-6.jpg` and `public/og-image.jpg` with real café/roastery photography if desired.

## 4. Environment Variables & Deployment
- [ ] Configure `RESEND_API_KEY` + `CONTACT_TO_EMAIL` (or `CONTACT_WEBHOOK_URL`) in Vercel/Netlify environment variables for `/api/contact`.
- [ ] Confirm deployment target and connect custom domain.
