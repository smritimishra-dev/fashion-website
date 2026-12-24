# House of Rekha — Luxury Indian Couture E-Commerce & Analytics Portfolio

**House of Rekha** is a demo e-commerce website for a single-brand luxury Indian couture boutique specializing in bridal and occasion wear. The website features bespoke couture collections priced between **₹7,000 and ₹75,000 per piece**, with a product gallery, shopping bag, wishlist and appointment form.

This repository combines the front-end web application with a comprehensive **Data Analytics Case Study** created for a **Google Data Analytics Apprenticeship** application.

---

## 1. The Website

**Live site:** [house-of-rekha.vercel.app](https://house-of-rekha.vercel.app)

It is a demo store. The bag, wishlist, profile, booking and contact forms work, but they save only in the visitor's own browser. No order, payment or message is sent.

### Tech stack
* React 19 and TypeScript in strict mode
* React Router for page addresses such as `/products/jacket-lehenga`
* Vite for development and builds, Vitest for tests
* CSS Modules, without a component library

The site began as plain HTML pages and is moving to React step by step. The shop pages, the bag and the wishlist are in React. The account, booking and contact pages still run as HTML from [`public/`](public/) and move next. Links of the old site lead to the new pages.

### How the code is organised

| Folder or file | Job |
| :--- | :--- |
| [`src/data/products.ts`](src/data/products.ts) | The only source of product data for the React pages: 24 typed designs |
| [`src/data/legacyPaths.ts`](src/data/legacyPaths.ts) | Maps addresses of the old site to the new pages |
| [`src/components/`](src/components/) | Header, footer, product grid, slideshow and other shared parts |
| [`src/pages/`](src/pages/) | One component for each page |
| [`src/store/`](src/store/) | Rules of the bag and wishlist, and saving them in the browser |
| [`src/router.tsx`](src/router.tsx) | List of all page addresses |
| [`public/`](public/) | Photos, video and the pages that have not moved yet |
| [`tests/`](tests/) | Tests for the catalogue, the old links and the bag store |

### Run it on your computer

You need Node 22.12 or newer.

```
npm install
npm run dev
```

| Command | What it does |
| :--- | :--- |
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks the types |
| `npm run build` | Checks the types and builds the site into `dist/` |

---

## 2. Pages

| Address | What it shows | Built with |
| :--- | :--- | :--- |
| `/` | Video, featured designs and a slideshow of the collections | React |
| `/explore` | 20 designs | React |
| `/new-in` | New arrivals | React |
| `/signature` | Four signature designs with a slideshow | React |
| `/products/:productId` | Photo, price and details of one design | React |
| `/bag`, `/wishlist` | Saved designs, quantities and totals | React |
| `/account.html` | Demo profile, without a password | HTML |
| `/book_now.html`, `/contact.html` | Forms that save only in the browser | HTML |

**In progress:** the text of the footer pages (About Us, FAQs, Shipping, Privacy and others).

---

## 3. Data Analytics Portfolio Case Study

All data science, relational database, SQL analytics, Python EDA, and Power BI specification files are isolated in the top-level [`/analytics`](analytics/) directory:

* **[Analytics Overview & Disclosure](analytics/README.md)**: Full project documentation, synthetic data disclosures, and reproduction instructions.
* **[Relational Datasets (`/analytics/data`)](analytics/data/)**: 6 relational CSV datasets (`categories`, `customers`, `products`, `orders`, `order_items`, `payments`).
* **[SQL Analytics Suite (`/analytics/sql`)](analytics/sql/)**: Relational DDL schema ([`schema.sql`](analytics/sql/schema.sql)) and 36 business queries ([`business_queries.sql`](analytics/sql/business_queries.sql)).
* **[Python EDA Notebook (`/analytics/python`)](analytics/python/)**: Executed Jupyter Notebook ([`house_of_rekha_analysis.ipynb`](analytics/python/house_of_rekha_analysis.ipynb)) with rendered data audits, KPIs, and charts.
* **[Power BI Specification (`/analytics/powerbi`)](analytics/powerbi/)**: Star-schema layout, DAX measures dictionary, and 3-page visual blueprint ([`dashboard_guide.md`](analytics/powerbi/dashboard_guide.md)).
