# House of Rekha — Power BI Dashboard Implementation & Specification Guide

This guide provides the complete blueprint for building the **House of Rekha Executive Analytics Dashboard** in Power BI Desktop, using the 6 relational CSV datasets generated in `analytics/data/`.

---

## 1. Design System & Luxury Branding

To reflect **House of Rekha's** identity as an ultra-luxury Indian couture boutique, apply this bespoke color palette and visual styling across all dashboard pages:

### Color Palette
* **Primary (Couture Maroon)**: `#800020` (Headers, main KPI callouts, primary bar fills)
* **Accent (Royal Gold)**: `#D4AF37` (Highlights, trendlines, secondary metrics, active states)
* **Background (Off-White Canvas)**: `#FDFBF7` (Canvas background, card fills)
* **Neutral Dark (Charcoal)**: `#2C2C2C` (Primary body text, gridlines, axis labels)
* **Neutral Light (Silk Off-White)**: `#F5F2EB` (Card backgrounds, visual container fills)
* **Status Colors**:
  * **Delivered / Success**: `#2E7D32` (Dark Emerald)
  * **Cancelled / Alert**: `#C0392B` (Crimson)
  * **Returned**: `#E67E22` (Warm Amber)
  * **Processing**: `#4A6B82` (Slate Blue)

### Typography
* **Font Family**: `Segoe UI` or `Georgia` (Headers) / `Segoe UI` (Data labels, tables, visual titles)
* **Header Style**: Bold, 14pt–16pt, `#800020`
* **KPI Card Value**: Bold, 24pt–28pt, `#800020`
* **Card Label**: Regular, 10pt–11pt, `#555555`

---

## 2. Star-Schema Data Model & Relationships

Import the 6 CSV files from `analytics/data/` into Power BI Desktop. Create a dedicated **Date Table** using Power Query or DAX, and set up the following 1-to-Many (`1:*`) relationships with single-direction filtering:

```
                      +-------------------+
                      |   DimCategories   |
                      +-------------------+
                                | 1
                                |
                                | *
                      +-------------------+
                      |    DimProducts    |
                      +-------------------+
                                | 1
                                |
                                | *
  +-----------------+  * +-----------------+ 1  +-------------------+
  |   DimCustomers  |---|    FactOrders    |---|      DimDate      |
  +-----------------+    +-----------------+    +-------------------+
                                | 1
                                |
                                | *
                         +-----------------+
                         |  FactOrderItems |
                         +-----------------+
                                |
                                | (Related via FactOrders)
                                |
                         +-----------------+
                         |   FactPayments  |
                         +-----------------+
```

### Relationship Specifications

1. **`DimCategories` to `DimProducts`**:
   * `DimCategories[category_id]` (1) $\rightarrow$ `DimProducts[category_id]` (*)
   * Cross filter direction: *Single*

2. **`DimCustomers` to `FactOrders`**:
   * `DimCustomers[customer_id]` (1) $\rightarrow$ `FactOrders[customer_id]` (*)
   * Cross filter direction: *Single*

3. **`DimDate` to `FactOrders`**:
   * `DimDate[Date]` (1) $\rightarrow$ `FactOrders[order_date]` (*)
   * Cross filter direction: *Single*

4. **`FactOrders` to `FactOrderItems`**:
   * `FactOrders[order_id]` (1) $\rightarrow$ `FactOrderItems[order_id]` (*)
   * Cross filter direction: *Single*

5. **`FactOrders` to `FactPayments`**:
   * `FactOrders[order_id]` (1) $\rightarrow$ `FactPayments[order_id]` (*)
   * Cross filter direction: *Single*

---

## 3. DAX Measures Dictionary

Create a measure table named `_Measures` and paste the following DAX expressions:

### Core Financial & Volume Measures

```dax
// 1. Total Net Revenue (Excludes Cancelled Orders)
Total Revenue = 
CALCULATE(
    SUM(FactOrders[order_total]),
    FactOrders[order_status] <> "Cancelled"
)
```

```dax
// 2. Total Valid Orders Count
Total Orders = 
CALCULATE(
    DISTINCTCOUNT(FactOrders[order_id]),
    FactOrders[order_status] <> "Cancelled"
)
```

```dax
// 3. Average Order Value (AOV)
Average Order Value = 
DIVIDE([Total Revenue], [Total Orders], 0)
```

```dax
// 4. Gross Profit
Gross Profit = 
CALCULATE(
    SUMX(
        FactOrderItems,
        FactOrderItems[total_price] - (FactOrderItems[quantity] * RELATED(DimProducts[unit_cost]))
    ),
    FactOrders[order_status] <> "Cancelled"
)
```

```dax
// 5. Gross Margin %
Gross Margin % = 
DIVIDE([Gross Profit], [Total Revenue], 0)
```

### Growth & Time Intelligence

```dax
// 6. Prior Month Revenue
Prior Month Revenue = 
CALCULATE(
    [Total Revenue],
    DATEADD(DimDate[Date], -1, MONTH)
)

// 7. Revenue Month-over-Month (MoM) Growth %
Revenue MoM Growth % = 
VAR CurrentRev = [Total Revenue]
VAR PriorRev = [Prior Month Revenue]
RETURN
DIVIDE(CurrentRev - PriorRev, PriorRev, 0)
```

### Customer Metrics

```dax
// 8. Repeat Customers Count (2+ Valid Orders)
Repeat Customers = 
CALCULATE(
    COUNTROWS(
        FILTER(
            VALUES(FactOrders[customer_id]),
            CALCULATE(DISTINCTCOUNT(FactOrders[order_id]), FactOrders[order_status] <> "Cancelled") > 1
        )
    )
)

// 9. Repeat Purchase Rate %
Repeat Purchase Rate % = 
VAR TotalPurchasers = CALCULATE(DISTINCTCOUNT(FactOrders[customer_id]), FactOrders[order_status] <> "Cancelled")
RETURN
DIVIDE([Repeat Customers], TotalPurchasers, 0)
```

### Operational & QA Metrics

```dax
// 10. Cancellation Rate %
Cancellation Rate % = 
VAR TotalAllOrders = COUNT(FactOrders[order_id])
VAR CancelledOrders = CALCULATE(COUNT(FactOrders[order_id]), FactOrders[order_status] = "Cancelled")
RETURN
DIVIDE(CancelledOrders, TotalAllOrders, 0)

// 11. Return Rate %
Return Rate % = 
VAR TotalValid = [Total Orders]
VAR ReturnedOrders = CALCULATE(DISTINCTCOUNT(FactOrders[order_id]), FactOrders[order_status] = "Returned")
RETURN
DIVIDE(ReturnedOrders, TotalValid, 0)
```

---

## 4. Dashboard Page Layout Specifications

### Page 1: Executive Overview

* **Purpose**: High-level financial performance and sales momentum for executive stakeholders.
* **Top Header Slicers**:
  * Date Range Picker (Between Slider)
  * Customer Segment (`VIP`, `Regular`, `New`)
  * Order Status (`Delivered`, `Processing`, `Returned`, `Cancelled`)
* **Visual Layout Grid**:
  * **Top Banner (Row 1)**: 4 KPI Cards:
    1. `Total Revenue` (formatted as ₹ Lakhs/Cr)
    2. `Total Orders`
    3. `Average Order Value` (AOV)
    4. `Gross Margin %`
  * **Middle Section (Row 2)**:
    * **Left (60% width)**: Line & Clustered Column Chart — Monthly `Total Revenue` vs `Revenue MoM Growth %`.
    * **Right (40% width)**: Donut Chart — `Total Revenue` by `DimCategories[category_name]`.
  * **Bottom Section (Row 3)**:
    * **Left (50% width)**: Horizontal Bar Chart — Top 10 `DimProducts[product_name]` by `Total Revenue`.
    * **Right (50% width)**: Map / Bar Chart — `Total Revenue` by `DimCustomers[city]`.

---

### Page 2: Customer Insights & Retention

* **Purpose**: Customer segmentation, lifetime value (LTV), and cohort purchase behavior.
* **Top Header Slicers**:
  * Date Range Picker
  * Customer Segment
  * Gender (`Female`, `Male`)
* **Visual Layout Grid**:
  * **Top Banner (Row 1)**: 4 KPI Cards:
    1. `Total Registered Customers`
    2. `Purchasing Customers`
    3. `Repeat Customers`
    4. `Repeat Purchase Rate %`
  * **Middle Section (Row 2)**:
    * **Left (50% width)**: Bar Chart — `Total Revenue` and `Average Order Value` by `DimCustomers[segment]`.
    * **Right (50% width)**: Donut / Pie Chart — `Repeat Customers` vs `One-Time Buyers`.
  * **Bottom Section (Row 3)**:
    * **Left (60% width)**: Matrix Visual — Monthly Signup Cohort Retention Matrix (Rows: Signup Month, Columns: Relative Order Month 0..N, Values: `% Retained`).
    * **Right (40% width)**: Table Visual — Top 20 High-LTV Customers (`Customer Name`, `Segment`, `City`, `Total Orders`, `Total Spend`, `CLV Rank`).

---

### Page 3: Product & Operations

* **Purpose**: Catalog margins, size/color variant performance, cancellation/return trends, and payment mix.
* **Top Header Slicers**:
  * Date Range Picker
  * Product Category
  * Color
  * Active Flag (`Active (1)`, `Discontinued (0)`)
  * *(Note: Brand slicer is intentionally omitted as House of Rekha is a single-brand luxury boutique)*
* **Visual Layout Grid**:
  * **Top Banner (Row 1)**: 4 KPI Cards:
    1. `Gross Profit`
    2. `Gross Margin %`
    3. `Cancellation Rate %`
    4. `Return Rate %`
  * **Middle Section (Row 2)**:
    * **Left (50% width)**: Matrix / Table — Category Performance Summary (`Category`, `Units Sold`, `Gross Revenue`, `Gross Profit`, `Gross Margin %`, `Return Rate %`).
    * **Right (50% width)**: Donut Chart — `Total Revenue` Share by `FactPayments[payment_method]` (UPI, Credit Card, Net Banking, Debit Card, Wallet).
  * **Bottom Section (Row 3)**:
    * **Left (50% width)**: Bar Chart — Order Value Tier Breakdown (`Entry <15K`, `Mid 15K-35K`, `Premium 35K+`).
    * **Right (50% width)**: Horizontal Bar Chart — Bottom 10 Underperforming Active Products by Revenue.

---

## 5. Verification & Final Checklist

Before publishing the `.pbix` file to Power BI Service:

1. **Verify Relationships**: Confirm all foreign key linkages are single-direction `1:*` with `DimDate` properly set as the official Date Table.
2. **Format Measures**: Ensure currency measures are formatted as `₹#,##0.00` and percentage measures as `0.0%`.
3. **Tooltip Enhancements**: Add custom tooltips on bar charts showing `Units Sold` and `Realized ASP`.
4. **Theme File**: Save color codes (`#800020`, `#D4AF37`, `#FDFBF7`, `#2C2C2C`) as a custom Power BI JSON Theme file for 1-click styling.
