# Neferu — Classic Fashion E-Commerce Web Application (Phase 1)

University project for **Web Programming (Fall 2026)** — Faculty of Computers and Data Science, Alexandria University.

## Tech Stack & Core Rules
- **Allowed:** Pure `HTML5`, `CSS3`, and Vanilla `JavaScript` only.
- **Not Allowed:** Bootstrap, Tailwind, frameworks, or page builders.
- **Landing Page (`index.html`):** Matches the Figma reference design in both **Light & Dark Mode** (`data-theme="light"` / `data-theme="dark"`), adapted for **Neferu** classic menswear, womenswear, and leather bags.
- **Other Pages:** Built using the shared `css/variables.css` palette, unified Navbar/Footer, and full Light & Dark Mode support.

## Figma Reference Specs
- **Frame Size (Width × Height):** `1280px × 4888px`
- **Main Container Width:** `1120px` (Side padding: `80px` | Navbar side padding: `59px`)
- **Footer Size:** `1280px × 276px`
- **Fonts:** Logo: `Playfair Display SC` (`40px`) | Headings: `Playfair Display` (`42px` Hero, `26px` H2) | Body: `Raleway` (`16px`, `line-height: 27px`)
- **Colors (Light):** BG `#F7F7F7` | Text `#1D1D1D` | Card `rgba(29,29,29,0.03)` | Button `#1D1D1D`
- **Colors (Dark):** BG `#23262D` | Text `#FFFFFF` | Card `rgba(255,255,255,0.24)` | Button `#FFFFFF`
- **Accent Color:** `#FFA600`
- **Components:** Banner/Card Radius `10px` | Button Height `42px` (`padding: 8px 16px`)

## Team Roles, Branches & Assigned Files

| # | Member | Role | Branch | Assigned Files |
|---|--------|------|--------|----------------|
| 1 | Abdelrahman | Team Leader & Landing Top | `landing-top` | `css/variables.css`, `css/global.css`, `css/landing-top.css`, `js/theme.js`, `index.html` (Top), `README.md` |
| 2 | Hana | Landing Page (Bottom) & Footer | `landing-bottom` | `index.html` (Bottom), `css/landing-bottom.css` |
| 3 | Malak | Products, Data & Product Images | `products-page` | `js/data.js`, `js/products.js`, `pages/products.html`, `css/products.css`, `assets/images/men/`, `assets/images/women/` |
| 4 | Mostafa | Product Details Page | `product-details` | `pages/product-details.html`, `css/product-details.css` |
| 5 | Omar | Cart, Checkout & Navbar Badge | `cart-page` | `pages/cart.html`, `js/cart.js`, `css/cart.css` |
| 6 | Bassem | Auth & Navbar Login State | `auth-page` | `pages/auth.html`, `js/auth.js`, `css/auth.css` |
| 7 | Yousef | About, Landing Assets & QA | `about-and-assets` | `pages/about.html`, `css/about.css`, `assets/images/client-*.jpg`, `assets/images/store-location.jpg`, `assets/icons/` |

## Project Rules (Zero-Conflict Guidelines)
1. **Stay in Your Files:** Never edit another member's files directly without coordination.
2. **Class Naming Prefix:** Prefix your CSS classes with your page name (e.g., `.lt-`, `.lb-`, `.pd-`, `.cart-`, `.auth-`, `.about-`).
3. **Shared Files (`variables.css`, `global.css`, `theme.js`):** Owned by Member 1.
4. **Navbar & Footer:** Unified Neferu snippet used across all 6 pages (`id="cart-count"`, `id="authNavLink"`, `id="themeToggle"`).

## GitHub Desktop Workflow
1. **Before Coding:** Open GitHub Desktop -> Select your assigned branch (never `main`) -> Click **Fetch origin** -> Click **Pull origin** if available *(all branches auto-sync from `main` via `.github/workflows/sync-branches.yml`)* -> Click **Open in Visual Studio Code**.
2. **Save & Push:** Save files in VS Code (`Ctrl + S`) -> Write a clear commit message in **Summary** -> Click **Commit** -> Click **Push origin**.
3. **Submit for Review:** Click **Create Pull Request** (or open GitHub.com -> **Compare & pull request** -> **Create pull request**). Wait for Code Owner review & merge (`main` is protected).
4. **Fallback Rule:** If you see a **Merge Conflict** or Git error, stop immediately and contact the Team Leader.
