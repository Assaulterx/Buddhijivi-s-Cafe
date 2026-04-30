CREATE DATABASE IF NOT EXISTS buddihijivis_cafe
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE buddihijivis_cafe;

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(40) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_available TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(120) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(160),
    total_amount DECIMAL(10, 2) NOT NULL,
    order_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price_each DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (name, description, price, category, image_url, is_available) VALUES
('Velvet Latte', 'Double espresso folded into silky steamed milk with a cocoa finish.', 149.00, 'coffee', 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=700&auto=format&fit=crop', 1),
('Monsoon Cold Brew', 'Slow-steeped coffee served over ice with orange peel and jaggery notes.', 179.00, 'cold', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=700&auto=format&fit=crop', 1),
('Classic Cappuccino', 'A balanced cup with bold espresso, tight foam, and toasted aromatics.', 139.00, 'coffee', 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=700&auto=format&fit=crop', 1),
('Butter Croissant', 'Flaky, golden layers baked fresh for a soft morning bite.', 119.00, 'bakery', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=700&auto=format&fit=crop', 1),
('Mocha Frappe', 'Cold espresso, dark chocolate, and milk blended into a creamy finish.', 189.00, 'cold', 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=700&auto=format&fit=crop', 1),
('Cinnamon Roll', 'Warm spiral pastry with cinnamon sugar and a light vanilla glaze.', 129.00, 'bakery', 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=700&auto=format&fit=crop', 1);
