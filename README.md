# House of Rekha — Luxury Indian Couture E-Commerce & Analytics Portfolio

**House of Rekha** is a demo e-commerce website for a single-brand luxury Indian couture boutique specializing in bridal and occasion wear. The website features bespoke couture collections priced between **₹7,000 and ₹75,000 per piece**, with a product gallery, search, shopping bag, wishlist and appointment form.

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

The site began as plain HTML pages and moved to React one page at a time. Links of the old site still lead to the matching new pages.

### Design
* A quiet couture look: black, white and off-white, thin capitals, and a clear header over a full-screen film.
* The product page shows the whole outfit and the bag button without scrolling, on phones, tablets and computers. A click opens the photo large.
* Motion uses only CSS and browser features, such as View Transitions: a photo in the grid grows into the photo of the product page. Visitors who prefer reduced motion see the pages without it.

### How the code is organised

| Folder or file | Job |
| :--- | :--- |
| [`src/data/products.ts`](src/data/products.ts) | The 24 built-in designs, and the rules for lists, sizes and search |
| [`src/data/shopDatabase.ts`](src/data/shopDatabase.ts), [`shopCatalogue.ts`](src/data/shopCatalogue.ts) | Read products and availability from the database and check every row |
| [`src/data/legacyPaths.ts`](src/data/legacyPaths.ts) | Maps addresses of the old site to the new pages |
| [`src/data/departments.ts`](src/data/departments.ts) | The three departments: Couture, Jewellery, Accessories |
| [`src/components/`](src/components/) | Header, footer, product grid, photo viewer and other shared parts |
| [`src/pages/`](src/pages/) | One component for each page |
| [`src/forms/`](src/forms/) | Rules of the booking, contact and profile forms, such as opening hours |
| [`src/store/`](src/store/) | Rules of the bag and wishlist, saving them in the browser, and the one source of products for all shop pages |
| [`src/hooks/`](src/hooks/), [`src/utils/`](src/utils/) | Scroll effects, page titles, keyboard focus and other helpers |
| [`src/admin/`](src/admin/) | Admin pages: login, products, photos and stock |
| [`supabase/`](supabase/) | Database tables, access rules and first data |
| [`src/router.tsx`](src/router.tsx) | List of all page addresses |
| [`public/`](public/) | Photos and video |
| [`tests/`](tests/) | Tests for the catalogue, the answers of the database, the old links, the bag, the wishlist, the forms and the admin pages |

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

The database is optional. Without `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, the shop shows the built-in designs.

### Where the products come from

The shop asks the database for products and for what is sold out. It uses plain `fetch`, so visitors do not download the database library of the admin pages.

* The first page waits up to two seconds. If there is no answer by then, or the request fails, the shop shows its built-in designs.
* A late answer is used on the next page, so prices do not change while someone reads. Only the bag uses it at once, because its total has to be right.
* Once the database has answered, a hidden design is gone from every list, the bag and the wishlist. It stays saved in the browser and comes back when the design does.
* "Sold out" appears only where the database says so. A size that nobody has counted is shown as normal.

---

## 2. Pages

| Address | What it shows |
| :--- | :--- |
| `/` | Film, couture by type, new and signature designs |
| `/couture` | All couture designs, also by type, for example `/couture/sarees` |
| `/jewellery`, `/accessories` | Pieces in one size. The database has none yet |
| `/new-in` | New arrivals |
| `/signature` | Four signature designs |
| `/search` | Search by name, colour, material, type or department |
| `/products/:productId` | Photo, price, size and details of one design |
| `/bag`, `/wishlist` | Saved designs, quantities and totals |
| `/account` | Demo profile, without a password |
| `/book` | Appointment form that offers only times within the opening hours |
| `/contact` | Contact form and sample contact details |
| `/admin` | Admin pages for products and stock, not linked in the shop |

**In progress:**
* Real stock numbers. The first stock in the database is marked as sample data, so nothing is shown as sold out because of it.
* Publishing the version that reads the database. The build needs the two `VITE_SUPABASE_` values for it.
* The text of the footer pages (About Us, FAQs, Shipping, Privacy and others).

---

## 3. Data Analytics Portfolio Case Study

All data science, relational database, SQL analytics, Python EDA, and Power BI specification files are isolated in the top-level [`/analytics`](analytics/) directory:

* **[Analytics Overview & Disclosure](analytics/README.md)**: Full project documentation, synthetic data disclosures, and reproduction instructions.
* **[Relational Datasets (`/analytics/data`)](analytics/data/)**: 6 relational CSV datasets (`categories`, `customers`, `products`, `orders`, `order_items`, `payments`).
* **[SQL Analytics Suite (`/analytics/sql`)](analytics/sql/)**: Relational DDL schema ([`schema.sql`](analytics/sql/schema.sql)) and 36 business queries ([`business_queries.sql`](analytics/sql/business_queries.sql)).
* **[Python EDA Notebook (`/analytics/python`)](analytics/python/)**: Executed Jupyter Notebook ([`house_of_rekha_analysis.ipynb`](analytics/python/house_of_rekha_analysis.ipynb)) with rendered data audits, KPIs, and charts.
* **[Power BI Specification (`/analytics/powerbi`)](analytics/powerbi/)**: Star-schema layout, DAX measures dictionary, and 3-page visual blueprint ([`dashboard_guide.md`](analytics/powerbi/dashboard_guide.md)).
