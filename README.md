# Cheffest — Fast Food & Grill

A responsive, single-page static website for **Cheffest**, a burger, sandwich and taco brand. Rebuilt from the ground up with plain HTML, CSS and JavaScript (no frameworks, no build step, no dependencies).

**Live site:** <https://esraagomaa200.github.io/cheffest/>

---

## What's inside

| Section | What it does |
| --- | --- |
| Header | Sticky glass header, scroll-spy navigation, menu-search shortcut, cart button with live badge, mobile slide-down menu |
| Hero | Optimized burger photo (two sizes: desktop `Background.jpg`, small screens `Background-960.jpg`), headline CTA |
| Why Cheffest | Three feature cards (inline SVG icons) |
| Our Story | Kitchen photo with play button (opens a "video coming soon" dialog) and a working **Read More / Read Less** toggle |
| Menu | Six dishes with real names, prices and descriptions; filter chips (All, Burgers, Sandwiches, Tacos) combine with live search, dish count and a friendly empty state |
| Stats | 2M+ customers, 98% satisfaction, 20+ branches, 100+ team members |
| Franchise | Yellow call-to-action card that jumps to the newsletter email field |
| Newsletter | Email validation with clear error / success messages |
| Restaurants | "Find The Nearest Cheffest" opens a map-preview dialog |
| Footer | Brand blurb, product filter shortcuts, explore links, payment logos |
| Cart drawer | Add dishes, increase / decrease quantity, remove items, clear cart, subtotal, checkout notice; the cart persists in `localStorage` (`cheffest_cart_v1`) |

## What is real and what is a demo

This is a static portfolio piece, so nothing is pretend-connected to a backend:

- **Works for real:** menu filtering and search, cart contents (saved in your browser only), dialogs, mobile navigation, scroll-spy, read-more, newsletter validation.
- **Demo only:** checkout (no order is placed or payment taken), newsletter (no email is sent or stored), kitchen video (coming soon), branch locator (shows a map preview). Each of these tells you so in the UI.

## Responsive design

Checked at 1440, 1280, 1024, 900, 768, 600, 390 and 320 px wide with zero horizontal overflow.

- **> 980 px** — three-column feature cards, side-by-side story and restaurant/map sections, four-column footer, franchise burger illustration.
- **≤ 980 px** — two-column dish grid, two-column footer, franchise text only.
- **≤ 900 px** — desktop nav becomes the mobile menu (closes on link tap, outside tap, `Esc`, or resize to desktop).
- **≤ 760 px** — search moves under the filter chips, softer section spacing.
- **≤ 720 px** — stats panel becomes 2 × 2.
- **≤ 620 px** — single-column dish list.
- **≤ 520 px** — single-column footer, full-width newsletter button on very small screens.
- Cart drawer becomes full-width on phones; dialogs stay inside the viewport with scrollable content.

## Quality details

- Semantic landmarks, skip link, labelled controls, visible focus states, `aria-expanded` / `aria-pressed` / `aria-live` where relevant.
- Native `<dialog>` modals (focus trapping and `Esc` come from the browser).
- Respects `prefers-reduced-motion`.
- Inline SVG icon sprite — no Font Awesome or other icon CDN.
- Lazy-loaded images with explicit `width`/`height` (no layout shift); the hero photo was cut from a 1.4 MB PNG to a 126 KB JPEG (plus a 68 KB mobile version).
- `localStorage` cart data is validated on load (unknown IDs dropped, quantities clamped to 1–99); a broken or blocked storage simply starts with an empty cart.

## Files

```
cheffest/
├── index.html              markup + inline SVG sprite
├── main.css                design tokens, layout, components, breakpoints
├── main.js                 navigation, filter/search, cart, dialogs, newsletter, scroll effects
├── README.md
└── images/
    ├── Background.jpg          hero (desktop)
    ├── Background-960.jpg      hero (mobile / small tablets)
    ├── Logo.png                favicon + header/footer logo
    ├── Video.png               kitchen photo (story section)
    ├── MAP.png                 map preview
    ├── Mastercard.png / Visa.png / Group.png   payment marks
    └── ...                     six dish cut-outs
```

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
# Python 3
python -m http.server 8000
# → http://localhost:8000
```

## Deploy

The site is hosted on GitHub Pages from the `main` branch (root folder) of this repository. To update it, push a new commit to `main`.

## Notes

- Prices, stats and branch numbers are the sample figures used for this fictional brand concept.
- Menu categories match the actual dishes (burgers, sandwiches, tacos) instead of the earlier bakery-style categories, and the original placeholder text and typos were replaced with real copy.
- The social icons in the footer are decorative — no social accounts were invented for the brand.
- Unused legacy image exports (old PNG hero, white icon exports, extra cart/search icons) were removed from this build to keep the page light.

## Credits

Original Cheffest concept, copy direction and food photography: earlier Cheffest project by Esraa Gomaa (`esraagomaa021/cheffest`). This repository is a responsive redesign and front-end rebuild by Esraa Gomaa, 2026.
