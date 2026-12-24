# House of Rekha — Luxury Indian Couture E-Commerce & Analytics Portfolio

**House of Rekha** is a static e-commerce website for a single-brand luxury Indian couture boutique specializing in bridal and occasion wear. The website features bespoke couture collections priced between **₹7,000 and ₹75,000 per piece**, showcasing interactive product grids, client bag management, wishlist persistence, and appointment booking UI.

This repository combines the front-end web application with a comprehensive **Data Analytics Case Study** created for a **Google Data Analytics Apprenticeship** application.

---

## 1. Web Application Overview & Tech Stack

### Tech Stack
* **Core**: HTML5, CSS3 (Vanilla CSS with custom design tokens), Vanilla JavaScript (ES6+).
* **State Management**: Client-side state persistence using `localStorage` (`hof_bag_v1` for shopping bag items, `hof_wishlist_v1` for saved items).
* **Interactivity**: Dynamic banner sliders, product card filtering, responsive header navigation with mobile menu toggle, interactive modal notifications, and custom appointment booking forms.
* **Backend**: None — static front-end client-side web application.

---

## 2. Website Pages & Status Directory

The repository includes both active functional site pages and planned placeholder pages:

### Active & Functional Site Pages

| Page File | Size (Bytes) | Functional Summary |
| :--- | :---: | :--- |
| [`index.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/index.html) | 11,380 | Homepage featuring hero banner slider, brand narrative, and signature collections |
| [`explore.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/explore.html) | 20,688 | Interactive product grid showcasing all 20 boutique garments |
| [`signature_designs.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/signature_designs.html) | 24,445 | Showcase of high-end signature couture & bridal lehengas |
| [`new_in.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/new_in.html) | 12,277 | New seasonal arrivals showcase |
| [`product.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/product.html) | 23,610 | Product detail page with image gallery, size selector (XS–XXL), and bag/wishlist actions |
| [`bag.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/bag.html) | 6,321 | Shopping bag page with price calculation, quantity updates, and local storage sync |
| [`wishlist.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/wishlist.html) | 2,789 | Saved wishlist items overview page |
| [`account.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/account.html) | 9,530 | Customer account profile & order history interface |
| [`book_now.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/book_now.html) | 10,934 | Bridal & couture appointment booking interface |
| [`contact.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/contact.html) | 10,167 | Boutique location details and inquiry form |
| [`footer.html`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/footer.html) | 2,107 | Modular footer component |

### In-Progress / Empty Placeholder Pages (0 Bytes)

The following pages are currently 0-byte placeholder files reserved for future expansion:
* `FAQ.html` *(In Progress)*
* `about_us.html` *(In Progress)*
* `book_app.html` *(In Progress)*
* `career.html` *(In Progress)*
* `couture_process.html` *(In Progress)*
* `fees_pay.html` *(In Progress)*
* `privacy.html` *(In Progress)*
* `shipping.html` *(In Progress)*
* `stockist.html` *(In Progress)*
* `sustainability.html` *(In Progress)*
* `terms.html` *(In Progress)*

---

## 3. Data Analytics Portfolio Case Study

All data science, relational database, SQL analytics, Python EDA, and Power BI specification files are isolated in the top-level [`/analytics`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/) directory:

* **[Analytics Overview & Disclosure](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/README.md)**: Full project documentation, synthetic data disclosures, and reproduction instructions.
* **[Relational Datasets (`/analytics/data`)](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/)**: 6 relational CSV datasets (`categories`, `customers`, `products`, `orders`, `order_items`, `payments`).
* **[SQL Analytics Suite (`/analytics/sql`)](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/sql/)**: Relational DDL schema ([`schema.sql`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/sql/schema.sql)) and 36 business queries ([`business_queries.sql`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/sql/business_queries.sql)).
* **[Python EDA Notebook (`/analytics/python`)](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/python/)**: Executed Jupyter Notebook ([`house_of_rekha_analysis.ipynb`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/python/house_of_rekha_analysis.ipynb)) with rendered data audits, KPIs, and charts.
* **[Power BI Specification (`/analytics/powerbi`)](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/powerbi/)**: Star-schema layout, DAX measures dictionary, and 3-page visual blueprint ([`dashboard_guide.md`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/powerbi/dashboard_guide.md)).
