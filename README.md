# House of Rekha — Luxury Indian Couture E-Commerce & Analytics Portfolio

**House of Rekha** is a demo e-commerce website for a single-brand luxury Indian couture boutique specializing in bridal and occasion wear. The website features bespoke couture collections priced between **₹7,000 and ₹75,000 per piece**, with a product gallery, search, shopping bag, wishlist and appointment form.

This repository combines the front-end web application with a comprehensive **Data Analytics Case Study** created for a **Google Data Analytics Apprenticeship** application.

---

## 1. The Website

[![Checks](https://github.com/smritimishra-dev/fashion-website/actions/workflows/checks.yml/badge.svg?branch=react-app)](https://github.com/smritimishra-dev/fashion-website/actions/workflows/checks.yml)

**Live site:** [house-of-rekha.vercel.app](https://house-of-rekha.vercel.app). It still shows the earlier HTML version; the React version in this branch is not published yet.

It is a demo store. The bag, wishlist, profile and contact form work, but they save only in the visitor's own browser. No order or payment is taken. Only an appointment request really goes to the shop, see [Appointments](#appointments).

### Tech stack
* React 19 and TypeScript in strict mode
* React Router for page addresses such as `/products/jacket-lehenga`
* Vite for development and builds, Vitest for tests
* CSS Modules, without a component library

The site began as plain HTML pages and moved to React one page at a time. Links of the old site still lead to the matching new pages.

### Design
* A quiet couture look: black, white and off-white, thin capitals, and a clear header over a full-screen film.
* Accessories opens like Home: the HR symbol draws itself, grows and gives way to full-screen moving photos of the bags. All designs follow below. The photos come from the database. Which ones are used, and the part that stays in view, is a short list per department in [`departmentStarts.ts`](src/data/departmentStarts.ts), so Jewellery can get the same later.
* The product page shows the whole outfit and the bag button without scrolling, on phones, tablets and computers. A click opens the photo large.
* A reduced piece shows its old price struck through, the new price and a quiet "20% off". While a sale runs, one slim line under the menu names it and leads to all reduced pieces. See [Discounts and the sale](#discounts-and-the-sale).
* "Find my size" on the couture pages suggests a size from height and weight or from exact measurements, and shows how every size sits. See [Find my size](#find-my-size).
* Motion uses only CSS and browser features, such as View Transitions: a photo in the grid grows into the photo of the product page. Visitors who prefer reduced motion see the pages without it.

### How the code is organised

| Folder or file | Job |
| :--- | :--- |
| [`src/data/products.ts`](src/data/products.ts) | The 24 built-in designs, and the rules for lists, sizes and search |
| [`src/data/shopDatabase.ts`](src/data/shopDatabase.ts), [`shopCatalogue.ts`](src/data/shopCatalogue.ts) | Read products and availability from the database and check every row |
| [`src/data/offers.ts`](src/data/offers.ts), [`indianTime.ts`](src/data/indianTime.ts) | The one rule for reduced prices, and Indian time for sales and appointments |
| [`src/data/appointments.ts`](src/data/appointments.ts) | Sends an appointment request, asks which times are taken, and lets customers follow and change their own requests |
| [`src/data/sizeFinder.ts`](src/data/sizeFinder.ts), [`units.ts`](src/data/units.ts) | The sample size chart, the rule that suggests a size, and the change between units |
| [`src/data/legacyPaths.ts`](src/data/legacyPaths.ts) | Maps addresses of the old site to the new pages |
| [`src/data/departments.ts`](src/data/departments.ts) | The three departments: Couture, Jewellery, Accessories |
| [`src/data/infoPages.ts`](src/data/infoPages.ts) | The text of the ten footer pages. They share one layout, `InfoPage.tsx` |
| [`src/components/`](src/components/) | Header, footer, product grid, photo viewer and other shared parts |
| [`src/pages/`](src/pages/) | One component for each page |
| [`src/forms/`](src/forms/) | Rules of the booking, contact and profile forms, such as opening hours, and the list of the appointments that were sent from this browser |
| [`src/store/`](src/store/) | Rules of the bag and wishlist, saving them and the visitor's size in the browser, and the one source of products for all shop pages |
| [`src/hooks/`](src/hooks/), [`src/utils/`](src/utils/) | Scroll effects, page titles, keyboard focus and other helpers |
| [`src/admin/`](src/admin/) | Admin pages: login, products, discounts, photos, stock, the sale and appointments |
| [`supabase/`](supabase/) | Database tables, access rules and first data |
| [`src/router.tsx`](src/router.tsx) | List of all page addresses |
| [`public/`](public/) | Photos and video |
| [`tests/`](tests/) | Tests for the catalogue, the price rule, the size rule, the answers of the database, the old links, the bag, the wishlist, the forms, appointments in Indian time, the footer pages and the admin pages |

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

GitHub runs the tests and the build on every push, see [`checks.yml`](.github/workflows/checks.yml).

The database is optional. Without `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, the shop shows the built-in designs.

### Where the products come from

The shop asks the database for products, for what is sold out and for a running sale. It uses plain `fetch`, so visitors do not download the database library of the admin pages.

* The first page waits up to two seconds. If there is no answer by then, or the request fails, the shop shows its built-in designs.
* It asks again in the background when the page changes and the last answer is older than a minute, and when a visitor comes back to the tab.
* A late answer is used on the next page, so prices do not change while someone reads. Only an answer within a second after the page change is shown at once. The bag uses every answer at once, because its total has to be right.
* A sale that is over goes with the next page, and in the bag at its time, even if the database does not answer.
* Once the database has answered, a hidden design is gone from every list, the bag and the wishlist. It stays saved in the browser and comes back when the design does.
* "Sold out" appears only where the database says so. A size that nobody has counted is shown as normal.

### Discounts and the sale

A product can have its own discount, and one sale at a time can run for all or some departments. Both are whole percents from 1 to 90 and are set in the admin pages.

* The bigger of the two percents counts. They are never added.
* The new price is rounded to whole rupees, half a rupee up. 20% off ₹6,995 is ₹5,596.
* The first price stays in the database, so ending a sale brings it back.
* Shop, bag and admin pages all use `getOffer()` in [`offers.ts`](src/data/offers.ts).

The website needs the database file for discounts first: its request names the new column, and without it the shop shows only its built-in designs. The order of the steps is in [`supabase/README.md`](supabase/README.md).

### Appointments

A visitor asks for a time at `/book`. The request goes to the database and appears at `/admin/appointments`, where the shop confirms, finishes, cancels or deletes it. The number of people who wait for an answer is in the menu of the admin pages. A customer who asks to move or cancel a confirmed appointment counts too: the shop accepts, or keeps the appointment as it was.

* **A request is not a booking.** The customer sees the status under "Your Appointments" at `/account`. The site sends no messages, so the shop can also call or write to the person. Only a confirmed appointment takes its time, and the form then offers that time to nobody else.
* Days and times are those of the shop in Mumbai, wherever the visitor is. Requests are possible for the next 90 days within the opening hours.
* **Changes:** while the shop has not answered, the customer moves or cancels the request at once. A confirmed appointment keeps its time until the shop accepts the change. The customer can take the question back.
* **No login.** The browser keeps a long random secret for each request, and the database stores only a hash of it. Whoever has the secret can open this one request, so the list exists only in the browser that sent the request.
* When the answer to sending gets lost, the second try uses the same secret. The database keeps the request once, and the customer can open it.
* The database checks everything again and limits how many requests can come in. Visitors can send a request, but cannot read those of others. See [`supabase/README.md`](supabase/README.md#customers-and-their-appointments).
* Without a database the form saves the request only in the visitor's browser, and says so.

### Find my size

**The size chart is a sample.** The shop has not given its own chart yet, so the numbers in `src/data/sizeFinder.ts` are invented to be plausible. The panel calls its answer an estimate and offers an appointment for exact measurements.

* **Exact measurements** of bust, waist and hips are compared with the chart. The widest place decides, because a piece can be taken in more easily than let out.
* **Height and weight** only give a rough idea. Bust, waist and hips are estimated with one formula: they grow with the root of weight divided by height. Its numbers are chosen to suit the sample chart and do not come from measured people. Two people with the same height and weight can need different sizes.
* Near the middle of two sizes the panel names both. Outside the chart it names none and offers an appointment.
* A sold out size is never chosen on the product page. When the saved size is sold out in a design, no size is preselected there and the visitor chooses one.
* Only the chosen size is saved, in the visitor's browser. It is then preselected on every couture page and can be deleted in the panel. Height, weight and measurements are neither saved nor sent.

---

## 2. Pages

| Address | What it shows |
| :--- | :--- |
| `/` | Film, couture by type, new and signature designs |
| `/couture` | All couture designs, also by type, for example `/couture/sarees` |
| `/accessories` | Moving photos, then all pieces, in one size. Eight bags are in the database, with sample prices. Without the database there are none, and the page says so |
| `/jewellery` | Pieces in one size. There are none yet |
| `/new-in` | New arrivals |
| `/signature` | Four signature designs |
| `/sale` | All reduced pieces. The line under the menu leads here while a sale runs |
| `/search` | Search by name, colour, material, type or department |
| `/products/:productId` | Photo, price, size and details of one design |
| `/bag`, `/wishlist` | Saved designs, quantities and totals |
| `/account` | The customer's own appointments with their status, and a demo profile without a password |
| `/book` | Appointment form that offers only free times within the opening hours |
| `/contact` | Contact form and sample contact details |
| `/about`, `/sustainability`, `/couture-process`, `/careers` | What this demo store is, and what it is not |
| `/shipping`, `/faq`, `/stockists` | Help: orders, sizes, the bag and saved data |
| `/privacy`, `/payments`, `/terms` | What is saved and sent, prices and plain terms for the demo |
| `/admin` | Admin pages for products, stock, the sale and appointments, not linked in the shop |

**In progress:**
* A real size chart from the shop, for "Find my size".
* Real stock numbers. The first stock in the database is marked as sample data, so nothing is shown as sold out because of it.
* Publishing the version that reads the database. The build needs the two `VITE_SUPABASE_` values for it.
* A real email address of the shop. Until then, somebody who wants a request deleted has to send another one.
* The footer pages describe the demo store. A real store needs its own privacy policy, terms, and rules for delivery and returns.

---

## 3. Data Analytics Portfolio Case Study

All data science, relational database, SQL analytics, Python EDA, and Power BI specification files are isolated in the top-level [`/analytics`](analytics/) directory:

* **[Analytics Overview & Disclosure](analytics/README.md)**: Full project documentation, synthetic data disclosures, and reproduction instructions.
* **[Relational Datasets (`/analytics/data`)](analytics/data/)**: 6 relational CSV datasets (`categories`, `customers`, `products`, `orders`, `order_items`, `payments`).
* **[SQL Analytics Suite (`/analytics/sql`)](analytics/sql/)**: Relational DDL schema ([`schema.sql`](analytics/sql/schema.sql)) and 36 business queries ([`business_queries.sql`](analytics/sql/business_queries.sql)).
* **[Python EDA Notebook (`/analytics/python`)](analytics/python/)**: Executed Jupyter Notebook ([`house_of_rekha_analysis.ipynb`](analytics/python/house_of_rekha_analysis.ipynb)) with rendered data audits, KPIs, and charts.
* **[Power BI Specification (`/analytics/powerbi`)](analytics/powerbi/)**: Star-schema layout, DAX measures dictionary, and 3-page visual blueprint ([`dashboard_guide.md`](analytics/powerbi/dashboard_guide.md)).
