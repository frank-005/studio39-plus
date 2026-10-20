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

## Production deployment

Pushing to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`. It installs the locked dependencies, runs `npm run deploy` (which runs the `predeploy` production build), and publishes `dist/` to the `gh-pages` branch. Configure GitHub Pages to serve from the root of that branch. The custom domain is configured by `CNAME` and `public/CNAME`; its DNS records must point to GitHub Pages.

The production build uses the configured Formspree form ID by default. To override it, provide `VITE_FORMSPREE_FORM_ID` in the build environment. Google Analytics remains disabled unless `VITE_GA_MEASUREMENT_ID` is provided at build time. Any local `.env` files are ignored by Git; `.env.example` is safe to commit.

## Google Analytics 4

Create a GA4 web data stream in Google Analytics, copy its Measurement ID, and add it to `.env.local` as `VITE_GA_MEASUREMENT_ID`. The gtag script is only loaded when that environment variable exists.

The implementation tracks page views, React route changes, contact form submissions, WhatsApp clicks, email clicks, phone clicks, and contact-form PDF/image upload attempts.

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
