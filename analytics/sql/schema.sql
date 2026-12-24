-- =============================================================================
-- House of Rekha - E-Commerce Analytics Database Schema
-- Compatible with MySQL 8.0+ and PostgreSQL 12+
-- =============================================================================
-- NOTE: The column `is_real_product` in table `products` explicitly distinguishes
-- real site SKUs (1 = extracted from products.ts) from synthetic additions (0 = generated).
-- =============================================================================

-- Drop tables if re-initializing (in reverse dependency order)
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS categories;

-- -----------------------------------------------------------------------------
-- Table 1: categories
-- -----------------------------------------------------------------------------
CREATE TABLE categories (
    category_id VARCHAR(10) PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT
);

-- -----------------------------------------------------------------------------
-- Table 2: customers
-- -----------------------------------------------------------------------------
CREATE TABLE customers (
    customer_id VARCHAR(20) PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20),
    gender VARCHAR(10),
    city VARCHAR(50),
    signup_date DATE NOT NULL,
    segment VARCHAR(20) NOT NULL -- 'New', 'Regular', 'VIP'
);

-- -----------------------------------------------------------------------------
-- Table 3: products
-- -----------------------------------------------------------------------------
CREATE TABLE products (
    product_id VARCHAR(20) PRIMARY KEY,
    base_product_id VARCHAR(20) NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    category_id VARCHAR(10) NOT NULL,
    size VARCHAR(10) NOT NULL, -- 'XS', 'S', 'M', 'L', 'XL', 'XXL'
    color VARCHAR(50) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    brand VARCHAR(50) NOT NULL DEFAULT 'House of Rekha',
    description TEXT,
    is_real_product INT NOT NULL DEFAULT 1, -- 1 = Real site product, 0 = Synthetic addition
    launch_date DATE NOT NULL,
    active_flag INT NOT NULL DEFAULT 1, -- 1 = Active, 0 = Discontinued
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE
);

-- -----------------------------------------------------------------------------
-- Table 4: orders
-- -----------------------------------------------------------------------------
CREATE TABLE orders (
    order_id VARCHAR(20) PRIMARY KEY,
    customer_id VARCHAR(20) NOT NULL,
    order_date TIMESTAMP NOT NULL,
    order_status VARCHAR(20) NOT NULL, -- 'Delivered', 'Cancelled', 'Returned', 'Processing'
    subtotal DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    shipping_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    order_total DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
);

-- -----------------------------------------------------------------------------
-- Table 5: order_items
-- -----------------------------------------------------------------------------
CREATE TABLE order_items (
    order_item_id VARCHAR(20) PRIMARY KEY,
    order_id VARCHAR(20) NOT NULL,
    product_id VARCHAR(20) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- -----------------------------------------------------------------------------
-- Table 6: payments
-- -----------------------------------------------------------------------------
CREATE TABLE payments (
    payment_id VARCHAR(20) PRIMARY KEY,
    order_id VARCHAR(20) NOT NULL,
    payment_date TIMESTAMP NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- 'Credit Card', 'UPI', 'Net Banking', 'Debit Card', 'Wallet'
    payment_status VARCHAR(20) NOT NULL, -- 'Completed', 'Refunded', 'Failed'
    amount DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
);

-- =============================================================================
-- Performance Optimization Indexes
-- =============================================================================

-- Product & Category Queries
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_real ON products(is_real_product);
CREATE INDEX idx_products_base_id ON products(base_product_id);

-- Customer Filtering & Segmentation
CREATE INDEX idx_customers_signup_date ON customers(signup_date);
CREATE INDEX idx_customers_segment ON customers(segment);
CREATE INDEX idx_customers_city ON customers(city);

-- Order Filtering & Date Range Scans
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_order_date ON orders(order_date);
CREATE INDEX idx_orders_status ON orders(order_status);

-- Order Items Joins
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- Payments Joins & Method Analysis
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_status_method ON payments(payment_status, payment_method);
