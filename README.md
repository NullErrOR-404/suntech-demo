<p align="center">
  <img src="public/assets/suntech-logo.png" alt="The SunTech Group — Sun Tech Trading Co. W.L.L." width="220" />
</p>

<h1 align="center">Sun Tech Trading Co. W.L.L. — B2B Hardware &amp; Tools Catalog Demo</h1>

<p align="center">
  Interactive, client-presentable B2B product catalog, multi-SKU inquiry experience, and local Demo Admin console for <strong>Sun Tech Trading Co. W.L.L.</strong> (Doha, Qatar).
</p>

<p align="center">
  <strong>Live Demo:</strong> <a href="https://stdemo.mhdbuilds-ai.workers.dev">https://stdemo.mhdbuilds-ai.workers.dev</a>
</p>

---

## Overview

Built around a **Precision Swiss Industrial Catalog** visual system harmonized directly to the supplied `suntech-logo.png` palette (`#CD3B33` rising-sun red and `#3A3892` cobalt-indigo), this single-page web application showcases real product families parsed deterministically from supplied Excel specification workbooks paired with their corresponding client product photography.

### Key Capabilities

- **Fluid Edge-to-Edge Responsive Storefront:** Full-viewport adaptive layouts scaling cleanly from `390px` mobile phones and `768px` tablets through `1600px+` widescreen desktops with zero horizontal overflow.
- **20 Excel-Grounded Product Families (137 Variants):** Organized into 5 balanced categories — *Allen Keys & Sets*, *Cutting Tools*, *Bending Tools*, *Punches & Hand Tools*, and *Clamps, Vices & Workshop*.
- **Live SKU & Product Quick-Finder:** Instant search across product names, SKU codes (e.g. `351L-18`, `414-08`, `375BL-0`), and sizes from both the Home hero and `/products`.
- **Deep-Linked Quick-View Specification Modal (`/products/:slug`):** Inspect full variant dimension tables or engineering datasheets, select specific SKU rows, and view transparent inline notes where source workbook units or duplicate codes await confirmation.
- **Persistent Global Inquiry Drawer:** Collect multiple SKUs across product families, specify buyer-requested quantities (without implying live stock), validate buyer details, and generate a local-only demo confirmation summary with **Copy Summary** and **Print Summary** actions.
- **Directly Navigable Demo Admin (`/admin`):** Accessible from the site header and footer for instant demo review, featuring a visible Demo Access helper, live KPI strip, **Needs Review** Excel anomaly filter, full product & variant editor, 44-image bundled client Media Library picker + compressed local image uploads, `localStorage` persistence across reloads, and confirmed **Reset Sample Data**.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend Framework** | React 19 + TypeScript 5 |
| **Build & Bundler** | Vite 6 + `@tailwindcss/vite` |
| **Styling System** | Tailwind CSS v4 (`IBM Plex Sans` + `IBM Plex Mono`, logo-sampled design tokens) |
| **Routing** | React Router v7 (lazy-loaded `/admin` chunk, SPA deep-linking) |
| **Icons** | Lucide React |
| **Data Pipeline** | Python 3.12 + `openpyxl` (`scripts/build_seed_data.py` -> `src/data/seedCatalog.json`) |
| **Testing** | Vitest + React Testing Library + jsdom |
| **Deployment** | Cloudflare Workers Static Assets (`wrangler.jsonc`, SPA routing + logs/traces observability) |

---

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Home — hero with live SKU finder, 2×2 real product photography plate, 5 category shortcuts, featured families, Doha context, and inquiry workflow |
| `/products` | Interactive catalog — search by name/SKU/size, 5 category filters, sort controls, mobile filter drawer |
| `/products/:slug` | Deep-linked Quick-View Product Modal with selectable variant table/datasheet and inquiry actions |
| `/about` | Grounded Sun Tech Trading Co. W.L.L. company overview and demo scope |
| `/contact` | Doha, Qatar context (`P.O. Box 33115` marked from legacy catalog to confirm), demo contact placeholders, and local-only general inquiry form |
| `/privacy` & `/terms` | Concise demo-notice placeholder pages |
| `/admin` | Client-demo catalog manager with CRUD, duplicate/hide/archive, Needs Review audit queue, and localStorage persistence |

---

## Demo Admin Access (Client Demo Only)

> **Notice:** `/admin` uses a client-side demo gate backed by browser `sessionStorage` / `localStorage`. It is for presentation only and is **not** production authentication or a multi-user backend database.

- **Route:** `/admin` (also reachable via the **Demo Admin** button in the header and footer)
- **Email:** `admin@suntech-demo.local`
- **Password:** `SunTechDemo2026!`
- A one-click **Fill demo credentials** helper is provided on the `/admin` sign-in card.

---

## Data Fidelity & Grounding

- **No fabricated commercial claims:** Zero invented pricing, stock levels, delivery promises, certifications, ratings, founding dates, or contact numbers.
- **Preserved source anomalies:** Imperfections present in the raw client Excel sheets (such as duplicate codes `351-3` and `351-5` in `Allen Key Metric.xlsx`, `"25L / minits"` in `Barrel Rotary Pump.xlsx`, `"ode"` header typo in `American Styles G-Clamp.xlsx`, blank `Cap` on `357-08` in `Bolt Cutter.xlsx`, inconsistent inch marks in `Bar Bending Key.xlsx`, and unstated length/capacity units) are preserved faithfully with subtle inline buyer cues and surfaced in `/admin`'s **Needs Review** filter.
- **Zero external form transmission:** Submitting the Inquiry Drawer or Contact form generates a local browser confirmation only — no email is sent and no data leaves the user's browser.

---

## Local Development & Deployment

### Prerequisites
- Node.js 20+ and `pnpm`

### Install & Run Locally
```bash
pnpm install
pnpm dev
```

### Verify (Tests, Typecheck, Production Build)
```bash
pnpm test
pnpm typecheck
pnpm build
```

### Deploy to Cloudflare Workers (`stdemo.mhdbuilds-ai.workers.dev`)
```bash
pnpm exec wrangler login
pnpm deploy
```
