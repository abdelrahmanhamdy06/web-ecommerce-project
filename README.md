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