import csv
import random
from datetime import datetime, timedelta
import os

# Set seed for reproducibility
random.seed(42)

# Ensure target directories exist
output_dir = os.path.join("analytics", "data")
os.makedirs(output_dir, exist_ok=True)

# ---------------------------------------------------------
# 1. Categories
# ---------------------------------------------------------
categories_data = [
    {
        "category_id": "CAT01",
        "category_name": "Anarkali & Suits",
        "description": "Traditional and modern Anarkalis, sharara sets, and suit ensembles."
    },
    {
        "category_id": "CAT02",
        "category_name": "Lehenga & Choli",
        "description": "Royal bridal and festive lehenga choli sets with intricate hand embroidery."
    },
    {
        "category_id": "CAT03",
        "category_name": "Sarees",
        "description": "Elegant bridal, silk, organza, and tissue sarees paired with artisan blouses."
    },
    {
        "category_id": "CAT04",
        "category_name": "Indo-Western Fusion",
        "description": "Modern luxury fusion wear including capes, jacket sets, and drapes."
    },
    {
        "category_id": "CAT05",
        "category_name": "Party Wear & Gowns",
        "description": "Couture gowns, sequined dresses, and evening partywear ensembles."
    }
]

# Write categories.csv
cat_file = os.path.join(output_dir, "categories.csv")
with open(cat_file, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["category_id", "category_name", "description"])
    writer.writeheader()
    writer.writerows(categories_data)

# Map category name to category_id
cat_map = {c["category_name"]: c["category_id"] for c in categories_data}

# ---------------------------------------------------------
# 2. Base Products (20 Real + 15 Synthetic)
# ---------------------------------------------------------
real_products = [
    {
        "base_id": "BP-001",
        "name": "Anarkali Kurti",
        "price": 10000,
        "desc": "Classic black anarkali with golden border",
        "cat_name": "Anarkali & Suits",
        "color": "Black",
        "launch_date": "2023-01-15",
        "is_real": 1
    },
    {
        "base_id": "BP-002",
        "name": "Jacket Lehenga Set",
        "price": 45000,
        "desc": "Mirror Jacket Lehenga Set",
        "cat_name": "Lehenga & Choli",
        "color": "Gold",
        "launch_date": "2023-02-10",
        "is_real": 1
    },
    {
        "base_id": "BP-003",
        "name": "Lehenga Choli",
        "price": 25000,
        "desc": "Royal Green lehenga with hand-stitched details",
        "cat_name": "Lehenga & Choli",
        "color": "Royal Green",
        "launch_date": "2023-03-01",
        "is_real": 1
    },
    {
        "base_id": "BP-004",
        "name": "Bridal Sarees",
        "price": 18000,
        "desc": "Elegant golden saree paired with contrasting red blouse",
        "cat_name": "Sarees",
        "color": "Gold & Red",
        "launch_date": "2023-01-20",
        "is_real": 1
    },
    {
        "base_id": "BP-005",
        "name": "Flow Of Light Blue",
        "price": 12000,
        "desc": "Blue Chiffon Cape Floor",
        "cat_name": "Indo-Western Fusion",
        "color": "Light Blue",
        "launch_date": "2023-04-05",
        "is_real": 1
    },
    {
        "base_id": "BP-006",
        "name": "Indo Western Ensemble",
        "price": 9500,
        "desc": "Pink Silk Zari Collared Embroidered Coat And Pant",
        "cat_name": "Indo-Western Fusion",
        "color": "Pink",
        "launch_date": "2023-05-12",
        "is_real": 1
    },
    {
        "base_id": "BP-007",
        "name": "Anarkali Gown",
        "price": 11000,
        "desc": "Anarkali Gown with embroidery for parties",
        "cat_name": "Party Wear & Gowns",
        "color": "As Shown",
        "launch_date": "2023-03-25",
        "is_real": 1
    },
    {
        "base_id": "BP-008",
        "name": "Black Printed Anarkali Suit",
        "price": 36000,
        "desc": "Organza anarkali, featuring exquisite embroidery",
        "cat_name": "Anarkali & Suits",
        "color": "Black",
        "launch_date": "2023-06-18",
        "is_real": 1
    },
    {
        "base_id": "BP-009",
        "name": "Golden Tissue Anarkali Gown",
        "price": 13000,
        "desc": "Hand Embroidered Sequins & Silk Border Detailing",
        "cat_name": "Anarkali & Suits",
        "color": "Gold",
        "launch_date": "2023-07-02",
        "is_real": 1
    },
    {
        "base_id": "BP-010",
        "name": "Sharara Salwar Suit",
        "price": 7000,
        "desc": "Tabby Organza in Light Pink Laced Sharara Kurti Dupatta Set",
        "cat_name": "Anarkali & Suits",
        "color": "Light Pink",
        "launch_date": "2023-02-28",
        "is_real": 1
    },
    {
        "base_id": "BP-011",
        "name": "Plazzo Suit Set",
        "price": 8500,
        "desc": "Festive Special Chinon Silk Partywear Designer Gown With Palazzo & Dupatta Set",
        "cat_name": "Anarkali & Suits",
        "color": "As Shown",
        "launch_date": "2023-08-14",
        "is_real": 1
    },
    {
        "base_id": "BP-012",
        "name": "Floral Printed Lehenga Choli",
        "price": 30000,
        "desc": "Dark Lavender Organza Floral Printed & Cutdana Embroidered Lehenga Set",
        "cat_name": "Lehenga & Choli",
        "color": "Dark Lavender",
        "launch_date": "2023-09-01",
        "is_real": 1
    },
    {
        "base_id": "BP-013",
        "name": "Floral Printed Lehenga Choli",
        "price": 28000,
        "desc": "Dark Red Organza Floral Printed & Cutdana Embroidered Lehenga Set",
        "cat_name": "Lehenga & Choli",
        "color": "Dark Red",
        "launch_date": "2023-09-15",
        "is_real": 1
    },
    {
        "base_id": "BP-014",
        "name": "Plazzo Suit Anarkali Style",
        "price": 40000,
        "desc": "Soft coral pishwas with gold florals, embellished sharara, and ornate dupatta",
        "cat_name": "Anarkali & Suits",
        "color": "Soft Coral",
        "launch_date": "2023-10-05",
        "is_real": 1
    },
    {
        "base_id": "BP-015",
        "name": "Arka Cape Set",
        "price": 65000,
        "desc": "Perfect for festive evenings, parties, and modern celebrations",
        "cat_name": "Indo-Western Fusion",
        "color": "As Shown",
        "launch_date": "2023-11-01",
        "is_real": 1
    },
    {
        "base_id": "BP-016",
        "name": "Lehenga Suit",
        "price": 50000,
        "desc": "Green tissue sharara with trims border, raw silk kurta and organza dupatta",
        "cat_name": "Lehenga & Choli",
        "color": "Green",
        "launch_date": "2023-11-20",
        "is_real": 1
    },
    {
        "base_id": "BP-017",
        "name": "Indo Western Lehenga Choli",
        "price": 52000,
        "desc": "Mirror Indo Western Lehenga Choli Designer Wedding Party Lengha",
        "cat_name": "Indo-Western Fusion",
        "color": "As Shown",
        "launch_date": "2023-12-10",
        "is_real": 1
    },
    {
        "base_id": "BP-018",
        "name": "Indo Western Set",
        "price": 9000,
        "desc": "Mirror Indo Western Lehenga Choli Pant Designer Wedding Party",
        "cat_name": "Indo-Western Fusion",
        "color": "As Shown",
        "launch_date": "2024-01-08",
        "is_real": 1
    },
    {
        "base_id": "BP-019",
        "name": "Kurti and Sharara Set",
        "price": 12000,
        "desc": "Maroon V Neck Embroidered Kurti With Embroidered Bustier & Sharara",
        "cat_name": "Anarkali & Suits",
        "color": "Maroon",
        "launch_date": "2024-02-14",
        "is_real": 1
    },
    {
        "base_id": "BP-020",
        "name": "Sequin Mini Dress with Sheer Overlay",
        "price": 75000,
        "desc": "Chic partywear dress with heavy sequin work",
        "cat_name": "Party Wear & Gowns",
        "color": "Silver",
        "launch_date": "2024-03-01",
        "is_real": 1
    }
]

synthetic_products = [
    {
        "base_id": "BP-021",
        "name": "Chanderi Silk Anarkali Set",
        "price": 16500,
        "desc": "Handcrafted Chanderi silk anarkali with subtle zari thread embroidery",
        "cat_name": "Anarkali & Suits",
        "color": "Pastel Mint",
        "launch_date": "2024-01-15",
        "is_real": 0
    },
    {
        "base_id": "BP-022",
        "name": "Velvet Embroidered Suit Set",
        "price": 42000,
        "desc": "Deep maroon velvet suit set with traditional zardozi work",
        "cat_name": "Anarkali & Suits",
        "color": "Maroon",
        "launch_date": "2024-02-01",
        "is_real": 0
    },
    {
        "base_id": "BP-023",
        "name": "Bridal Raw Silk Lehenga Set",
        "price": 68000,
        "desc": "Grand crimson red raw silk lehenga with heavy dabka and gota patti work",
        "cat_name": "Lehenga & Choli",
        "color": "Crimson Red",
        "launch_date": "2024-01-20",
        "is_real": 0
    },
    {
        "base_id": "BP-024",
        "name": "Pastel Georgette Festive Lehenga",
        "price": 34000,
        "desc": "Soft peach georgette lehenga with pearl and thread embellishments",
        "cat_name": "Lehenga & Choli",
        "color": "Peach",
        "launch_date": "2024-02-18",
        "is_real": 0
    },
    {
        "base_id": "BP-025",
        "name": "Banarasi Brocade Lehenga",
        "price": 22000,
        "desc": "Banarasi brocade lehenga paired with contrasting embroidered choli",
        "cat_name": "Lehenga & Choli",
        "color": "Emerald Green",
        "launch_date": "2024-03-10",
        "is_real": 0
    },
    {
        "base_id": "BP-026",
        "name": "Banarasi Silk Katan Saree",
        "price": 26000,
        "desc": "Pure Banarasi katan silk saree featuring intricate gold kadwa weave",
        "cat_name": "Sarees",
        "color": "Mustard Gold",
        "launch_date": "2023-05-10",
        "is_real": 0
    },
    {
        "base_id": "BP-027",
        "name": "Handloom Kanjivaram Silk Saree",
        "price": 48000,
        "desc": "Traditional woven Kanjivaram silk saree with opulent zari border",
        "cat_name": "Sarees",
        "color": "Deep Purple",
        "launch_date": "2023-07-22",
        "is_real": 0
    },
    {
        "base_id": "BP-028",
        "name": "Organza Floral Embroidered Saree",
        "price": 15500,
        "desc": "Lightweight sheer organza saree with delicate hand-painted flora",
        "cat_name": "Sarees",
        "color": "Powder Blue",
        "launch_date": "2024-01-05",
        "is_real": 0
    },
    {
        "base_id": "BP-029",
        "name": "Contemporary Pre-Draped Saree",
        "price": 31000,
        "desc": "Pre-stitched pleated saree with crystal embellished designer blouse",
        "cat_name": "Sarees",
        "color": "Midnight Black",
        "launch_date": "2024-04-12",
        "is_real": 0
    },
    {
        "base_id": "BP-030",
        "name": "Draped Dhoti & Cape Set",
        "price": 19500,
        "desc": "Satin dhoti pants paired with an embroidered sheer long cape",
        "cat_name": "Indo-Western Fusion",
        "color": "Dusty Rose",
        "launch_date": "2023-11-15",
        "is_real": 0
    },
    {
        "base_id": "BP-031",
        "name": "Asymmetric Tunic & Palazzo Set",
        "price": 14000,
        "desc": "High-low silk tunic with zardozi neckline and flared palazzos",
        "cat_name": "Indo-Western Fusion",
        "color": "Teal Green",
        "launch_date": "2024-02-25",
        "is_real": 0
    },
    {
        "base_id": "BP-032",
        "name": "Structured Velvet Jacket & Skirt",
        "price": 58000,
        "desc": "Couture velvet jacket with metallic thread embroidery over flared skirt",
        "cat_name": "Indo-Western Fusion",
        "color": "Bronze",
        "launch_date": "2024-03-20",
        "is_real": 0
    },
    {
        "base_id": "BP-033",
        "name": "Embellished Mermaid Couture Gown",
        "price": 62000,
        "desc": "Floor-length mermaid gown with hand-sewn crystals and bugle beads",
        "cat_name": "Party Wear & Gowns",
        "color": "Champagne",
        "launch_date": "2023-12-05",
        "is_real": 0
    },
    {
        "base_id": "BP-034",
        "name": "One-Shoulder Satin Evening Gown",
        "price": 29000,
        "desc": "Fluid silk satin evening gown with high slit and draped shoulder",
        "cat_name": "Party Wear & Gowns",
        "color": "Wine Red",
        "launch_date": "2024-02-10",
        "is_real": 0
    },
    {
        "base_id": "BP-035",
        "name": "Tulle Tiered Ball Gown",
        "price": 44000,
        "desc": "Voluminous tiered tulle gown with corseted bodice for galas",
        "cat_name": "Party Wear & Gowns",
        "color": "Blush Pink",
        "launch_date": "2024-04-01",
        "is_real": 0
    }
]

all_base_products = real_products + synthetic_products

# Active flags: ~94% active (33 active, 2 discontinued)
discontinued_bases = {"BP-010", "BP-018"}

sizes = ["XS", "S", "M", "L", "XL", "XXL"]

products_rows = []
product_id_counter = 101

for bp in all_base_products:
    base_id = bp["base_id"]
    name = bp["name"]
    price = int(bp["price"])
    cat_id = cat_map[bp["cat_name"]]
    desc = bp["desc"]
    color = bp["color"]
    launch_date = bp["launch_date"]
    is_real = bp["is_real"]
    active = 0 if base_id in discontinued_bases else 1
    
    # Calculate unit cost (38% to 50% of price)
    # Use deterministic ratio based on price and base_id hash
    cost_ratio = 0.38 + (hash(base_id) % 13) * 0.01  # 0.38 to 0.50
    unit_cost = round(price * cost_ratio, 2)
    
    for size in sizes:
        pid = f"PRD-{product_id_counter}"
        product_id_counter += 1
        
        products_rows.append({
            "product_id": pid,
            "base_product_id": base_id,
            "product_name": name,
            "category_id": cat_id,
            "size": size,
            "color": color,
            "unit_price": price,
            "unit_cost": unit_cost,
            "brand": "House of Rekha",
            "description": desc,
            "is_real_product": is_real,
            "launch_date": launch_date,
            "active_flag": active
        })

# Write products.csv
prod_file = os.path.join(output_dir, "products.csv")
with open(prod_file, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=[
        "product_id", "base_product_id", "product_name", "category_id",
        "size", "color", "unit_price", "unit_cost", "brand", "description",
        "is_real_product", "launch_date", "active_flag"
    ])
    writer.writeheader()
    writer.writerows(products_rows)

# Create lookup dict for product info
products_dict = {p["product_id"]: p for p in products_rows}
active_product_ids = [p["product_id"] for p in products_rows if p["active_flag"] == 1]
all_product_ids = [p["product_id"] for p in products_rows]

# ---------------------------------------------------------
# 3. Customers (~300)
# ---------------------------------------------------------
first_names_f = ["Ananya", "Rhea", "Priya", "Sneha", "Kavya", "Diya", "Isha", "Meera", "Tara", "Nisha", "Pooja", "Shreya", "Aditi", "Ritu", "Sanya", "Kirti", "Divya", "Sonam", "Deepika", "Jahnavi", "Radhika", "Bhavna", "Kriti", "Trisha", "Tanvi", "Simran", "Preeti", "Payal", "Nandini", "Aashi"]
first_names_m = ["Rohan", "Vikram", "Aditya", "Karan", "Rahul", "Arjun", "Sameer", "Dev", "Varun", "Sid"]
last_names = ["Sharma", "Verma", "Kapoor", "Mehta", "Gupta", "Singhania", "Reddy", "Nair", "Patel", "Joshi", "Chopra", "Roy", "Bhasin", "Khanna", "Malhotra", "Deshmukh", "Agarwal", "Bansal", "Chawla", "Dutta"]
cities = ["Mumbai", "Delhi NCR", "Bengaluru", "Hyderabad", "Kolkata", "Chennai", "Jaipur", "Ahmedabad", "Pune", "Chandigarh", "Surat", "Lucknow"]

customers_rows = []
start_date = datetime(2023, 1, 1)
end_date = datetime(2024, 10, 31)
date_range_days = (end_date - start_date).days

for i in range(1, 301):
    cid = f"CUST-{i:03d}"
    # ~85% female
    is_female = random.random() < 0.85
    gender = "Female" if is_female else "Male"
    fname = random.choice(first_names_f) if is_female else random.choice(first_names_m)
    lname = random.choice(last_names)
    email = f"{fname.lower()}.{lname.lower()}{i}@example.com"
    phone = f"+9198{random.randint(10000000, 99999999)}"
    city = random.choice(cities)
    
    # Signup date spread Jan 2023 - Oct 2024
    signup_dt = start_date + timedelta(days=random.randint(0, date_range_days))
    signup_str = signup_dt.strftime("%Y-%m-%d")
    
    # Segment weighted by tenure
    # Earlier signups (2023) have higher VIP/Regular probability
    if signup_dt.year == 2023:
        segment = random.choices(["VIP", "Regular", "New"], weights=[0.25, 0.60, 0.15])[0]
    elif signup_dt.month <= 5: # Jan-May 2024
        segment = random.choices(["VIP", "Regular", "New"], weights=[0.10, 0.65, 0.25])[0]
    else: # Jun-Oct 2024
        segment = random.choices(["VIP", "Regular", "New"], weights=[0.02, 0.35, 0.63])[0]
        
    customers_rows.append({
        "customer_id": cid,
        "first_name": fname,
        "last_name": lname,
        "email": email,
        "phone": phone,
        "gender": gender,
        "city": city,
        "signup_date": signup_str,
        "segment": segment
    })

# Write customers.csv
cust_file = os.path.join(output_dir, "customers.csv")
with open(cust_file, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=[
        "customer_id", "first_name", "last_name", "email", "phone",
        "gender", "city", "signup_date", "segment"
    ])
    writer.writeheader()
    writer.writerows(customers_rows)

# ---------------------------------------------------------
# 4. Orders, Order Items, Payments
# ---------------------------------------------------------
orders_rows = []
order_items_rows = []
payments_rows = []

order_counter = 10001
item_counter = 100001
payment_counter = 50001

statuses = ["Delivered", "Cancelled", "Returned", "Processing"]
status_weights = [0.80, 0.07, 0.08, 0.05]

payment_methods = ["Credit Card", "UPI", "Net Banking", "Debit Card", "Wallet"]
pm_weights = [0.35, 0.35, 0.15, 0.10, 0.05]

for cust in customers_rows:
    cid = cust["customer_id"]
    segment = cust["segment"]
    signup_dt = datetime.strptime(cust["signup_date"], "%Y-%m-%d")
    
    # VIP: 3-9 orders, Regular: 1-4 orders, New: 0-2 orders
    if segment == "VIP":
        num_orders = random.randint(3, 9)
    elif segment == "Regular":
        num_orders = random.randint(1, 4)
    else: # New
        num_orders = random.randint(0, 2)
        
    if num_orders == 0:
        continue
        
    # Generate order dates after signup date
    max_days = (datetime(2024, 11, 15) - signup_dt).days
    if max_days <= 0:
        max_days = 1
        
    order_days = sorted([random.randint(0, max_days) for _ in range(num_orders)])
    
    for day_offset in order_days:
        order_id = f"ORD-{order_counter}"
        order_counter += 1
        
        ord_dt = signup_dt + timedelta(days=day_offset, hours=random.randint(9, 21), minutes=random.randint(0, 59))
        ord_date_str = ord_dt.strftime("%Y-%m-%d %H:%M:%S")
        
        status = random.choices(statuses, weights=status_weights)[0]
        
        # 1-2 items per order (rarely 3)
        num_items = random.choices([1, 2, 3], weights=[0.70, 0.25, 0.05])[0]
        
        # Select items for this order
        subtotal = 0.0
        order_item_list = []
        
        # Avoid duplicate variants in the same order
        selected_pids = random.sample(active_product_ids, num_items)
        
        for pid in selected_pids:
            item_id = f"ITEM-{item_counter}"
            item_counter += 1
            
            pinfo = products_dict[pid]
            uprice = float(pinfo["unit_price"])
            qty = 1 # Always 1 line item quantity for luxury boutique
            line_total = uprice * qty
            subtotal += line_total
            
            order_item_list.append({
                "order_item_id": item_id,
                "order_id": order_id,
                "product_id": pid,
                "quantity": qty,
                "unit_price": uprice,
                "total_price": line_total
            })
            
        # Light infrequent discounting (mostly 0%, occasionally 5-10%)
        if random.random() < 0.15:
            disc_pct = random.choice([0.05, 0.10])
            discount_amount = round(subtotal * disc_pct, 2)
        else:
            discount_amount = 0.00
            
        shipping_fee = 0.00 # Complimentary shipping for luxury boutique
        
        # Exact math check
        order_total = round(subtotal - discount_amount + shipping_fee, 2)
        
        orders_rows.append({
            "order_id": order_id,
            "customer_id": cid,
            "order_date": ord_date_str,
            "order_status": status,
            "subtotal": subtotal,
            "discount_amount": discount_amount,
            "shipping_fee": shipping_fee,
            "order_total": order_total
        })
        
        order_items_rows.extend(order_item_list)
        
        # Generate payment
        pay_id = f"PAY-{payment_counter}"
        payment_counter += 1
        
        pay_dt = ord_dt + timedelta(seconds=random.randint(10, 300))
        pay_date_str = pay_dt.strftime("%Y-%m-%d %H:%M:%S")
        pay_method = random.choices(payment_methods, weights=pm_weights)[0]
        
        if status == "Cancelled":
            pay_status = random.choice(["Refunded", "Failed"])
        elif status == "Returned":
            pay_status = "Refunded"
        else: # Delivered or Processing
            pay_status = "Completed"
            
        payments_rows.append({
            "payment_id": pay_id,
            "order_id": order_id,
            "payment_date": pay_date_str,
            "payment_method": pay_method,
            "payment_status": pay_status,
            "amount": order_total
        })

# Write orders.csv
orders_file = os.path.join(output_dir, "orders.csv")
with open(orders_file, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=[
        "order_id", "customer_id", "order_date", "order_status",
        "subtotal", "discount_amount", "shipping_fee", "order_total"
    ])
    writer.writeheader()
    writer.writerows(orders_rows)

# Write order_items.csv
items_file = os.path.join(output_dir, "order_items.csv")
with open(items_file, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=[
        "order_item_id", "order_id", "product_id", "quantity",
        "unit_price", "total_price"
    ])
    writer.writeheader()
    writer.writerows(order_items_rows)

# Write payments.csv
pay_file = os.path.join(output_dir, "payments.csv")
with open(pay_file, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=[
        "payment_id", "order_id", "payment_date", "payment_method",
        "payment_status", "amount"
    ])
    writer.writeheader()
    writer.writerows(payments_rows)

# ---------------------------------------------------------
# 5. Validation Pass
# ---------------------------------------------------------
print("=" * 60)
print("DATA GENERATION COMPLETE & RUNNING VALIDATION PASS")
print("=" * 60)

validations_passed = True
errors = []

# Validations
valid_order_ids = {o["order_id"] for o in orders_rows}
valid_product_ids = {p["product_id"] for p in products_rows}
valid_customer_ids = {c["customer_id"] for c in customers_rows}

# 1. Foreign keys in order_items
for item in order_items_rows:
    if item["order_id"] not in valid_order_ids:
        errors.append(f"Invalid order_id {item['order_id']} in order_items {item['order_item_id']}")
    if item["product_id"] not in valid_product_ids:
        errors.append(f"Invalid product_id {item['product_id']} in order_items {item['order_item_id']}")

# 2. Foreign keys in payments
for pay in payments_rows:
    if pay["order_id"] not in valid_order_ids:
        errors.append(f"Invalid order_id {pay['order_id']} in payments {pay['payment_id']}")

# 3. Math check in orders
order_item_totals = {}
for item in order_items_rows:
    oid = item["order_id"]
    order_item_totals[oid] = order_item_totals.get(oid, 0.0) + float(item["total_price"])

for o in orders_rows:
    oid = o["order_id"]
    subtotal = float(o["subtotal"])
    discount = float(o["discount_amount"])
    shipping = float(o["shipping_fee"])
    total = float(o["order_total"])
    
    # Check subtotal against line items sum
    expected_subtotal = round(order_item_totals.get(oid, 0.0), 2)
    if abs(subtotal - expected_subtotal) > 0.01:
        errors.append(f"Subtotal mismatch for order {oid}: header={subtotal}, items_sum={expected_subtotal}")
        
    # Check order_total math
    expected_total = round(subtotal - discount + shipping, 2)
    if abs(total - expected_total) > 0.01:
        errors.append(f"Order total math error for order {oid}: header={total}, calculated={expected_total}")

print(f"Categories count : {len(categories_data)}")
print(f"Base Products count: {len(all_base_products)} (20 Real, 15 Synthetic)")
print(f"Products count     : {len(products_rows)} (35 base x 6 size variants)")
print(f"Customers count    : {len(customers_rows)}")
print(f"Orders count       : {len(orders_rows)}")
print(f"Order Items count  : {len(order_items_rows)}")
print(f"Payments count     : {len(payments_rows)}")
print("-" * 60)

if not errors:
    print("VALIDATION SUCCESSFUL: All foreign keys valid, all order_total math exact!")
else:
    print(f"VALIDATION FAILED with {len(errors)} errors:")
    for err in errors[:10]:
        print(" -", err)
print("=" * 60)
