CREATE TABLE IF NOT EXISTS menu_items (
                                          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    category VARCHAR(20) NOT NULL
    CHECK (category IN ('starter', 'main', 'salad', 'dessert', 'drink')),
    price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
    weight_g INTEGER NOT NULL CHECK (weight_g > 0),
    is_vegetarian BOOLEAN NOT NULL DEFAULT FALSE,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS orders (
                                      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_email VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'cooking', 'on_the_way', 'delivered')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS order_items (
                                           id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL
    REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID NOT NULL
    REFERENCES menu_items(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (order_id, menu_item_id)
    );

CREATE UNIQUE INDEX IF NOT EXISTS unique_menu_name
    ON menu_items (LOWER(name));

CREATE INDEX IF NOT EXISTS idx_menu_name
    ON menu_items (name);

CREATE INDEX IF NOT EXISTS idx_order_items_order
    ON order_items (order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_menu
    ON order_items (menu_item_id);