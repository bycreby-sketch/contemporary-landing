# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-page landing site for a contemporary womenswear brand aimed at women in their 30s. Plain static HTML/CSS/JS: no framework, no build step, no package.json, no tests. Brand name is still the placeholder `BRAND`; the photos carry the BYCREBY logo, but the final name hasn't been decided yet.

Design references: the "FORME" mockup (warm beige palette, rounded card sections, thin serif logo, short uppercase copy) and an Apple-style design guide (UI recedes behind photography, one accent color, alternating section backgrounds instead of borders, `scale(0.95)` on press, product shadow only on product photos). Keep changes consistent with that language.

## Commands

- Preview: open `index.html` directly, or serve the folder on any static server (Python is not installed on this machine; Node is). Example: `npx serve .`
- Deploy (Vercel CLI, logged in, team scope `is-9ed6`):
  `vercel deploy --prod --yes --project contemporary-landing`
  The folder name contains Korean characters and a comma, so `--project` must always be passed explicitly. Production URL: https://contemporary-landing.vercel.app
- JS syntax check: `node --check script.js`

## Architecture

- `index.html` holds all markup. Sections in order: header → hero → collection (`#collection`) → philosophy (`#about`, dark) → signature product (`#product`) → lookbook (`#lookbook`) → newsletter → footer (`#contact`).
- `styles.css`: design tokens live in `:root` (colors `--ivory`/`--sand`/`--ink`, the single accent `--accent` #6E1F24, radii, `--section` spacing). Responsive breakpoints are at 1024/768/480px. A "Photo crops" block at the end sets per-slot `object-position` so faces survive cropping of the 4:5 portrait photos.
- `script.js`: one IIFE wires all interactions by element IDs/classes from `index.html` (`#mainImage`, `.thumb[data-index]`, `.swatch[data-name][data-thumb]`, `.acc-item`, `#qtyMinus/#qtyPlus`, `#cartCount`, `#subscribeForm`, `#menuToggle`, `.reveal`). Renaming any of these hooks in HTML requires the matching change in JS. The `.js` class on `<html>` gates the scroll-reveal hidden state, so content stays visible without JS.

### Chatbot widget (`chatbot.js` / `chatbot.css`)

Self-contained: the JS injects its own markup into `<body>`, and the CSS reuses the `:root` tokens from `styles.css` (so it must load after it). Answers come from `getReply(text) → Promise<string>`, currently a keyword-scored lookup over the `KB` array plus a height-based `sizeAdvice` rule. All answers are invented placeholders. To connect a real AI backend, replace only the body of `getReply`; the UI already awaits it and shows a typing indicator and an error message. Message text is always set via `textContent`, so never switch it to `innerHTML`. `window.BrandChatbot` exposes `getReply/open/close` for headless tests.

### Image slot convention

Images are referenced by fixed filenames in `images/` (`hero.jpg`, `collection-1..3.jpg`, `product-1..3.jpg`, `look-1..3.jpg`; see `images/README.md`). Every image sits inside a `.ph` container whose `data-label` is shown by CSS `::before`, and the `<img>` has `onerror="this.remove()"`. A missing file therefore degrades to a labeled beige placeholder instead of a broken image. Keep this pattern for any new image.

Product thumbnails are wired to `images/product-${index+1}.jpg` in `script.js`, so the number of `.thumb` buttons must match the number of `product-N.jpg` files. Color swatches switch the photo by clicking the thumbnail named in `data-thumb`.

## Content still placeholder

Prices, product and material copy, footer business info (`000-00-00000`), `@brand_official`, and the `BRAND` name (title, header logo, footer logo, copyright) were invented and need real values.
