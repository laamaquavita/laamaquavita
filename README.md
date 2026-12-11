# LAAM AQUA VITA — Official Static Website

**Pure Water. Better Life.**
Static, multi-page HTML/CSS/TypeScript website for **LAAM AQUA VITA** (Aliakbar Building, Vadakkevila P.O, Pallimukku, Kollam, Kerala), built with Vite and designed for GitHub Pages hosting.

---

## 1. Site Map

| Route | File | Purpose |
| :--- | :--- | :--- |
| `/` | `index.html` | Home page (Hero, About, Services, Product Categories, Purification Process, 4-Step Process, FAQ, Contact & WhatsApp Enquiry) |
| `/products/` | `products/index.html` | Overview of all product categories & spares |
| `/water-filters/` | `water-filters/index.html` | Iron removal filters, water softeners, turbidity removal |
| `/water-purifiers/` | `water-purifiers/index.html` | Domestic Prolife & Matrix water purifiers |
| `/ro-plants/` | `ro-plants/index.html` | Commercial RO plants (25 LPH, 50 LPH, 100 LPH) |
| `/water-treatment-plants/` | `water-treatment-plants/index.html` | Commercial & industrial water treatment plants |
| `/services/` | `services/index.html` | Domestic/commercial/industrial service, installation, repair, AMC, filter/membrane replacement & spares |
| `/about/` | `about/index.html` | Business background and Pallimukku, Kollam location |
| `/contact/` | `contact/index.html` | Phone, WhatsApp, email, hours, Google Maps link & WhatsApp enquiry form |
| `/privacy-policy/` | `privacy-policy/index.html` | Static privacy & WhatsApp enquiry notice |
| `/404.html` | `404.html` | Custom 404 page for GitHub Pages |

---

## 2. Editing Contact Info, URLs & Placeholders

All business configuration lives in a single file: **`src/config/site.config.ts`**.
Changes made there are applied at build time across every HTML page, JSON-LD schema, `sitemap.xml`, and `robots.txt`.

### Client Placeholders to Complete Later

1. **Final Domain / Site URL (`siteUrl`)**
   Edit `siteUrl` in `src/config/site.config.ts` (for example `https://laamaquavita.com` or `https://username.github.io/repo-name`).
2. **Logo & Product Photos (`public/assets/images/`)**
   - Replace `public/assets/images/laam-aqua-vita-logo.png` to swap the logo globally.
   - Replace `hero-pure-water.jpg`, `about-kitchen-faucet.jpg`, `category-home-purifier.jpg`, `category-commercial-ro.jpg`, `category-industrial-plant.jpg`, or `process-technician.jpg` in `public/assets/images/` (or update paths in `siteConfig.mediaSlots`).
3. **Google Maps Link (`map.googleMapsUrl`)**
   Paste the exact Google Maps pin share link for Aliakbar Building, Pallimukku, Kollam into `siteConfig.map.googleMapsUrl`.
4. **Social Media Links (`social`)**
   Add `facebook`, `instagram`, or `youtube` URLs in `siteConfig.social`. Empty links stay hidden automatically.
5. **Project Gallery & Customer Reviews (`placeholders.showGallery` / `placeholders.showReviews`)**
   Both sections stay hidden until you set `showGallery: true` / `showReviews: true` and add real photos/reviews in `siteConfig.placeholders`.
6. **Product Specifications, Prices, Certifications & Years of Experience**
   - Add confirmed specifications/pricing tables on `/water-filters/`, `/water-purifiers/`, `/ro-plants/`, and `/water-treatment-plants/`.
   - Fill `placeholders.yearsOfExperience` and `placeholders.certifications` in `src/config/site.config.ts` once verified.

---

## 3. Local Development & Testing

```bash
npm install
npm run dev          # Local development server on http://localhost:3000
npm run lint         # TypeScript type-check
npx tsx --test src/utils/*.test.ts  # Run pure logic unit tests
npm run build        # Build static output into ./dist
npm run preview      # Preview production build locally
```

---

## 4. Deploying to GitHub Pages

1. Push this repository to GitHub with `main` as your default branch.
2. In GitHub: go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) automatically installs dependencies (`npm install --no-audit --no-fund --legacy-peer-deps`), reads the repository `base_path` from `actions/configure-pages`, runs `npm run build`, and deploys `./dist`.
4. **Using a custom domain**: Add your custom domain in **Settings → Pages → Custom domain**, enable **Enforce HTTPS**, and update `siteUrl` in `src/config/site.config.ts` to match your domain.

---

## 5. Security & What GitHub Pages Cannot Provide

### Protections Implemented in Code
- Pure static HTML/CSS/TypeScript with no backend, database, API keys, or secrets.
- Self-hosted fonts (`Cormorant Garamond` and `Manrope` bundled locally via `@fontsource`) and inline SVG icons — zero third-party font/icon CDNs.
- Strict `<meta http-equiv="Content-Security-Policy">` limiting scripts, styles, fonts, images, and form actions.
- Strict `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- `rel="noopener noreferrer"` on all external links.
- Input validation, length limits, and control-character sanitization on all enquiry form fields; no `eval` and no `innerHTML` with user input.

### Protections GitHub Pages **Cannot** Provide
Because GitHub Pages serves static files without configurable server response headers, the following protections cannot be enforced on GitHub Pages alone (they require a reverse proxy/CDN such as Cloudflare in front of your custom domain):
1. **HTTP Security Headers** (`X-Frame-Options`, `Strict-Transport-Security` with custom preload, `X-Content-Type-Options: nosniff`, `Permissions-Policy`).
2. **CSP `frame-ancestors` directive** — browsers ignore `frame-ancestors` inside `<meta>` tags; it must be delivered as an HTTP header.
3. **Server-Side Form Submission & Rate Limiting** — static sites have no server endpoint; enquiries are composed client-side for WhatsApp rather than stored or emailed directly by a server.
