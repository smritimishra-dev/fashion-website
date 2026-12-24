# House of Rekha — Luxury E-Commerce Data Analytics Case Study

A comprehensive data analytics portfolio case study built for the **Google Data Analytics Apprenticeship** application, analyzing sales performance, customer lifetime value, cohort retention, and product margins for **House of Rekha**, a single-brand luxury Indian couture boutique.

---

## 1. Business Context & Problem Statement

**House of Rekha** is a luxury Indian couture boutique specializing in high-end bridal and occasion wear. Unlike mass-market e-commerce platforms selling fast fashion, luxury couture operates under distinct business dynamics:
* **High Average Order Value (AOV)**: Product prices range from **₹7,000 to ₹75,000 per garment**.
* **Lower Transaction Volume**: Customers make deliberate, high-value investments rather than frequent low-cost purchases.
* **Preserved Brand Equity**: Heavy discounting is avoided; promotion rates remain between 0% and 10% to protect luxury positioning.
* **Complimentary Services**: High price points include complimentary shipping across all orders.

The objective of this case study is to build an end-to-end analytical data pipeline, relational data warehouse schema, business SQL query suite, Python exploratory data analysis (EDA) notebook, and Power BI dashboard specification to surface actionable intelligence for boutique executives.

---

## 2. Synthetic Data Disclosure & Provenance

To maintain strict data authenticity and transparency for evaluation:

> **PROVENANCE DISCLOSURE**: 
> - **Product Catalog**: The dataset contains **20 real product SKUs** (`is_real_product = 1`) extracted directly from the site's live front-end codebase ([script.js](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/script.js)), preserving their exact product names, prices, and descriptions. To model a complete catalog across 5 core categories, **15 synthetic products** (`is_real_product = 0`) were generated within the same ₹7,000–₹75,000 price range. Each base product is exploded into 6 standard size variants (XS, S, M, L, XL, XXL) yielding 210 variant rows.
> - **Customers, Orders, Items & Payments**: All customer demographic profiles (~300 customers), transaction logs (~825 orders), line items (~1,097 items), and payment records are **100% synthetic/simulated**. 
> - **Usage Note**: Generated datasets are used strictly for analytical demonstration and portfolio evaluation. They must **never** be presented as real-world financial performance or actual business results.

---

## 3. Dataset Architecture Overview

All primary data files are stored in [`analytics/data/`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/):

| Dataset File | Rows | Columns | Primary Key | Key Description |
| :--- | :---: | :---: | :--- | :--- |
| [`categories.csv`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/categories.csv) | 5 | 3 | `category_id` | Core couture product categories (`CAT01`–`CAT05`) |
| [`products.csv`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/products.csv) | 210 | 13 | `product_id` | Size variants (XS–XXL) for 35 base SKUs (20 real, 15 synthetic) |
| [`customers.csv`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/customers.csv) | 300 | 9 | `customer_id` | Profiles, signup dates (Jan 2023–Oct 2024), 85% female skew, segments |
| [`orders.csv`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/orders.csv) | 825 | 8 | `order_id` | Order headers, subtotal, discount, $0 shipping, order status |
| [`order_items.csv`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/order_items.csv) | 1,097 | 6 | `order_item_id` | Transaction line items (1–2 items per order, quantity = 1) |
| [`payments.csv`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/data/payments.csv) | 825 | 6 | `payment_id` | Payment records (UPI, Credit Card, Net Banking, Debit Card, Wallet) |

---

## 4. Analytical Pipeline & Methodology

```
+-----------------------------------------------------------------------+
| 1. Data Ingestion & Calibrated Generation                             |
|    analytics/python/generate_data.py -> Creates 6 relational CSVs     |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| 2. Relational Database Modeling & SQL Analytics                       |
|    analytics/sql/schema.sql          -> 6-table DDL with FKs/Indexes  |
|    analytics/sql/business_queries.sql -> 36 Strategic Business Queries |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| 3. Exploratory Data Analysis & Visualizations                         |
|    analytics/python/house_of_rekha_analysis.ipynb -> Executed Notebook|
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
| 4. Enterprise Power BI Specification                                  |
|    analytics/powerbi/dashboard_guide.md -> DAX & 3-Page Layout Spec   |
+-----------------------------------------------------------------------+
```

---

## 5. Key Highlights & Code Snippets

### SQL Query Highlight: Data Provenance QA (Query 36)
Monitors sales and revenue contribution split by real site SKUs vs synthetic additions:

```sql
SELECT 
    CASE 
        WHEN p.is_real_product = 1 THEN 'Real Site SKU (script.js)'
        ELSE 'Synthetic Addition'
    END AS product_provenance,
    COUNT(DISTINCT p.base_product_id) AS base_product_count,
    COUNT(DISTINCT p.product_id) AS total_variant_skus,
    SUM(oi.quantity) AS total_units_sold,
    SUM(oi.total_price) AS total_revenue_generated,
    ROUND(SUM(oi.total_price) * 100.0 / SUM(SUM(oi.total_price)) OVER(), 2) AS revenue_contribution_pct
FROM products p
LEFT JOIN order_items oi ON p.product_id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.order_id AND o.order_status != 'Cancelled'
GROUP BY p.is_real_product
ORDER BY p.is_real_product DESC;
```

### Python EDA & Visualization Highlight
The executed notebook [`analytics/python/house_of_rekha_analysis.ipynb`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/python/house_of_rekha_analysis.ipynb) performs data audits, denormalization, cohort retention matrix construction, and generates matplotlib visualizations saved directly inside the notebook.

### Power BI DAX Highlight
The specification [`analytics/powerbi/dashboard_guide.md`](file:///c:/Users/smrit/Downloads/house%20of%20Rekha/analytics/powerbi/dashboard_guide.md) provides DAX measures for core KPIs:
```dax
Gross Margin % = 
DIVIDE([Gross Profit], [Total Revenue], 0)
```

---

## 6. Business Insights Surfaced by Framework

The analytical framework is designed to surface actionable strategic insights for luxury retail management:
* **High Gross Margins (~56%)**: Couture pricing generates strong profitability across core categories (`Lehenga & Choli` and `Indo-Western Fusion`).
* **Tenure-Driven VIP Value**: VIP clients make up a significant portion of repeat orders with an average purchase frequency exceeding 4.5 orders.
* **Disciplined Discounting**: Restricting promotional discounts to 0–10% yields high realization rates (>95% of catalog list price).

---

## 7. Technology Stack

* **Data Generation & Processing**: Python 3.13 (Standard Library: `csv`, `random`, `datetime`, `os`)
* **Exploratory Data Analysis**: `pandas`, `matplotlib`, `nbformat`, `nbconvert`
* **Relational Database & SQL**: ANSI SQL (MySQL 8.0+ / PostgreSQL 12+ compatible syntax, Window Functions)
* **Business Intelligence**: Power BI DAX & Star-Schema Data Modeling

---

## 8. How to Reproduce from Scratch

To regenerate all datasets, run the Python notebook, and verify validation checks from scratch, execute the following commands from the repository root:

```bash
# Step 1: Run the synthetic data generator & validation suite
python analytics/python/generate_data.py

# Step 2: Regenerate the clean Python notebook structure
python analytics/python/build_notebook.py

# Step 3: Preprocess and execute the Jupyter Notebook in-place with rendered plots
python -c "import nbformat, os; from nbconvert.preprocessors import ExecutePreprocessor; p = os.path.join('analytics', 'python', 'house_of_rekha_analysis.ipynb'); nb = nbformat.read(p, 4); ExecutePreprocessor(timeout=600).preprocess(nb, {'metadata': {'path': os.path.dirname(p)}}); nbformat.write(nb, p); print('Notebook executed successfully!')"
```
