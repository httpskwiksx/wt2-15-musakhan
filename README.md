
# Restaurant and Food Delivery

## Assignment 2 — Web Application Architecture with Express

- Student: Ulzhan Musakhan
- Student ID: 252128
- Group: SE-2524
- Variant: 15
- Course: Web Technologies 2 (Back End)

## Project Description

A restaurant menu management and food delivery calculator
application built using Express 5 and EJS.

The application supports creating, reading, updating and
deleting menu items, searching, filtering and sorting,
server-side validation, JSON endpoints and delivery
cost calculation.

## Technologies

- Node.js
- Express 5
- EJS
- JavaScript (CommonJS)
- HTML5 and CSS3
- JSON file storage
- fs/promises
- node:test
- Git and GitHub
- Postman

## Installation and Running

Clone the repository:

```bash
git clone https://github.com/httpskwiksx/wt2-15-musakhan.git
cd wt2-15-musakhan
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

Open http://localhost:3000 in your browser.

Development mode:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

On Windows PowerShell, npm.cmd can be used instead of npm.

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| PORT | 3000 | HTTP server port |

The available variable is documented in `.env.example`.

## Project Architecture

The application uses the MVC pattern with a separate
service and repository layer.

| Component | Responsibility |
|---|---|
| app.js | Express application configuration |
| server.js | Starts the HTTP server |
| routes/ | Routes and middleware configuration |
| controllers/ | Request and response handling |
| services/ | Business logic |
| models/ | JSON file operations |
| middlewares/ | Logging, validation and error handling |
| views/ | Server-rendered EJS templates |
| public/ | CSS and images |
| lib/ | Calculator, validation and storage modules |
| data/ | Menu items and calculation history |

## Menu Item Fields

| Field | Type |
|---|---|
| id | UUID |
| name | String |
| category | Enum |
| price | Number |
| weightG | Integer |
| isVegetarian | Boolean |
| available | Boolean |
| createdAt | Date |
| updatedAt | Date |

The JSON file contains eight initial menu items,
including Ulzhan Musakhan Special Burger.

## Web Pages

| Method | Path | Description | Status |
|---|---|---|---|
| GET | / | Home page | 200 |
| GET | /menu-items | Menu list | 200, 400 |
| GET | /menu-items/new | Create form | 200 |
| POST | /menu-items | Create dish | 303, 400, 409 |
| GET | /menu-items/:id | Dish details | 200, 404 |
| GET | /menu-items/:id/edit | Edit form | 200, 404 |
| POST | /menu-items/:id | Update dish | 303, 400, 404, 409 |
| POST | /menu-items/:id/delete | Delete dish | 303, 404 |
| GET | /calculator | Delivery calculator | 200 |
| POST | /calculator | Calculate delivery cost | 200, 400 |
| GET | /about | Project information | 200 |

## JSON API Endpoints

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | /api/menu-items | List menu items | 200, 400 |
| GET | /api/menu-items/:id | Retrieve one item | 200, 404 |
| GET | /api/calculate | Calculate delivery cost | 200, 400 |

## Search, Filtering and Sorting

Supported query parameters:

| Parameter | Description |
|---|---|
| q | Case-insensitive name search |
| category | Filter by category |
| sort | name, price or weightG |
| order | asc or desc |

Example:

```text
GET /api/menu-items?category=dessert&sort=price&order=desc
```

Invalid query values return 400 Bad Request.

## Business Rule

Menu item names must be unique regardless of letter case.

The service layer checks for duplicate names during
creation and updating. Duplicate names return
409 Conflict with an error message.

## Middleware

- Logger: records method, URL, status and duration.
- validate(schema): validates submitted data.
- loadItem: loads a menu item by its ID.
- notFound: handles unknown routes.
- errorHandler: handles HTML and JSON error responses.

## Delivery Calculator

The original calculation logic from Assignment 1
is reused without modifications.

- Base delivery fee: 500 KZT.
- Each kilometre beyond 3 km adds 150 KZT.
- Rush hour multiplies the delivery fee by 1.5.
- Orders over 15,000 KZT receive free delivery.
- STUDENT10 provides a 10% discount.
- Tips are calculated as a percentage of the subtotal.

Example API request:

```text
GET /api/calculate?subtotal=5000&distance=2&rushHour=false&tip=0
```

Expected total: 5500 KZT.

## Security

User input is validated on the server.

EJS escaped output is used to display user-provided data.
The XSS test demonstrates that a script entered as a dish
name is displayed as text instead of being executed.

## Testing

The six calculator unit tests from Assignment 1 pass.

Manual testing was performed using the browser and
Postman, including CRUD operations, filtering,
sorting, validation, duplicate names, error handling
and XSS protection.

## Screenshots

### Search, Filtering and Sorting

![Menu filters](screenshots/list-filters.png)

### Form Validation

![Validation errors](screenshots/form-errors.png)

### Dish Details

![Dish details](screenshots/details.png)

### 404 Not Found

![404 error](screenshots/404.png)

### XSS Protection

![XSS test](screenshots/axss-test.png)

### Successful Deletion

![Delete success](screenshots/delete-success.png)

## Decisions

I separated routes, controllers, services and repositories
to make the application easier to maintain.
I used a reusable validation middleware for creating
and updating menu items.
The Post/Redirect/Get pattern prevents repeated form
submission when refreshing successful CRUD pages.
I used EJS partials to maintain a consistent interface.
The original calculator module was preserved to reuse
existing functionality and unit tests.

## Previous Assignment

Assignment 1 is available under the Git tag `a1-final`.
