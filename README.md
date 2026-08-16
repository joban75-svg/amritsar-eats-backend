# Amritsar Eats — Backend

A real backend for the food delivery site: orders, restaurants, drivers, and
Razorpay payments, backed by Supabase (Postgres).

## What this replaces

The earlier HTML prototype stored everything in Claude's artifact storage,
which anyone with the link could technically read. This backend puts that
data behind a real database with access rules, and adds real payment
processing.

## Setup steps

### 1. Create a Supabase project
- Go to supabase.com → New project (free tier is enough to start)
- Once created, go to **SQL Editor** → paste in `supabase/schema.sql` → Run
- Go to **Project Settings → API** → copy the `Project URL` and the
  `service_role` key (NOT the `anon` key — service_role is for this backend only)

### 2. Create a Razorpay account
- razorpay.com → sign up → this requires real business details (PAN, bank
  account, and GST if you have one) and takes Razorpay a few days to verify.
  You can build and test everything below using **Test Mode** while that's
  in progress.
- Dashboard → Settings → API Keys → generate Test/Live keys
- Dashboard → Settings → Webhooks → add endpoint
  `https://your-backend-domain.com/webhooks/razorpay`, subscribe to
  `payment.captured` and `payment.failed`, copy the webhook secret

### 3. Configure environment variables
```
cp .env.example .env
```
Fill in the Supabase and Razorpay values from steps 1–2.

### 4. Install and run locally
```
npm install
npm run dev
```
Server runs on `http://localhost:3000`. Test it's alive: `curl localhost:3000`

### 5. Deploy
Push this folder to a GitHub repo, then deploy on **Render** or **Railway**
(both have free/cheap tiers and support Node out of the box). Set the same
environment variables in their dashboard. Once deployed, update the Razorpay
webhook URL to your real domain.

### 6. Connect the frontend
The HTML prototype currently calls `window.storage` directly. It needs to be
changed to call this API instead, e.g.:
```js
fetch('https://your-backend-domain.com/api/orders', {
  method: 'POST',
  headers: {'Content-Type':'application/json'},
  body: JSON.stringify({ customerName, customerPhone, address, restaurantId, items, total, paymentMethod })
})
```
For "Online" payment, the response includes a `razorpayOrder` — pass that
into Razorpay's checkout.js widget on the frontend (their docs: 
razorpay.com/docs/payments/payment-gateway/web-integration/standard/).
I can wire this up once the backend is deployed and you have real keys —
happy to do that next.

## API summary

| Method | Path | Purpose |
|---|---|---|
| GET | /api/restaurants | list active restaurants + menus |
| POST | /api/restaurants | add restaurant (admin) |
| PATCH | /api/restaurants/:id | edit restaurant (admin) |
| DELETE | /api/restaurants/:id | deactivate restaurant (admin) |
| POST | /api/orders | place an order (COD or Online) |
| POST | /api/orders/verify-payment | frontend confirms payment after checkout |
| PATCH | /api/orders/:id/status | update order status (admin/restaurant) |
| PATCH | /api/orders/:id/claim | driver claims a ready order |
| GET | /api/orders | list all orders (admin) |
| POST | /api/drivers/register | register/find a driver |
| GET | /api/drivers/available-orders | orders ready for pickup |
| GET | /api/drivers/:driverId/active | a driver's active deliveries |
| POST | /api/partners | restaurant onboarding request |
| GET | /api/partners | list requests (admin) |
| PATCH | /api/partners/:id | approve/reject a request |
| POST | /webhooks/razorpay | Razorpay calls this — source of truth for payment status |

## Security notes

- `service_role` key has full database access and bypasses all access
  rules — it must only ever live in this backend's environment variables,
  never in any frontend code.
- Payment status is only ever trusted from the webhook (`payment.captured`),
  not from the frontend, because frontend responses can be faked by anyone
  with browser dev tools.
- Admin/restaurant/driver actions in this version have no login yet — add
  Supabase Auth (email/OTP) before letting real people other than you use
  the admin routes.
