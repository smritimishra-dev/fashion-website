-- =============================================================================
-- House of Rekha - Luxury Indian Couture Boutique
-- Business Intelligence & Strategic SQL Query Suite (36 Queries)
-- =============================================================================
-- NOTE ON CANCELLED ORDERS: In accordance with standard retail analytics rules,
-- orders with order_status = 'Cancelled' are excluded from revenue computations
-- unless the query is explicitly analyzing cancellations/refunds.
-- =============================================================================

-- =============================================================================
-- SECTION 1: REVENUE & SALES PERFORMANCE
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Query 1: Total Revenue, Total Orders, Total Units Sold, and Overall AOV
-- -----------------------------------------------------------------------------
SELECT 
    COUNT(DISTINCT o.order_id) AS total_orders,
    SUM(oi.quantity) AS total_units_sold,
    SUM(o.order_total) AS total_revenue,
    ROUND(AVG(o.order_total), 2) AS overall_aov
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
WHERE o.order_status != 'Cancelled';

-- -----------------------------------------------------------------------------
-- Query 2: Monthly Revenue & Order Volume Trend
-- -----------------------------------------------------------------------------
SELECT 
    DATE_FORMAT(o.order_date, '%Y-%m') AS order_month,
    COUNT(DISTINCT o.order_id) AS total_orders,
    SUM(o.order_total) AS monthly_revenue,
    ROUND(AVG(o.order_total), 2) AS monthly_aov
FROM orders o
WHERE o.order_status != 'Cancelled'
GROUP BY DATE_FORMAT(o.order_date, '%Y-%m')
ORDER BY order_month;

-- -----------------------------------------------------------------------------
-- Query 3: Month-over-Month (MoM) Revenue Growth Rate %
-- -----------------------------------------------------------------------------
WITH monthly_rev AS (
    SELECT 
        DATE_FORMAT(order_date, '%Y-%m') AS order_month,
        SUM(order_total) AS revenue
    FROM orders
    WHERE order_status != 'Cancelled'
    GROUP BY DATE_FORMAT(order_date, '%Y-%m')
)
SELECT 
    order_month,
    revenue,
    LAG(revenue, 1) OVER (ORDER BY order_month) AS prior_month_revenue,
    ROUND(
        (revenue - LAG(revenue, 1) OVER (ORDER BY order_month)) / 
        LAG(revenue, 1) OVER (ORDER BY order_month) * 100.0, 
    2) AS mom_growth_pct
FROM monthly_rev
ORDER BY order_month;

-- -----------------------------------------------------------------------------
-- Query 4: Revenue Distribution by Day of Week
-- -----------------------------------------------------------------------------
SELECT 
    DAYNAME(order_date) AS day_of_week,
    COUNT(order_id) AS total_orders,
    SUM(order_total) AS total_revenue,
    ROUND(AVG(order_total), 2) AS avg_order_value
FROM orders
WHERE order_status != 'Cancelled'
GROUP BY DAYNAME(order_date), DAYOFWEEK(order_date)
ORDER BY DAYOFWEEK(order_date);

-- -----------------------------------------------------------------------------
-- Query 5: Quarterly Revenue & Order Volume Breakdown
-- -----------------------------------------------------------------------------
SELECT 
    CONCAT(YEAR(order_date), ' Q', QUARTER(order_date)) AS year_quarter,
    COUNT(order_id) AS total_orders,
    SUM(order_total) AS total_revenue,
    ROUND(AVG(order_total), 2) AS quarterly_aov
FROM orders
WHERE order_status != 'Cancelled'
GROUP BY YEAR(order_date), QUARTER(order_date)
ORDER BY YEAR(order_date), QUARTER(order_date);

-- -----------------------------------------------------------------------------
-- Query 6: Monthly Average Order Value (AOV) Trend
-- -----------------------------------------------------------------------------
SELECT 
    DATE_FORMAT(order_date, '%Y-%m') AS order_month,
    COUNT(order_id) AS order_count,
    ROUND(AVG(subtotal), 2) AS avg_subtotal,
    ROUND(AVG(discount_amount), 2) AS avg_discount,
    ROUND(AVG(order_total), 2) AS avg_order_total
FROM orders
WHERE order_status != 'Cancelled'
GROUP BY DATE_FORMAT(order_date, '%Y-%m')
ORDER BY order_month;

-- -----------------------------------------------------------------------------
-- Query 7: Discount Impact & Penetration by Month
-- -----------------------------------------------------------------------------
SELECT 
    DATE_FORMAT(order_date, '%Y-%m') AS order_month,
    COUNT(order_id) AS total_orders,
    SUM(CASE WHEN discount_amount > 0 THEN 1 ELSE 0 END) AS discounted_orders_count,
    ROUND(SUM(CASE WHEN discount_amount > 0 THEN 1 ELSE 0 END) * 100.0 / COUNT(order_id), 2) AS discounted_order_pct,
    SUM(subtotal) AS gross_subtotal,
    SUM(discount_amount) AS total_discount_given,
    ROUND(SUM(discount_amount) * 100.0 / NULLIF(SUM(subtotal), 0), 2) AS effective_discount_rate_pct
FROM orders
WHERE order_status != 'Cancelled'
GROUP BY DATE_FORMAT(order_date, '%Y-%m')
ORDER BY order_month;

-- -----------------------------------------------------------------------------
-- Query 8: Overall Order Status Breakdown & Percentage Distribution
-- -----------------------------------------------------------------------------
SELECT 
    order_status,
    COUNT(order_id) AS order_count,
    SUM(order_total) AS total_value,
    ROUND(COUNT(order_id) * 100.0 / SUM(COUNT(order_id)) OVER(), 2) AS status_share_pct
FROM orders
GROUP BY order_status
ORDER BY order_count DESC;


-- =============================================================================
-- SECTION 2: PRODUCT & CATEGORY PERFORMANCE
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Query 9: Top 10 Products (Base Products) by Units Sold
-- -----------------------------------------------------------------------------
SELECT 
    p.base_product_id,
    p.product_name,
    c.category_name,
    p.is_real_product,
    SUM(oi.quantity) AS total_units_sold,
    SUM(oi.total_price) AS total_gross_revenue
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE o.order_status != 'Cancelled'
GROUP BY p.base_product_id, p.product_name, c.category_name, p.is_real_product
ORDER BY total_units_sold DESC
LIMIT 10;

-- -----------------------------------------------------------------------------
-- Query 10: Top 10 Products (Base Products) by Revenue Contribution
-- -----------------------------------------------------------------------------
SELECT 
    p.base_product_id,
    p.product_name,
    c.category_name,
    p.unit_price,
    SUM(oi.quantity) AS units_sold,
    SUM(oi.total_price) AS total_revenue
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE o.order_status != 'Cancelled'
GROUP BY p.base_product_id, p.product_name, c.category_name, p.unit_price
ORDER BY total_revenue DESC
LIMIT 10;

-- -----------------------------------------------------------------------------
-- Query 11: Category Performance Summary with % Share of Total Revenue
-- -----------------------------------------------------------------------------
WITH cat_sales AS (
    SELECT 
        c.category_id,
        c.category_name,
        COUNT(DISTINCT o.order_id) AS total_orders,
        SUM(oi.quantity) AS units_sold,
        SUM(oi.total_price) AS category_revenue
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.order_id
    JOIN products p ON oi.product_id = p.product_id
    JOIN categories c ON p.category_id = c.category_id
    WHERE o.order_status != 'Cancelled'
    GROUP BY c.category_id, c.category_name
)
SELECT 
    category_id,
    category_name,
    total_orders,
    units_sold,
    category_revenue,
    ROUND(category_revenue * 100.0 / SUM(category_revenue) OVER(), 2) AS revenue_share_pct
FROM cat_sales
ORDER BY category_revenue DESC;

-- -----------------------------------------------------------------------------
-- Query 12: Bottom 10 Underperforming Active Base Products by Revenue
-- -----------------------------------------------------------------------------
SELECT 
    p.base_product_id,
    p.product_name,
    c.category_name,
    p.unit_price,
    COALESCE(SUM(oi.quantity), 0) AS units_sold,
    COALESCE(SUM(oi.total_price), 0) AS total_revenue
FROM products p
JOIN categories c ON p.category_id = c.category_id
LEFT JOIN order_items oi ON p.product_id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.order_id AND o.order_status != 'Cancelled'
WHERE p.active_flag = 1
GROUP BY p.base_product_id, p.product_name, c.category_name, p.unit_price
ORDER BY total_revenue ASC, units_sold ASC
LIMIT 10;

-- -----------------------------------------------------------------------------
-- Query 13: Dead Stock Analysis — Active Size Variants Never Ordered
-- -----------------------------------------------------------------------------
SELECT 
    p.product_id,
    p.base_product_id,
    p.product_name,
    c.category_name,
    p.size,
    p.color,
    p.unit_price,
    p.launch_date
FROM products p
JOIN categories c ON p.category_id = c.category_id
LEFT JOIN order_items oi ON p.product_id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.order_id AND o.order_status != 'Cancelled'
WHERE p.active_flag = 1 
  AND oi.order_item_id IS NULL
ORDER BY p.launch_date ASC, p.product_name ASC;

-- -----------------------------------------------------------------------------
-- Query 14: Gross Profit Margin & Margin % by Base Product
-- -----------------------------------------------------------------------------
SELECT 
    p.base_product_id,
    p.product_name,
    c.category_name,
    SUM(oi.quantity) AS units_sold,
    SUM(oi.total_price) AS total_revenue,
    SUM(oi.quantity * p.unit_cost) AS total_cogs,
    SUM(oi.total_price) - SUM(oi.quantity * p.unit_cost) AS gross_profit,
    ROUND(
        (SUM(oi.total_price) - SUM(oi.quantity * p.unit_cost)) * 100.0 / NULLIF(SUM(oi.total_price), 0),
    2) AS gross_margin_pct
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE o.order_status != 'Cancelled'
GROUP BY p.base_product_id, p.product_name, c.category_name
ORDER BY gross_profit DESC;

-- -----------------------------------------------------------------------------
-- Query 15: Monthly Category Revenue Trend
-- -----------------------------------------------------------------------------
SELECT 
    DATE_FORMAT(o.order_date, '%Y-%m') AS order_month,
    c.category_name,
    SUM(oi.total_price) AS category_revenue
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE o.order_status != 'Cancelled'
GROUP BY DATE_FORMAT(o.order_date, '%Y-%m'), c.category_name
ORDER BY order_month ASC, category_revenue DESC;

-- -----------------------------------------------------------------------------
-- Query 16: Best-Selling Colorways Across Catalog
-- -----------------------------------------------------------------------------
SELECT 
    p.color,
    COUNT(DISTINCT p.base_product_id) AS product_count,
    SUM(oi.quantity) AS total_units_sold,
    SUM(oi.total_price) AS total_revenue
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN products p ON oi.product_id = p.product_id
WHERE o.order_status != 'Cancelled'
GROUP BY p.color
ORDER BY total_revenue DESC;

-- -----------------------------------------------------------------------------
-- Query 17: Catalog Health — Active vs Discontinued Status by Category
-- -----------------------------------------------------------------------------
SELECT 
    c.category_name,
    SUM(CASE WHEN p.active_flag = 1 THEN 1 ELSE 0 END) AS active_variants_count,
    SUM(CASE WHEN p.active_flag = 0 THEN 1 ELSE 0 END) AS discontinued_variants_count,
    ROUND(SUM(CASE WHEN p.active_flag = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(p.product_id), 2) AS active_variant_pct
FROM products p
JOIN categories c ON p.category_id = c.category_id
GROUP BY c.category_name
ORDER BY c.category_name;

-- -----------------------------------------------------------------------------
-- Query 18: List Price vs Realized Average Selling Price (ASP) by Category
-- -----------------------------------------------------------------------------
SELECT 
    c.category_name,
    ROUND(AVG(p.unit_price), 2) AS avg_catalog_list_price,
    ROUND(SUM(oi.total_price) / SUM(oi.quantity), 2) AS avg_realized_asp,
    ROUND(
        (SUM(oi.total_price) / SUM(oi.quantity)) * 100.0 / AVG(p.unit_price),
    2) AS realization_rate_pct
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN categories c ON p.category_id = c.category_id
WHERE o.order_status != 'Cancelled'
GROUP BY c.category_name
ORDER BY avg_catalog_list_price DESC;


-- =============================================================================
-- SECTION 3: CUSTOMER BEHAVIOR & RETENTION
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Query 19: Conversion Funnel — Registered vs Purchasing Customers
-- -----------------------------------------------------------------------------
SELECT 
    COUNT(c.customer_id) AS total_registered_customers,
    COUNT(DISTINCT o.customer_id) AS purchasing_customers,
    COUNT(c.customer_id) - COUNT(DISTINCT o.customer_id) AS zero_order_customers,
    ROUND(COUNT(DISTINCT o.customer_id) * 100.0 / COUNT(c.customer_id), 2) AS customer_conversion_rate_pct
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.order_status != 'Cancelled';

-- -----------------------------------------------------------------------------
-- Query 20: Repeat vs. One-Time Buyers Distribution
-- -----------------------------------------------------------------------------
WITH customer_orders AS (
    SELECT 
        customer_id,
        COUNT(order_id) AS order_count
    FROM orders
    WHERE order_status != 'Cancelled'
    GROUP BY customer_id
)
SELECT 
    CASE 
        WHEN order_count = 1 THEN '1 Order (One-time Buyer)'
        WHEN order_count = 2 THEN '2 Orders'
        WHEN order_count BETWEEN 3 AND 5 THEN '3-5 Orders'
        ELSE '6+ Orders (Power VIP)'
    END AS buyer_tier,
    COUNT(customer_id) AS customer_count,
    ROUND(COUNT(customer_id) * 100.0 / SUM(COUNT(customer_id)) OVER(), 2) AS customer_pct
FROM customer_orders
GROUP BY 
    CASE 
        WHEN order_count = 1 THEN '1 Order (One-time Buyer)'
        WHEN order_count = 2 THEN '2 Orders'
        WHEN order_count BETWEEN 3 AND 5 THEN '3-5 Orders'
        ELSE '6+ Orders (Power VIP)'
    END
ORDER BY customer_count DESC;

-- -----------------------------------------------------------------------------
-- Query 21: Overall Repeat Purchase Rate %
-- -----------------------------------------------------------------------------
WITH buyer_counts AS (
    SELECT 
        customer_id,
        COUNT(order_id) AS valid_orders
    FROM orders
    WHERE order_status != 'Cancelled'
    GROUP BY customer_id
)
SELECT 
    COUNT(customer_id) AS total_purchasing_customers,
    SUM(CASE WHEN valid_orders > 1 THEN 1 ELSE 0 END) AS repeat_customers,
    ROUND(SUM(CASE WHEN valid_orders > 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(customer_id), 2) AS repeat_purchase_rate_pct
FROM buyer_counts;

-- -----------------------------------------------------------------------------
-- Query 22: Customer Lifetime Value (CLV) Ranking
-- -----------------------------------------------------------------------------
SELECT 
    c.customer_id,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    c.segment,
    c.city,
    COUNT(o.order_id) AS total_orders,
    SUM(o.order_total) AS total_lifetime_spend,
    ROUND(AVG(o.order_total), 2) AS customer_aov,
    DENSE_RANK() OVER (ORDER BY SUM(o.order_total) DESC) AS clv_rank
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_status != 'Cancelled'
GROUP BY c.customer_id, c.first_name, c.last_name, c.segment, c.city
ORDER BY clv_rank ASC
LIMIT 15;

-- -----------------------------------------------------------------------------
-- Query 23: Average Revenue and Orders per Customer by Segment
-- -----------------------------------------------------------------------------
SELECT 
    c.segment,
    COUNT(DISTINCT c.customer_id) AS total_customers_in_segment,
    COUNT(DISTINCT o.order_id) AS total_orders_placed,
    SUM(o.order_total) AS segment_revenue,
    ROUND(SUM(o.order_total) / COUNT(DISTINCT c.customer_id), 2) AS avg_revenue_per_customer,
    ROUND(COUNT(DISTINCT o.order_id) * 1.0 / COUNT(DISTINCT c.customer_id), 2) AS avg_orders_per_customer
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.order_status != 'Cancelled'
GROUP BY c.segment
ORDER BY segment_revenue DESC;

-- -----------------------------------------------------------------------------
-- Query 24: New vs. Returning Customer Revenue Contribution by Month
-- -----------------------------------------------------------------------------
WITH customer_first_order AS (
    SELECT 
        customer_id,
        MIN(order_date) AS first_order_date
    FROM orders
    WHERE order_status != 'Cancelled'
    GROUP BY customer_id
),
classified_orders AS (
    SELECT 
        o.order_id,
        o.order_total,
        DATE_FORMAT(o.order_date, '%Y-%m') AS order_month,
        CASE 
            WHEN DATE_FORMAT(o.order_date, '%Y-%m') = DATE_FORMAT(f.first_order_date, '%Y-%m') 
            THEN 'New Customer' 
            ELSE 'Returning Customer' 
        END AS customer_type
    FROM orders o
    JOIN customer_first_order f ON o.customer_id = f.customer_id
    WHERE o.order_status != 'Cancelled'
)
SELECT 
    order_month,
    customer_type,
    COUNT(order_id) AS order_count,
    SUM(order_total) AS monthly_revenue
FROM classified_orders
GROUP BY order_month, customer_type
ORDER BY order_month ASC, customer_type DESC;

-- -----------------------------------------------------------------------------
-- Query 25: Monthly Cohort Retention Analysis
-- -----------------------------------------------------------------------------
WITH customer_cohorts AS (
    SELECT 
        customer_id,
        DATE_FORMAT(signup_date, '%Y-%m') AS cohort_month
    FROM customers
),
cohort_activity AS (
    SELECT 
        cc.cohort_month,
        DATE_FORMAT(o.order_date, '%Y-%m') AS activity_month,
        COUNT(DISTINCT o.customer_id) AS active_customers
    FROM customer_cohorts cc
    JOIN orders o ON cc.customer_id = o.customer_id
    WHERE o.order_status != 'Cancelled'
    GROUP BY cc.cohort_month, DATE_FORMAT(o.order_date, '%Y-%m')
)
SELECT 
    cohort_month,
    activity_month,
    active_customers
FROM cohort_activity
ORDER BY cohort_month ASC, activity_month ASC;

-- -----------------------------------------------------------------------------
-- Query 26: Churn Alert — Customers Inactive for 90+ Days
-- -----------------------------------------------------------------------------
WITH max_dataset_date AS (
    SELECT MAX(order_date) AS max_date FROM orders
),
customer_recency AS (
    SELECT 
        c.customer_id,
        CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
        c.email,
        c.segment,
        MAX(o.order_date) AS last_order_date,
        DATEDIFF((SELECT max_date FROM max_dataset_date), MAX(o.order_date)) AS days_since_last_order,
        SUM(o.order_total) AS lifetime_spend
    FROM customers c
    JOIN orders o ON c.customer_id = o.customer_id
    WHERE o.order_status != 'Cancelled'
    GROUP BY c.customer_id, c.first_name, c.last_name, c.email, c.segment
)
SELECT 
    customer_id,
    customer_name,
    email,
    segment,
    last_order_date,
    days_since_last_order,
    lifetime_spend
FROM customer_recency
WHERE days_since_last_order >= 90
ORDER BY lifetime_spend DESC;

-- -----------------------------------------------------------------------------
-- Query 27: RFM (Recency, Frequency, Monetary) Score Inputs per Customer
-- -----------------------------------------------------------------------------
WITH reference_date AS (
    SELECT MAX(order_date) AS ref_dt FROM orders
)
SELECT 
    c.customer_id,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    c.segment,
    DATEDIFF((SELECT ref_dt FROM reference_date), MAX(o.order_date)) AS recency_days,
    COUNT(o.order_id) AS frequency_orders,
    SUM(o.order_total) AS monetary_value
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_status != 'Cancelled'
GROUP BY c.customer_id, c.first_name, c.last_name, c.segment
ORDER BY monetary_value DESC;

-- -----------------------------------------------------------------------------
-- Query 28: Average Days Elapsed Between Customer First and Second Order
-- -----------------------------------------------------------------------------
WITH ranked_orders AS (
    SELECT 
        customer_id,
        order_date,
        ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS order_seq
    FROM orders
    WHERE order_status != 'Cancelled'
),
first_second AS (
    SELECT 
        o1.customer_id,
        o1.order_date AS first_order,
        o2.order_date AS second_order,
        DATEDIFF(o2.order_date, o1.order_date) AS days_between
    FROM ranked_orders o1
    JOIN ranked_orders o2 ON o1.customer_id = o2.customer_id AND o1.order_seq = 1 AND o2.order_seq = 2
)
SELECT 
    COUNT(customer_id) AS repeat_customers_count,
    ROUND(AVG(days_between), 1) AS avg_days_to_second_order,
    MIN(days_between) AS min_days,
    MAX(days_between) AS max_days
FROM first_second;

-- -----------------------------------------------------------------------------
-- Query 29: Top 10 Cities by Total Revenue and Customer Base
-- -----------------------------------------------------------------------------
SELECT 
    c.city,
    COUNT(DISTINCT c.customer_id) AS total_customers,
    COUNT(o.order_id) AS total_orders,
    SUM(o.order_total) AS total_revenue,
    ROUND(AVG(o.order_total), 2) AS city_aov
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_status != 'Cancelled'
GROUP BY c.city
ORDER BY total_revenue DESC
LIMIT 10;


-- =============================================================================
-- SECTION 4: PAYMENTS & OPERATIONS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Query 30: Revenue & Market Share by Payment Method
-- -----------------------------------------------------------------------------
SELECT 
    p.payment_method,
    COUNT(p.payment_id) AS total_transactions,
    SUM(p.amount) AS total_processed_amount,
    ROUND(SUM(p.amount) * 100.0 / SUM(SUM(p.amount)) OVER(), 2) AS revenue_share_pct
FROM payments p
JOIN orders o ON p.order_id = o.order_id
WHERE o.order_status != 'Cancelled'
GROUP BY p.payment_method
ORDER BY total_processed_amount DESC;

-- -----------------------------------------------------------------------------
-- Query 31: Payment Failure & Refund Rate by Payment Method
-- -----------------------------------------------------------------------------
SELECT 
    payment_method,
    COUNT(payment_id) AS total_attempts,
    SUM(CASE WHEN payment_status = 'Completed' THEN 1 ELSE 0 END) AS successful_payments,
    SUM(CASE WHEN payment_status = 'Refunded' THEN 1 ELSE 0 END) AS refunded_payments,
    SUM(CASE WHEN payment_status = 'Failed' THEN 1 ELSE 0 END) AS failed_payments,
    ROUND(
        (SUM(CASE WHEN payment_status IN ('Refunded', 'Failed') THEN 1 ELSE 0 END)) * 100.0 / COUNT(payment_id), 
    2) AS failure_or_refund_rate_pct
FROM payments
GROUP BY payment_method
ORDER BY total_attempts DESC;

-- -----------------------------------------------------------------------------
-- Query 32: Monthly Cancellation Rate Trend
-- -----------------------------------------------------------------------------
SELECT 
    DATE_FORMAT(order_date, '%Y-%m') AS order_month,
    COUNT(order_id) AS total_orders,
    SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
    ROUND(SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) * 100.0 / COUNT(order_id), 2) AS cancellation_rate_pct
FROM orders
GROUP BY DATE_FORMAT(order_date, '%Y-%m')
ORDER BY order_month;

-- -----------------------------------------------------------------------------
-- Query 33: Product Return Rate by Category
-- -----------------------------------------------------------------------------
SELECT 
    c.category_name,
    COUNT(DISTINCT o.order_id) AS total_category_orders,
    SUM(CASE WHEN o.order_status = 'Returned' THEN 1 ELSE 0 END) AS returned_orders,
    ROUND(SUM(CASE WHEN o.order_status = 'Returned' THEN 1 ELSE 0 END) * 100.0 / COUNT(DISTINCT o.order_id), 2) AS return_rate_pct
FROM orders o
JOIN order_items oi ON o.order_id = oi.order_id
JOIN products p ON oi.product_id = p.product_id
JOIN categories c ON p.category_id = c.category_id
GROUP BY c.category_name
ORDER BY return_rate_pct DESC;

-- -----------------------------------------------------------------------------
-- Query 34: Luxury Order Value Tier Distribution
-- -----------------------------------------------------------------------------
SELECT 
    CASE 
        WHEN order_total < 15000 THEN 'Entry Luxury (< ₹15,000)'
        WHEN order_total BETWEEN 15000 AND 35000 THEN 'Mid Luxury (₹15,000 - ₹35,000)'
        ELSE 'High Luxury (₹35,000+)'
    END AS price_tier,
    COUNT(order_id) AS order_count,
    SUM(order_total) AS total_revenue,
    ROUND(COUNT(order_id) * 100.0 / SUM(COUNT(order_id)) OVER(), 2) AS order_share_pct,
    ROUND(SUM(order_total) * 100.0 / SUM(SUM(order_total)) OVER(), 2) AS revenue_share_pct
FROM orders
WHERE order_status != 'Cancelled'
GROUP BY 
    CASE 
        WHEN order_total < 15000 THEN 'Entry Luxury (< ₹15,000)'
        WHEN order_total BETWEEN 15000 AND 35000 THEN 'Mid Luxury (₹15,000 - ₹35,000)'
        ELSE 'High Luxury (₹35,000+)'
    END
ORDER BY total_revenue DESC;

-- -----------------------------------------------------------------------------
-- Query 35: Fulfillment Status vs Payment Status Consistency Check
-- -----------------------------------------------------------------------------
SELECT 
    o.order_status,
    p.payment_status,
    COUNT(o.order_id) AS count_records,
    SUM(o.order_total) AS total_order_value
FROM orders o
JOIN payments p ON o.order_id = p.order_id
GROUP BY o.order_status, p.payment_status
ORDER BY o.order_status, p.payment_status;


-- =============================================================================
-- SECTION 5: DATA PROVENANCE (QA)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Query 36: Data Provenance QA — Real vs. Synthetic Product Contribution
-- -----------------------------------------------------------------------------
SELECT 
    CASE 
        WHEN p.is_real_product = 1 THEN 'Real Site SKU (products.ts)'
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
