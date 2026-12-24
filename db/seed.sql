INSERT INTO menu_items
(id, name, category, price, weight_g, is_vegetarian, available)
VALUES
    ('a1b2c3d4-0000-4000-8000-000000000001', 'Ulzhan Musakhan Special Burger', 'main', 2800, 350, FALSE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000002', 'Margherita Pizza', 'main', 3200, 450, TRUE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000003', 'Caesar Salad', 'salad', 2400, 250, FALSE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000004', 'Greek Salad', 'salad', 2100, 230, TRUE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000005', 'French Fries', 'starter', 1200, 150, TRUE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000006', 'Cheesecake', 'dessert', 1800, 150, TRUE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000007', 'Chocolate Cake', 'dessert', 1900, 160, TRUE, FALSE),
    ('a1b2c3d4-0000-4000-8000-000000000008', 'Homemade Lemonade', 'drink', 950, 300, TRUE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000009', 'Chicken Pasta', 'main', 2900, 320, FALSE, TRUE),
    ('a1b2c3d4-0000-4000-8000-000000000010', 'Cappuccino', 'drink', 1100, 250, TRUE, TRUE)
    ON CONFLICT DO NOTHING;


INSERT INTO orders (id, customer_email, status)
VALUES
    ('b1b2c3d4-0000-4000-8000-000000000001', 'customer1@example.com', 'new'),
    ('b1b2c3d4-0000-4000-8000-000000000002', 'customer2@example.com', 'cooking'),
    ('b1b2c3d4-0000-4000-8000-000000000003', 'customer3@example.com', 'delivered'),
    ('b1b2c3d4-0000-4000-8000-000000000004', 'customer4@example.com', 'on_the_way'),
    ('b1b2c3d4-0000-4000-8000-000000000005', 'customer5@example.com', 'delivered')
    ON CONFLICT DO NOTHING;


INSERT INTO order_items
(order_id, menu_item_id, quantity, unit_price)
VALUES
    ('b1b2c3d4-0000-4000-8000-000000000001', 'a1b2c3d4-0000-4000-8000-000000000001', 2, 2800),
    ('b1b2c3d4-0000-4000-8000-000000000001', 'a1b2c3d4-0000-4000-8000-000000000008', 2, 950),
    ('b1b2c3d4-0000-4000-8000-000000000002', 'a1b2c3d4-0000-4000-8000-000000000002', 1, 3200),
    ('b1b2c3d4-0000-4000-8000-000000000003', 'a1b2c3d4-0000-4000-8000-000000000001', 1, 2800),
    ('b1b2c3d4-0000-4000-8000-000000000004', 'a1b2c3d4-0000-4000-8000-000000000006', 2, 1800),
    ('b1b2c3d4-0000-4000-8000-000000000005', 'a1b2c3d4-0000-4000-8000-000000000009', 1, 2900)
    ON CONFLICT DO NOTHING;