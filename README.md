# Restaurant and Food Delivery

## Assignment 3 — PostgreSQL and API Integration

- Student: Ulzhan Musakhan
- Student ID: 252128
- Group: SE-2524
- Variant: 15
- Course: Web Technologies 2

## Project Description

A restaurant management application with menu CRUD,
delivery cost calculation, PostgreSQL storage,
REST API, sales reports and external weather integration.

## Technologies

- Node.js
- Express
- EJS
- PostgreSQL
- node-postgres (pg)
- dotenv
- Postman

## Installation

1. Clone the repository.
2. Run `npm install`.
3. Create a PostgreSQL database.
4. Copy `.env.example` to `.env`.
5. Set DATABASE_URL with your own database credentials.
6. Run `npm run db:setup`.
7. Run `npm start`.

Open http://localhost:3000.

On Windows PowerShell, use npm.cmd if necessary.

## Architecture

Routes → Controllers → Services → Repository → PostgreSQL

The repository uses parameterized SQL queries with pg.
This provides direct control over SQL and prevents
SQL injection. Connections are managed by a shared pool.

The existing EJS pages and delivery calculator from
previous assignments are preserved.

## ER Diagram

```mermaid
erDiagram
    MENU_ITEMS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--o{ ORDER_ITEMS : includes

    MENU_ITEMS {
        uuid id PK
        varchar name UK
        varchar category
        numeric price
        integer weight_g
        boolean is_vegetarian
        boolean available
        timestamptz created_at
        timestamptz updated_at
    }

    ORDERS {
        uuid id PK
        varchar customer_email
        varchar status
        timestamptz created_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid menu_item_id FK
        integer quantity
        numeric unit_price
        timestamptz created_at
    }
```

## Database Design

Orders and menu items have a many-to-many relationship
through the order_items table.

Each relationship with order_items is one-to-many.

Database constraints include:

- Primary and foreign keys.
- Unique menu item names.
- Unique order and menu item pairs.
- Positive prices, weights and quantities.
- Valid menu categories and order statuses.
- Indexes on foreign keys and menu item names.

ON DELETE CASCADE removes related order items when
an order is deleted.

ON DELETE RESTRICT prevents deleting menu items
referenced by existing orders.

The seed contains 10 menu items, 5 orders and 6 order items.

## REST API

| Method | Endpoint | Success |
|---|---|---|
| GET | /api/menu-items | 200 |
| GET | /api/menu-items/:id | 200 |
| POST | /api/menu-items | 201 |
| PUT | /api/menu-items/:id | 200 |
| DELETE | /api/menu-items/:id | 204 |
| GET | /api/menu-items/:id/order-items | 200 |
| POST | /api/menu-items/:id/order-items | 201 |
| GET | /api/reports/sales | 200 |
| GET | /api/external/weather?q=Astana | 200 |
| GET | /api/calculate | 200 |

## Filtering and Pagination

Supported parameters:

- q
- category
- sort
- order
- page
- limit (maximum 50)

Example:

GET /api/menu-items?category=dessert&sort=price&order=desc&page=1&limit=5

## Transactions

Order creation inserts records into orders and
order_items within one transaction.

BEGIN starts the transaction.
COMMIT saves both operations.
ROLLBACK cancels all changes if an operation fails.

The database connection is released in finally.

## Sales Report

The report calculates the total quantity sold and
revenue for each menu item.

```sql
SELECT m.id, m.name,
       COALESCE(SUM(oi.quantity), 0)::int AS "totalQuantity",
       COALESCE(SUM(oi.quantity * oi.unit_price), 0)::float
           AS revenue
FROM menu_items m
LEFT JOIN order_items oi ON m.id = oi.menu_item_id
GROUP BY m.id, m.name
ORDER BY revenue DESC;
```

## External API

Open-Meteo provides weather information using a
city name.

The response includes temperature, precipitation,
wind speed, weather code and delivery surcharge.

A surcharge of 500 KZT is suggested during precipitation
or when wind speed is at least 35 km/h.

- Timeout: 5 seconds.
- Cache duration: 10 minutes.
- External requests are made on the server.
- Responses contain only the required fields.

External information can be included in item details:

GET /api/menu-items/:id?include=external&city=Astana

## Error Handling

| Status | Meaning |
|---|---|
| 400 | Invalid input |
| 404 | Resource not found |
| 409 | Database or business conflict |
| 500 | Internal server error |
| 502 | External API failure |
| 504 | External API timeout |

Database error messages are logged on the server
and replaced with safe client responses.

## Testing

Import the Postman collection and environment from
the postman directory.

Select WT2 A3 Local and run Main tests.

The upstream failure test requires temporarily setting
GEOCODING_URL to http://127.0.0.1:1 in .env.
Restart the server, run the test, then restore the URL.

Transaction rollback test:

```bash
node db/test-rollback.js
```

Previous calculator tests:

```bash
npm test
```

## Previous Assignments

- Assignment 1: a1-final
- Assignment 2: a2-final