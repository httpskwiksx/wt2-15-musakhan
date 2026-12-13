# Restaurant and Food Delivery

## Assignment 1 — Server-Side Programming Fundamentals with Node.js

- Student: Ulzhan Musakhan
- Student ID: 252128
- Group: SE-2524
- Variant: 15
- Course: Web Technologies 2 (Back End)

## Project Description

This project is a restaurant and food delivery order calculator
built using native Node.js without Express or external runtime
dependencies.

The application calculates the total order price based on the
subtotal, delivery distance, rush hour, promo code and tip.
Successful calculations are stored in a JSON file and can be
viewed through the web interface or API.

## Technologies

- Node.js
- JavaScript (CommonJS)
- HTML5
- CSS3
- Node.js HTTP module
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

Run the tests:

```bash
npm test
```

Start the server:

```bash
npm start
```

Open http://localhost:3000 in your browser.

Development mode:

```bash
npm run dev
```

On Windows PowerShell, npm.cmd can be used instead of npm.

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| PORT | 3000 | HTTP server port |

The .env.example file documents the available environment
variable.

To change the port in Windows PowerShell:

```powershell
$env:PORT = "3001"
npm.cmd start
```

## Project Structure

```text
wt2-15-musakhan/
├── data/
│   └── history.json
├── lib/
│   ├── calculator.js
│   ├── validate.js
│   ├── storage.js
│   └── http-utils.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── food-bg.png
├── tests/
│   └── calculator.test.js
├── screenshots/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
├── README.md
└── AI_USAGE.md
```

## Calculation Rules

- The base delivery fee is 500 KZT.
- Each kilometre beyond 3 km adds 150 KZT.
- During rush hour, the delivery fee is multiplied by 1.5.
- Orders over 15,000 KZT receive free delivery.
- The STUDENT10 promo code gives a 10% subtotal discount.
- The tip is calculated as a percentage of the subtotal.

Total = Subtotal + Delivery fee - Discount + Tip

Result categories:

- standard
- rush_hour
- free_delivery

## Input Validation

| Field | Validation |
|---|---|
| subtotal | At least 0.01 KZT, up to two decimal places |
| distance | Non-negative number |
| rushHour | true or false |
| promoCode | Empty or STUDENT10 |
| tip | Number between 0 and 100 |

All fields are validated on the server. Invalid requests return
HTTP 400 with validation errors.

Request bodies are limited to 10 KB.

## API Endpoints

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | / | Calculator form | 200 |
| GET | /style.css | CSS stylesheet | 200 |
| GET | /food-bg.png | Background image | 200 |
| POST | /calculate | Calculate order using form data | 200, 400, 413 |
| GET | /api/calculate | Calculate order using query parameters | 200, 400 |
| GET | /api/history | Retrieve calculation history | 200, 400 |
| DELETE | /api/history | Clear calculation history | 204 |
| GET | /history | Display the last 10 calculations | 200 |
| GET | /about | Project information | 200 |

Unknown routes return 404. Unsupported methods on known routes
return 405 with the Allow header. Unexpected server errors
return 500.

## API Example

Request:

```text
GET /api/calculate?subtotal=10000&distance=5&rushHour=true&promoCode=STUDENT10&tip=5
```

Example response:

```json
{
  "input": {
    "subtotal": 10000,
    "distance": 5,
    "rushHour": true,
    "promoCode": "STUDENT10",
    "tip": 5
  },
  "result": {
    "deliveryFee": 1200,
    "discount": 1000,
    "tipAmount": 500,
    "total": 10700,
    "category": "rush_hour"
  },
  "calculatedAt": "2026-12-13T21:00:00.000Z"
}
```

The history endpoint supports the limit query parameter.
The default value is 20, and the allowed range is 1–100.

## Data Persistence

Successful calculations are stored in data/history.json.
Each new record contains a UUID, input values, calculation
results and a creation timestamp.

Asynchronous file operations use fs/promises.
A Promise queue prevents concurrent requests from overwriting
each other's calculations.

The server logs the timestamp, HTTP method, request URL,
response status and processing time for each completed request.

## Testing

Run:

```bash
npm test
```

The project contains six unit tests covering standard orders,
rush hour calculations, discounts, tips and boundary values
for delivery distance and free delivery.

Additional manual testing was performed using Postman
and the browser, including persistence after restarting,
concurrent requests and corrupted JSON handling.

## Screenshots

### Calculator Form

![Calculator Form](screenshots/form.png)

### Calculation Result

![Calculation Result](screenshots/result.png)

### Validation Error

![Validation Error](screenshots/validation-error.png)

### API Calculation

![API Calculation](screenshots/api-calculate.png)

### Calculation History

![Calculation History](screenshots/history.png)

### Unit Tests

![Unit Tests](screenshots/tests.png)

### Request Logging

![Request Logging](screenshots/logging.png)

### JSON Persistence

![JSON Persistence](screenshots/persistence.png)

### Internal Server Error

![Internal Server Error](screenshots/error-500.png)

### Concurrent Requests

![Concurrent Requests](screenshots/concurrency.png)

## Decisions

I separated calculation, validation, HTTP utilities and storage
into individual modules to make the code easier to maintain
and test. I calculated discounts and tips using the original
order subtotal and applied free delivery after the rush hour
adjustment. I used a Promise queue to prevent data loss during
concurrent file operations. I created a separate history page
to keep the calculator interface simple. I used server-side
validation because HTTP requests can bypass browser validation.
