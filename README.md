# E-Commerce Web Application (Phase 1)

University project for **Web Programming (Fall 2026)** — Faculty of Computers and Data Science, Alexandria University.

## Tech Stack & Core Rules
- **Allowed:** Pure `HTML5`, `CSS3`, and Vanilla `JavaScript` only.
- **Not Allowed:** Bootstrap, Tailwind, frameworks, or page builders.
- **Landing Page (`index.html`):** Must match the Figma reference design (`Premium Stays Website Template`) in both **Light & Dark Mode** (exact dimensions, layout, colors, and typography), with adapted text and images for our E-Commerce store.
- **Other Pages:** Free design using the shared `css/variables.css` palette and supporting both **Light & Dark Mode**.

## Figma Reference Specs
- **Frame Size (Width × Height):** `1280px × 4888px`
- **Main Container Width:** `1120px` (Side padding: `80px` | Navbar side padding: `59px`)
- **Footer Size:** `1280px × 276px`
- **Fonts:** Logo: `Playfair Display SC` (`40px`) | Headings: `Playfair Display` (`42px` Hero, `26px` H2) | Body: `Raleway` (`16px`, `line-height: 27px`)
- **Colors (Light):** BG `#F7F7F7` | Text `#1D1D1D` | Card `rgba(29,29,29,0.03)` | Button `#1D1D1D`
- **Colors (Dark):** BG `#23262D` | Text `#FFFFFF` | Card `rgba(255,255,255,0.24)` | Button `#FFFFFF`
- **Accent Color:** `#FFA600`
- **Components:** Banner/Card Radius `10px` | Button Height `42px` (`padding: 8px 16px`)
- **Theme Support:** Light Mode (`data-theme="light"`) & Dark Mode (`data-theme="dark"`)

## Team Roles, Branches & Assigned Files

| # | Member | Role | Branch | Assigned Files |
|---|--------|------|--------|----------------|
| 1 | [Abdelrahman] | Team Leader & Landing Top | `landing-top` | `css/variables.css`, `css/global.css`, `css/landing-top.css`, `js/theme.js`, `index.html` (Top), `README.md` |
| 2 | [Hana] | Landing Page (Bottom) & Footer | `landing-bottom` | `index.html` (Bottom), `css/landing-bottom.css` |
| 3 | [Malak] | Products, Data & Product Images | `products-page` | `js/data.js`, `pages/products.html`, `css/products.css`, `assets/images/prod-*` |
| 4 | [Name] | Product Details Page | `product-details` | `pages/product-details.html`, `css/product-details.css` |
| 5 | [Name] | Cart, Checkout & Navbar Badge | `cart-page` | `pages/cart.html`, `js/cart.js`, `css/cart.css` |
| 6 | [Name] | Auth & Navbar Login State | `auth-page` | `pages/auth.html`, `js/auth.js`, `css/auth.css` |
| 7 | [Name] | About, Landing Assets & QA | `about-and-assets` | `pages/about.html`, `css/about.css`, `assets/images/landing-*`, `assets/icons/` |

## Project Rules (Zero-Conflict Guidelines)
1. **Stay in Your Files:** Never edit another member's files.
2. **Class Naming Prefix:** Prefix your CSS classes with your page name (e.g., `.cart-item`, `.auth-form`, `.products-grid`).
3. **Shared Files (`variables.css`, `global.css`, `theme.js`):** Owned by Member 1 only. Request any changes in the team group.
4. **Image Naming:** Prefix product images with `prod-` (Member 3) and landing images with `landing-` (Member 7).
5. **Navbar & Footer:** Use one unified HTML snippet across all pages once finalized.

## GitHub Desktop Workflow
1. **Start:** Open GitHub Desktop -> Click **Fetch origin** -> Switch `Current branch` to your assigned branch.
2. **Sync Updates (before coding):** Switch to `main` -> **Pull origin** -> Switch back to your branch -> **Branch > Update from main**.
3. **Save & Submit:** Write a clear commit message (e.g., `cart: add quantity controls`) -> **Commit** -> **Push origin** -> **Create Pull Request** (reviewed & merged by Member 1 or 7).
4. **Fallback Rule:** If you see a **Merge Conflict** or Git error, stop immediately and send your file to the Team Leader on the group chat.
