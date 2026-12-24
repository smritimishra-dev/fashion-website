# House of Rekha — Luxury Indian Couture E-Commerce & Analytics Portfolio

**House of Rekha** is a static e-commerce website for a single-brand luxury Indian couture boutique specializing in bridal and occasion wear. The website features bespoke couture collections priced between **₹7,000 and ₹75,000 per piece**, with a product gallery, shopping bag, wishlist and appointment form.

This repository combines the front-end web application with a comprehensive **Data Analytics Case Study** created for a **Google Data Analytics Apprenticeship** application.

---

## 1. The Website

**Live site:** [house-of-rekha.vercel.app](https://house-of-rekha.vercel.app)

It is a demo store. The bag, wishlist, profile, booking and contact forms work, but they save only in the visitor's own browser. No order, payment or message is sent.

### Tech stack
* HTML, CSS and JavaScript, without a framework or build step
* `localStorage` for the bag, the wishlist and the demo profile
* Node's built-in test runner for the catalogue and store tests

### How the code is organised

| File | Job |
| :--- | :--- |
| [`products.js`](products.js) | The only source of product data: 24 designs with price, photo, colour and fabric |
| [`store.js`](store.js) | The only code that reads and writes the bag and wishlist. A backend can replace its storage later |
| [`script.js`](script.js) | Product cards, bag and wishlist buttons, header counts and notifications |
| [`layout.js`](layout.js) | Header and phone menu |
| [`style.css`](style.css), [`shop.css`](shop.css) | Shared styles and shop styles |
| [`tests/`](tests/) | Tests for the catalogue and the store |

Saved bags hold only the product id, size and quantity. Names and prices always come from the catalogue, so a changed link or edited storage cannot change a price.

### Run it on your computer

Start a local server in the project folder and open `http://localhost:8000`:

```
python -m http.server 8000
```

Run the tests (Node 20 or newer):

```
node --test
```

---

## 2. Pages

| Page | What it does |
| :--- | :--- |
| [`index.html`](index.html) | Home page with slider, featured designs and video |
| [`explore.html`](explore.html) | Gallery of 20 designs |
| [`new_in.html`](new_in.html) | New arrivals |
| [`signature_designs.html`](signature_designs.html) | Four signature designs with a slideshow |
| [`product.html`](product.html) | Product details, size (S to XXL), quantity, bag and wishlist |
| [`bag.html`](bag.html) | Shopping bag with quantities and totals |
| [`wishlist.html`](wishlist.html) | Saved designs |
| [`account.html`](account.html) | Demo profile, without a password |
| [`book_now.html`](book_now.html) | Appointment request form |
| [`contact.html`](contact.html) | Contact form with sample contact details |

**In progress:** the footer pages (About Us, FAQ, Shipping, Privacy and others) are still empty.

---

## 3. Data Analytics Portfolio Case Study

All data science, relational database, SQL analytics, Python EDA, and Power BI specification files are isolated in the top-level [`/analytics`](analytics/) directory:

* **[Analytics Overview & Disclosure](analytics/README.md)**: Full project documentation, synthetic data disclosures, and reproduction instructions.
* **[Relational Datasets (`/analytics/data`)](analytics/data/)**: 6 relational CSV datasets (`categories`, `customers`, `products`, `orders`, `order_items`, `payments`).
* **[SQL Analytics Suite (`/analytics/sql`)](analytics/sql/)**: Relational DDL schema ([`schema.sql`](analytics/sql/schema.sql)) and 36 business queries ([`business_queries.sql`](analytics/sql/business_queries.sql)).
* **[Python EDA Notebook (`/analytics/python`)](analytics/python/)**: Executed Jupyter Notebook ([`house_of_rekha_analysis.ipynb`](analytics/python/house_of_rekha_analysis.ipynb)) with rendered data audits, KPIs, and charts.
* **[Power BI Specification (`/analytics/powerbi`)](analytics/powerbi/)**: Star-schema layout, DAX measures dictionary, and 3-page visual blueprint ([`dashboard_guide.md`](analytics/powerbi/dashboard_guide.md)).
