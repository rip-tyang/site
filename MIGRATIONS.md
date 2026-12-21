# Personal Website Modernization & Migration Plan

This document captures the audit of the current legacy stack, two recommended modern static alternatives that preserve the site's core experience and AWS Amplify hosting, and a step-by-step migration plan.

---

## 1. Current Stack Audit

| Layer | Current Implementation | Pain Points / Technical Debt |
|---|---|---|
| **Build & Dev** | `gulp@4.0.0`, `webpack@2.4.1`, `webpack-dev-server@2.4.5`, `webpack-manifest-plugin@1.1.0`, `natives@1.1.6` | EOL toolchain from 2016–2017; Webpack 2's MD4 hashing and Gulp shims break on modern Node LTS/Current versions. |
| **JavaScript** | `coffee-script@1.12.5` (~2,200 LOC across 19 files), `domready@1.0.8`, `coffeelint.json` | Unmaintained language ecosystem, no type checking, custom lint rules. |
| **Polyfills** | `src/coffee/_polyfill.coffee` (177 LOC) | IE8 shims (`attachEvent`, `innerText` → `textContent`, vendor-prefixed `requestAnimationFrame`) that are no longer needed in modern browsers. |
| **Testing** | `mocha@3.3.0`, `chai@3.5.0`, `gulp-mocha@4.3.1` (`src/coffee/test/util.coffee`) | Outdated test runner tied to Gulp and CoffeeScript 1. |
| **Styling** | `stylus@0.54.5`, `nib@1.1.2` (~416 LOC across 5 files) | Nib only existed for legacy vendor prefixes/resets. `ColorSwitch` dynamically injects a `<style id="colorSheet">` tag with `!important` overrides. Minor latent issues: typo `fong-weight: bold` in `_nav.styl`, overuse of `will-change`. |
| **Templates & Data** | `pug@2.0.0-beta6` (`index.pug`, `404.pug`, `_default.pug`, `_mixins.pug`) + `src/pug/data.coffee` | Beta template engine from 2016 used solely to render two static HTML pages. |
| **External & Misc** | Font Awesome 4.5 (`maxcdn.bootstrapcdn.com`), Google Fonts v1, `crossdomain.xml` (Flash), `browserconfig.xml` (IE11), `maximum-scale=1.0` viewport | Legacy CDN dependency for 7 icons, obsolete browser metadata, and `maximum-scale=1.0` blocks pinch-zoom accessibility. |
| **Hosting** | AWS Amplify (`amplify.yml`) + obsolete `npm run deploy` (`ssh`/`scp`) script in `package.json` | `amplify.yml` runs `npm ci` → `npm run build` and publishes `dist/`. |

---

## 2. Core Invariants (Must Stay Identical)

Any upgrade should preserve the soul and public contract of the site:
- **Visual design & layout:** Fixed 400px sidebar + scrollable project showcase (responsive collapse at `<= 900px`), typography (`Open Sans` + `Inconsolata`), frame SVGs, and hover transitions.
- **Interactive features:**
  - Corner click random color switcher synced with URL hash (`#color=...`).
  - Subtitle letter-shuffle animation triggered on corner click.
  - 6 interactive Canvas 2D sidebar effects (`Snow`, `Tetris`, `GameOfLife`, `RandomWalk`, `Snake`, `ThreeBody`) controlled by logo clicks and synced with URL hash (`#game=...`).
  - Interactive 404 page (`404.html`) with the 40×160 toggling checkbox matrix.
  - Console ASCII banner (`_banner.coffee`).
- **Existing URLs:**
  - `/` (`dist/index.html`) and `/404.html` (`dist/404.html`)
  - `/projects/*` (`iCode`, `oh-my-dear-js`, `amazon-movie-review-vis`, `one-div-philographics`, `hci-tmp`)
  - `/assets/data/resume.pdf`, `/favicon.png`, `/robots.txt`, `/humans.txt`, `/keybase.txt`
- **AWS Amplify compatibility:** Keep `amplify.yml` unchanged:
  - `npm ci`
  - `npm run build`
  - Static output in `dist/`

---

## 3. Architecture Options

Both options avoid heavy runtime UI frameworks (no React/Vue/Next.js) and output pure static HTML/CSS/JS to `dist/`.

### Option A (Recommended): Astro + TypeScript + Modern CSS

Astro uses Vite under the hood and ships **zero framework JS** to the browser, making it a direct modern replacement for Pug + Gulp + Webpack.

**Pros:**
- First-class static templating (`index.astro`, `404.astro`, `Layout.astro`) with clean inline SVG imports (`logo.svg`, `frame.svg`, `corner.svg`, social icons).
- Typed project data (`src/data/projects.ts`) checked at build time.
- Built-in `<Image />` optimization: store one high-res screenshot per project and let Astro generate `1x`/`2x` WebP/AVIF automatically (eliminating manual `.png`, `@2.png`, `@@.png` workflows).
- Outputs `dist/index.html` and `dist/404.html` natively.

**Cons:**
- Introduces `.astro` component syntax (lightweight, HTML-like, but one extra concept compared to plain HTML).

**Target Structure:**
```text
.
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── public/
│   ├── projects/               # Existing static sub-projects untouched
│   ├── assets/data/resume.pdf
│   ├── favicon.png
│   ├── humans.txt
│   ├── keybase.txt
│   └── robots.txt
└── src/
    ├── assets/images/          # High-res project screenshots + corner_bg.png
    ├── assets/svg/             # logo.svg, blank.svg, corner.svg, frame.svg, social icons
    ├── data/projects.ts        # Typed replacement for src/pug/data.coffee
    ├── layouts/BaseLayout.astro
    ├── pages/
    │   ├── index.astro
    │   └── 404.astro
    ├── styles/
    │   ├── base.css            # Reset, CSS custom properties, color utility classes
    │   ├── nav.css
    │   ├── main-frame.css
    │   └── 404.css
    └── scripts/
        ├── main.ts
        ├── 404.ts
        ├── banner.ts
        ├── color-switch.ts
        ├── hashtag-manager.ts
        ├── letter-shuffle.ts
        ├── perlin.ts
        ├── util.ts
        ├── vector2.ts
        ├── effects/
        │   ├── base.ts
        │   ├── generator.ts
        │   ├── game-of-life.ts
        │   ├── random-walk.ts
        │   ├── snake.ts
        │   ├── snow.ts
        │   ├── tetris.ts
        │   └── three-body.ts
        └── __tests__/util.test.ts
```

**Key Config (`astro.config.mjs`):**
- `output: 'static'` (default)
- `outDir: './dist'` (default)
- `build: { format: 'file' }` (ensures `404.astro` builds to `dist/404.html`)

---

### Option B (Ultra-Minimal): Plain Vite + TypeScript + Modern CSS

Uses Vite directly as a multi-page static bundler with minimal dependencies.

**Pros:**
- Smallest possible dependency footprint (`vite`, `typescript`, `vitest`, plus an optional lightweight HTML template plugin like `vite-plugin-handlebars` or a small custom Vite `transformIndexHtml` plugin).
- Pure HTML/CSS/TS with zero framework-specific file extensions.

**Cons:**
- No built-in HTML templating or image pipeline out of the box (you either wire a small Vite plugin for `projects.json` + SVG includes, or continue managing `1x`/`2x` images manually).

**Target Structure:**
```text
.
├── index.html
├── 404.html
├── vite.config.ts
├── package.json
├── tsconfig.json
├── public/
│   ├── projects/               # Existing static sub-projects untouched
│   ├── assets/data/resume.pdf
│   ├── favicon.png
│   ├── humans.txt
│   ├── keybase.txt
│   └── robots.txt
└── src/
    ├── data/projects.json
    ├── assets/images/
    ├── styles/
    └── scripts/                # Same TS structure as Option A
```

**Key Config (`vite.config.ts`):**
- `build.outDir: 'dist'` (default)
- `build.rollupOptions.input`: `{ main: 'index.html', notFound: '404.html' }`

---

## 4. Shared Modernization Upgrades (Applies to Both Options)

1. **CSS Custom Properties instead of `<style>` tag injection**
   - Replace `ColorSwitch#updateSheet` (which writes `!important` rules into `<style id="colorSheet">`) with CSS variables on `:root`:
     ```css
     :root {
       --main-color: #BE3455;
       --secondary-color: color-mix(in srgb, var(--main-color) 80%, transparent);
     }
     ```
   - `ColorSwitch` updates colors in one line:
     ```ts
     document.documentElement.style.setProperty('--main-color', hex);
     ```
   - Replace Stylus/Nib with standard CSS (native nesting, minimal reset, `scrollbar-color` alongside `::-webkit-scrollbar`).
   - Fix `fong-weight: bold` → `font-weight: bold` and remove redundant `will-change` declarations.

2. **CoffeeScript → TypeScript (ESM)**
   - Port all `src/coffee/*.coffee` modules to strict ES modules (`src/scripts/*.ts`).
   - Delete `_polyfill.coffee`; extract only a tiny ~15-line `requestInterval` / `clearRequestInterval` helper using native `requestAnimationFrame` / `cancelAnimationFrame`.
   - Remove `domready` (`<script type="module">` is deferred by default).
   - Migrate `src/coffee/test/util.coffee` from Mocha 3 / Chai 3 to **Vitest** (`npm test`).

3. **Icons, Fonts, & HTML Hygiene**
   - Replace Font Awesome 4.5 (`maxcdn.bootstrapcdn.com`) with 7 inline SVGs for the social links (zero external CDN requests, no icon-font FOUT).
   - Upgrade Google Fonts URL to CSS2 with `display=swap`.
   - Remove `maximum-scale=1.0` from `<meta name="viewport">`.
   - Add `loading="lazy" decoding="async"` to project showcase images below the first card.
   - Remove obsolete `crossdomain.xml` and `browserconfig.xml`.

4. **Package Scripts**
   ```json
   {
     "engines": { "node": ">=20" },
     "scripts": {
       "dev": "astro dev",
       "build": "astro build",
       "preview": "astro preview",
       "test": "vitest run",
       "typecheck": "astro check && tsc --noEmit"
     }
   }
   ```
   *(For Option B, swap `astro` commands for `vite`, `vite build`, `vite preview`, and `tsc --noEmit`.)*
   Remove the legacy `ssh`/`scp` `deploy` script since AWS Amplify deploys on push.

---

## 5. Step-by-Step Migration Plan

### Phase 1 — Branch & Baseline
1. Create a migration branch (e.g. `git checkout -b modernize-stack`).
2. Capture reference screenshots of desktop (`1440×900`) and mobile (`390×844`) views of `/` and `/404.html` (plus a few sidebar canvas effects and color states) to verify visual parity later.

### Phase 2 — Scaffold New Toolchain
1. Move static passthrough directories/files into `public/`:
   - `projects/` → `public/projects/`
   - `src/assets/data/resume.pdf` → `public/assets/data/resume.pdf`
   - `src/miscellaneous/{favicon.png,humans.txt,keybase.txt,robots.txt}` → `public/`
2. Initialize chosen stack (**Option A: Astro** or **Option B: Vite**) + `typescript` + `vitest` in `package.json`, and generate a fresh `package-lock.json`.
3. Verify `npm run build` produces `dist/` cleanly.

### Phase 3 — Port Data, Templates, and CSS
1. Convert `src/pug/data.coffee` → `src/data/projects.ts` (or `projects.json`) with a strict `Project` interface.
2. Convert `src/stylus/*.styl` → `src/styles/*.css` using `--main-color` / `--secondary-color` custom properties and native CSS nesting.
3. Port `src/pug/template/_default.pug`, `src/pug/index.pug`, and `src/pug/404.pug` into Astro layouts/pages (or Vite HTML + template plugin), replacing Font Awesome 4.5 with inline SVGs.
4. Confirm `/` and `/404.html` match the reference screenshots visually.

### Phase 4 — Port CoffeeScript to TypeScript
Port in dependency order, running `npm run typecheck` and `npm test` at each step:
1. Core utilities: `_util.coffee` → `util.ts`, `_vector2.coffee` → `vector2.ts`, `_perlin.coffee` → `perlin.ts`, plus `requestInterval` helper (replacing `_polyfill.coffee`).
2. Port `src/coffee/test/util.coffee` → `src/scripts/__tests__/util.test.ts` on Vitest and verify all tests pass.
3. UI controllers: `_banner.coffee`, `_hashtag_manager.coffee`, `_letter_shuffle.coffee`, `_color_switch.coffee` (simplified to CSS variable updates).
4. Canvas effects: `_aside_effect.coffee` → `effects/base.ts`, then `snow.ts`, `random-walk.ts`, `game-of-life.ts`, `snake.ts`, `tetris.ts`, `three-body.ts`, and `generator.ts`.
5. Entry points: `main.ts` and `404.ts`.

### Phase 5 — Cleanup & Verification
1. Remove legacy files:
   - `gulpfile.coffee`, `webpack.config.coffee`, `proxy.coffee`, `coffeelint.json`
   - `src/coffee/`, `src/pug/`, `src/stylus/`, `src/miscellaneous/`
   - Legacy `crossdomain.xml` and `browserconfig.xml`
2. Run full local verification:
   - `npm ci` (verifies clean lockfile install matching Amplify `preBuild`)
   - `npm run typecheck && npm test && npm run build`
   - `npm run preview` and manually test:
     - Project links, external links, `/assets/data/resume.pdf`
     - Legacy sub-projects (`/projects/iCode`, `/projects/oh-my-dear-js`, `/projects/amazon-movie-review-vis`, `/projects/one-div-philographics`, `/projects/hci-tmp`)
     - Corner click (color switch + subtitle shuffle + `#color=` hash persistence on reload)
     - Logo clicks (pause/play + cycle through all 6 canvas effects + `#game=` hash persistence)
     - `/404.html` checkbox animation
     - Desktop & mobile responsive layouts

### Phase 6 — AWS Amplify Deploy Check
1. Confirm the Amplify Console build image uses **Node 20 LTS or newer** (Astro 5 / Vite 6 require Node 20.19+ or 22+; update under *App settings → Build settings → Build image settings* if needed).
2. Confirm `amplify.yml` requires **no changes** (`npm ci` → `npm run build` → `dist/**/*`).
3. Push the branch and test via an Amplify preview build (or merge to `master`) and verify live routes and `/404.html`.
