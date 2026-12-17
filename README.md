# Mise

> Wear Better. Live Bolder.

A personal e-commerce project for a monochrome clothing brand. The store UI is in Indonesian and prices are in Rupiah (IDR).

## Features

- Product catalog with categories, search, size filter and sorting
- Quick view, size guide and slide-over cart
- Checkout with Midtrans Snap (sandbox)
- Email/password and Google sign-in, with order history
- Admin area for products, orders and customers

## Tech stack

| Part | Stack |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Zustand, Lenis |
| Backend | Laravel 13 (API only), Sanctum, PHP 8.3+ |
| Database and storage | PostgreSQL and Storage on Supabase |
| Services | Midtrans (payments), Resend (email, sent through a queue) |

## Project structure

```
mise/
├── backend/    # Laravel API
└── frontend/   # Next.js app
```

## Getting started

You need PHP 8.3+, Composer, Node.js and a Supabase project.

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# fill in database, storage, Midtrans, Resend and Google credentials in .env
php artisan migrate
php artisan serve
```

Run these in separate terminals:

```bash
php artisan queue:work
php artisan schedule:work
```

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
API_URL=http://localhost:8000
```

Then start the app and open http://localhost:3000:

```bash
npm run dev
```

## Scripts

| Command | Where | Description |
|---|---|---|
| `php artisan test` | backend | Run tests |
| `npm run build` | frontend | Production build |
| `npm run lint` | frontend | Lint |

## Design rules

- Money is stored as integer Rupiah.
- Prices and totals are always calculated on the server.
- Stock changes run inside a database transaction with row locking.
- Order status is changed only by the backend, through a verified and idempotent Midtrans webhook.
- Never commit `.env` files or secrets.

## Status

Work in progress. Payments run in Midtrans sandbox mode. Shipping cost integration is not built yet.