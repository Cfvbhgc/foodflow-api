# FoodFlow API

Backend service for a food delivery platform. Handles restaurants, menus, orders, and payments.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Stripe (mock payments)
- Docker

## Setup

### Local

```bash
cp .env.example .env
npm install
npm run dev
```

### Docker

```bash
docker-compose up --build
```

App runs on `http://localhost:4000`.

## API

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login, returns JWT |

Register body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer"
}
```

Roles: `customer`, `owner`, `admin`

### Restaurants

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/restaurants | List all restaurants |
| GET | /api/restaurants/:id | Get single restaurant |
| POST | /api/restaurants | Create restaurant (owner/admin) |
| PUT | /api/restaurants/:id | Update restaurant |
| DELETE | /api/restaurants/:id | Delete restaurant |

### Menu

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/restaurants/:restaurantId/menu | Get menu for restaurant |
| POST | /api/restaurants/:restaurantId/menu | Add menu item (owner/admin) |
| PUT | /api/menu/:id | Update menu item |
| DELETE | /api/menu/:id | Delete menu item |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/orders | Create order |
| GET | /api/orders/my | Get current user's orders |
| GET | /api/orders/:id | Get order by id |
| PATCH | /api/orders/:id/status | Update order status |

Order statuses flow: `pending` -> `confirmed` -> `preparing` -> `ready` -> `delivering` -> `delivered`

Order body:
```json
{
  "restaurant": "restaurant_id",
  "items": [
    { "menuItem": "menu_item_id", "quantity": 2 }
  ],
  "deliveryAddress": "123 Main St"
}
```

### Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/charge | Charge an order |
| GET | /api/payments/:orderId | Get payment info for order |

Charge body:
```json
{
  "orderId": "order_id",
  "token": "tok_visa"
}
```

## Auth

Protected routes require `Authorization: Bearer <token>` header.
