# Kalaghar Backend

Node.js + Express + MongoDB (Mongoose 8) REST API for the Kalaghar handmade craft marketplace.

## Folder Structure

```
backend/
├── src/
│   ├── config/        # Environment validation & MongoDB connection
│   ├── controllers/   # HTTP request/response handlers
│   ├── middleware/    # JWT auth/role guards & global error handler
│   ├── models/        # Mongoose schemas (User, Product, Order)
│   ├── routes/        # Express routers mounted under /api
│   ├── seeds/         # Database seed script
│   ├── services/      # Business logic & atomic stock operations
│   ├── utils/         # ApiError, asyncHandler, JWT helpers
│   ├── app.js         # Express app configuration
│   └── server.js      # Entry point (connects DB & listens on port 3000)
├── tests/
│   └── api.test.js    # Integration tests using node:test
├── .env.example
└── package.json
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` from `.env.example` and configure your MongoDB URI and JWT secret:

   ```bash
   cp .env.example .env
   ```

   Environment variables:
   - `PORT` — HTTP port (default `3000`)
   - `MONGODB_URI` — MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/kalaghar`)
   - `JWT_SECRET` — Secret key used to sign 30-day JWT tokens

3. Seed the database with 3 artisans, 1 buyer, and 10 handmade products:

   ```bash
   npm run seed
   ```

4. Start the API server (listens on `0.0.0.0:3000`):

   ```bash
   npm run dev
   ```

   For production:

   ```bash
   npm start
   ```

5. Run API tests:

   ```bash
   npm test
   ```

## Demo Logins

All seeded accounts use the password **`artisan123`**:

- **Buyer:** `buyer@kalaghar.app`
- **Seller (Artisan):** `meera@kalaghar.app` (also `arjun@kalaghar.app`, `lata@kalaghar.app`)

## API Endpoints

| Method | Path | Auth / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check (`{ ok: true }`) |
| `POST` | `/api/auth/register` | Public | Register buyer or seller, returns `{ token, user }` |
| `POST` | `/api/auth/login` | Public | Authenticate user, returns `{ token, user }` |
| `POST` | `/api/auth/role` | Logged in | Switch active role (`buyer` ↔ `seller`), returns fresh `{ token, user }` |
| `PATCH` | `/api/auth/profile` | Logged in | Update profile `name`, `phone`, and `avatar`, returns fresh `{ token, user }` |
| `GET` | `/api/products` | Public | Search/filter/sort products (`?q=&category=&sort=new\|lo\|hi`, limit 100) |
| `POST` | `/api/products` | Seller | Create handmade listing (`handmadeConfirmed: true` required) |
| `GET` | `/api/products/mine` | Seller | List only the logged-in seller's products |
| `GET` | `/api/products/:id` | Public | Get single product details |
| `PATCH` | `/api/products/:id` | Seller (owner) | Update `name`, `price`, `stock`, or `story` |
| `DELETE` | `/api/products/:id` | Seller (owner) | Delete own product |
| `POST` | `/api/orders` | Buyer | Place order with atomic stock decrement & rollback |
| `GET` | `/api/orders` | Buyer / Seller | Buyer's orders, or seller's orders filtered to own items |
| `PATCH` | `/api/orders/:id` | Seller (in order) | Advance status `Placed` → `Shipped` → `Delivered` |
| `POST` | `/api/upload` | Logged in | Upload image (`multipart/form-data` field `image`, max 5 MB) |
