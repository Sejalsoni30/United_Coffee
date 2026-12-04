# UNITED COFFEE

> *"A slow ritual, poured with intent."*

An interactive 3D specialty coffee website built with React, Vite, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Framer Motion, Lenis, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production Build

```bash
npm run build
npm run preview
```

## Editing Content & Business Details

All copy, business fields, menu recipes, coffee origins, product collection items, gallery entries, brand story paragraphs, customer reviews, and optional Blender video fluid URLs are centralized in:

- `src/data/content.js`

Any empty business fields (`""` or `[]`) are automatically omitted from the UI and JSON-LD structured data so no placeholder data is ever displayed.

## Contact Form & Serverless Email

The contact form submits to `/api/contact` (`api/contact.js`), compatible with Vercel Serverless Functions. Configure one of the following environment variable sets (see `.env.example`):

- **Resend:** `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, optional `CONTACT_FROM_EMAIL`
- **Webhook / Formspree:** `CONTACT_WEBHOOK_URL`

## Deploying to Vercel

1. Push the repository or run `npx vercel` from the project root.
2. Add your email environment variables in the Vercel project settings.
3. Attach your custom domain once approved and update `BUSINESS.domain` in `src/data/content.js` along with `public/sitemap.xml`.
