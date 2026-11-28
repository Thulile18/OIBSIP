# Pizza Delivery Full-Stack Application

Level 3, Task 1 of the Web Development & Designing track.

A pizza ordering and inventory platform with separate Customer and Admin roles.

## Tech stack
- Frontend: React (Vite), React Router, plain CSS
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- Payment: Razorpay (test mode), with a mock mode for development
- Email: Nodemailer
- Scheduled job: node-cron
- Security: JWT, bcrypt password hashing, hashed email tokens

## Features

### Customer
- Register with email verification
- Login with JWT
- Forgot password with an email reset link
- Dashboard with ready-made pizza varieties
- Custom pizza builder: base (5), sauce (5), cheese (4), vegetables (multiple, 8)
- Order summary, then Razorpay test checkout
- Order status updates by itself (polling): Order Received, In Kitchen, Sent to Delivery

### Admin
- Separate admin login at /admin/login (not linked anywhere and not created by registration)
- Inventory dashboard for bases, sauces, cheeses and vegetables
- Stock goes down automatically after each paid order
- Manual stock, alert-limit and price updates
- node-cron job emails the admin when an item falls below its limit
- Order panel: see all paid orders and change their status

## Folder structure
- server/  (Express API, models, routes, scheduled job)
- client/  (React app)

## How to run

### 1. Server
cd server
npm install
Copy .env.example to .env and fill it in
npm run seed    (creates the admin account, inventory and pizzas)
npm run dev

### 2. Client
cd client
npm install
Copy .env.example to .env
npm run dev

Open http://localhost:5173

## Test accounts
- Admin: the ADMIN_EMAIL and ADMIN_PASSWORD from the server .env file, at /admin/login
- Customer: register a new account. If SMTP is not set, the verification link is printed in the server terminal.

## Payment modes
- PAYMENT_MODE=mock shows a fake Success / Failure box (no account needed)
- PAYMENT_MODE=razorpay uses Razorpay test keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET)

## Notes
- Prices are always calculated on the server, never trusted from the browser.
- Real-time updates use polling every 5 seconds.
- Not included (would be added for production): rate limiting, HTTPS setup, automated tests.
