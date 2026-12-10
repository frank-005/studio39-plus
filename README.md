# Studio 39+

A premium architecture studio website built with React, Vite, Tailwind CSS, and Framer Motion. The design direction is minimal, atmospheric, and editorial.

## Run locally

1. Install dependencies:

   npm install

2. Optional: copy `.env.example` to `.env.local` and add your Google Analytics 4 Measurement ID:

   VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX

3. Start the development server:

   npm run dev

4. Open the local URL shown in the terminal to preview the site.

## Measure performance and SEO

Run Lighthouse against the deployed site on mobile, then repeat with `--form-factor=desktop` to check both device profiles:

```sh
npx --yes lighthouse https://studio39ke.com/ --only-categories=performance,seo --form-factor=mobile --output=json --output-path=./lighthouse-mobile.json
npx --yes lighthouse https://studio39ke.com/ --only-categories=performance,seo --form-factor=desktop --output=json --output-path=./lighthouse-desktop.json
```

Open the JSON report and check `categories.performance.score` and `categories.seo.score` (scores range from 0 to 1; multiply by 100 for the percentage). Check `audits.largest-contentful-paint`, `audits.first-contentful-paint`, `audits.total-blocking-time`, and `audits.cumulative-layout-shift` to understand performance beyond the overall score. Compare multiple runs under the same device and network conditions; scores vary between runs. To test local production changes, build and preview with `npm run build` and `npm run preview -- --host 127.0.0.1`, then replace the URL with `http://127.0.0.1:4173/`.

## Production deployment

The production build creates static entry points for the main pages and each published project and service, so GitHub Pages serves direct links instead of returning a 404 for client-side routes.

Pushing to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`. It installs the locked dependencies, runs `npm run deploy` (which runs the `predeploy` production build), and publishes `dist/` to the `gh-pages` branch. Configure GitHub Pages to serve from the root of that branch. The custom domain is configured by `CNAME` and `public/CNAME`; its DNS records must point to GitHub Pages.

The production build uses the configured Formspree form ID by default. To override it, provide `VITE_FORMSPREE_FORM_ID` in the build environment. Google Analytics remains disabled unless `VITE_GA_MEASUREMENT_ID` is provided at build time. Any local `.env` files are ignored by Git; `.env.example` is safe to commit.

## Google Analytics 4

Create a GA4 web data stream in Google Analytics, copy its Measurement ID, and add it to `.env.local` as `VITE_GA_MEASUREMENT_ID`. The gtag script is only loaded when that environment variable exists.

The implementation tracks page views, React route changes, contact form submissions, WhatsApp clicks, email clicks, phone clicks, and contact-form PDF/image upload attempts.

The Lora and Montserrat WOFF2 fonts are self-hosted in `public/fonts/` and their SIL Open Font Licenses are included in `public/fonts/licenses/`.

## Project structure

- `src/`
  - `components/` — reusable UI components
  - `layouts/` — shared page layout components
  - `pages/` — route-based page views
  - `data/` — site content, projects, services, workflow
  - `styles/` — Tailwind CSS entrypoint

## Features

- Responsive architecture-inspired layout
- Smooth page transitions with Framer Motion
- Sticky transparent navigation
- Filterable project gallery
- Minimal editorial styling and premium spacing
