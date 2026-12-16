# Neferu — Classic Fashion E-Commerce Web Application

Full-stack e-commerce web application built for **Web Programming (Fall 2026)** — Faculty of Computers and Data Science, Alexandria University.

Neferu is a classic fashion store offering tailored menswear, womenswear, and handcrafted leather bags. The application connects a responsive Light/Dark mode front-end to a RESTful Node.js/Express back-end backed by MongoDB for persistent product catalog management and customer order processing.

---

## Team Members

| # | Full Name | Student ID | Main Contribution |
|---|-----------|------------|-------------------|
| 1 | Abdelrahman Hamdy Ibrahim Sakr | `2403244068` | Project architecture (`frontend/` & `backend/`), Express server setup (`server.js`), Landing Page (`index.html`) API integration, branch merging & deployment |
| 2 | Hana Ahmed Helmy Lotfy Elgaml | `2403248169` | Product Management CRUD page (`manage.html`, `manage.css`, `manage.js`) for adding, editing, and deleting products via API |
| 3 | Malak Hatem Hassan Hussein Mostafa | `2403243572` | Mongoose `Product` model, database seeding (`seed.js`, `data.js`), Products API routes (`/api/products`), and `products.html` API integration |
| 4 | Mostafa Khamis Elsayed Mohammed | `2403242142` | Product Details page (`product-details.html`) dynamic API fetching by MongoDB `_id` and related products integration |
| 5 | Bassem Hussien Ibrahim | `2406248632` | Authentication page (`auth.html`, `auth.js`, `auth.css`) and persistent order history section via `GET /api/orders` |
| 6 | Omar Mohamed Ramadan Ibrahim | `2406247097` | Mongoose `Order` model, Orders API routes (`/api/orders`), and Shopping Cart / Checkout (`cart.html`, `cart.js`) order submission |
| 7 | Youssef Ahmed Elsayed Haggag | `2406244180` | About page (`about.html`) live product count integration (`GET /api/products`), project documentation (`README.md`), and UI screenshots (Light & Dark modes) |

---

## Tech Stack

- **Front-End:** HTML5, CSS3 (Custom Properties / Light & Dark Themes), Vanilla JavaScript (`fetch` API)
- **Back-End:** Node.js, Express.js, CORS, dotenv
- **Database:** MongoDB with Mongoose ODM

---

## Project Structure

```text
web-ecommerce-project/
├── backend/
│   ├── models/
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── products.js
│   │   └── orders.js
│   ├── data.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
├── screenshots/
├── .gitignore
└── README.md
```

---

## How to Run Locally

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local service running on `127.0.0.1:27017` or MongoDB Atlas connection string)

### Setup & Run
1. Clone the repository and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside `backend/` based on `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/neferu
   ```
4. Seed the database with the initial product catalog:
   ```bash
   npm run seed
   ```
5. Start the server:
   ```bash
   npm run dev
   ```
   *(Or `npm start` for production mode.)*
6. Open **`http://localhost:5000`** in your browser.

---

## API Routes

### Products (`/api/products`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List all products (supports optional filtering) |
| `GET` | `/api/products/:id` | Get a single product by MongoDB `_id` |
| `POST` | `/api/products` | Create a new product |
| `PUT` | `/api/products/:id` | Update an existing product by `_id` |
| `DELETE` | `/api/products/:id` | Delete a product by `_id` |

### Orders (`/api/orders`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/orders` | List all submitted orders (newest first) |
| `POST` | `/api/orders` | Create and persist a new customer order |

### Health Check
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Verify server status |

---

## Screenshots (Light & Dark Mode)

### Landing Page
| Light Mode | Dark Mode |
|---|---|
| ![Landing Light](screenshots/landing-light.png) | ![Landing Dark](screenshots/landing-dark.png) |

### Products Catalog
| Light Mode | Dark Mode |
|---|---|
| ![Products Light](screenshots/products-light.png) | ![Products Dark](screenshots/products-dark.png) |

### Shopping Cart & Checkout
| Light Mode | Dark Mode |
|---|---|
| ![Cart Light](screenshots/cart-light.png) | ![Cart Dark](screenshots/cart-dark.png) |

### About Us
| Light Mode | Dark Mode |
|---|---|
| ![About Light](screenshots/about-light.png) | ![About Dark](screenshots/about-dark.png) |