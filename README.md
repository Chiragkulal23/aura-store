# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Admin login

A **default admin user** is created automatically when the server starts.

- **Email:** `admin@admin.com`
- **Password:** `admin`

1. Start the backend (`npm start`).
2. Go to `/login`, enter the email and password above, and sign in.
3. You will be redirected to `/admin` automatically.

You can also run the seed script for a different admin: `npm run seed:admin` (creates `admin@test.com` / `Admin123`).


Project Overview

- Full‑stack e‑commerce application for browsing products, managing cart, and placing Cash‑on‑Delivery orders
- Includes customer storefront and a role‑gated admin panel for catalog and order management
- Focus on instant order visibility and live status updates for a streamlined fulfillment flow
Frontend Stack

- React + TypeScript (Vite): Component‑driven UI with type safety and fast dev builds
- React Router: Client‑side routing for storefront and admin sections
- shadcn‑ui + Tailwind CSS: Accessible, themeable UI components and utility‑first styling
- TanStack Query (React Query): Server state management and caching for products, cart, and orders
- Axios: HTTP client with auth token interceptor for secure API calls
- Socket.IO Client: Real‑time updates for new orders and status changes
Backend Stack

- Node.js + Express: RESTful API design with modular routing and middleware
- MongoDB Atlas + Mongoose: Document models for Users, Products, Cart, and Orders
- JWT Auth: Token‑based authentication and admin authorization middleware
- Socket.IO Server: Event broadcasting for “newOrder” and “orderUpdated”
- Logging & Errors: Centralized error handler and HTTP request logging
Database & Data Flow

- Users, Products, Cart, Orders collections in MongoDB Atlas via Mongoose schemas
- Checkout reads the user’s Cart, composes an Order document (products, totals, address), and persists it
- Order lifecycle fields: paymentMethod=COD, paymentStatus, orderStatus, createdAt/updatedAt
- Admin fetches all orders (sorted by createdAt desc). Status updates persist and propagate via sockets
Main APIs

- Auth: POST /api/auth/register, POST /api/auth/login, GET /api/auth/profile
- Products: GET /api/products, GET /api/products/:id, POST/PUT/DELETE /api/admin/products
- Cart: POST /api/cart/add, GET /api/cart, DELETE /api/cart/:productId
- Orders (user): POST /api/orders/create, GET /api/orders/user, PUT /api/orders/:id/cancel
- Orders (admin): GET /api/admin/orders, PUT /api/admin/orders/:id/status
Real‑Time Features

- On order creation: server emits newOrder to all admins for immediate dashboard updates
- On order status update: server emits orderUpdated to admins and the specific user
- Admin dashboard and user profile listen to socket events to update UI without page refresh
Deployment Setup

- Backend deployed on Render with environment variables (MONGO_URI, JWT_SECRET, FRONTEND_URL, PORT)
- Frontend built with Vite; VITE_API_URL points to the backend’s /api base
- CORS configured to allow the frontend origin; Socket.IO uses the same host
Key Features

- Users: Product catalog, product detail, cart management, checkout with COD, order history with live status
- Admin: Secure access, product CRUD, orders dashboard with latest‑first sorting, inline status updates
- Reliability: Server‑side validation, consistent order schema, centralized error handling
Skills Demonstrated

- End‑to‑end system design for an e‑commerce workflow (catalog → cart → checkout → fulfillment)
- REST API development, token‑based auth, and role‑based access control
- Real‑time eventing with Socket.IO and reactive UI updates
- State management with TanStack Query and API error handling patterns
- Data modeling with Mongoose and transaction‑like flows (cart to order)
- Deployment and environment configuration across frontend and backend
Resume Description (3–4 lines)

Built a full‑stack e‑commerce platform with React/TypeScript, Node/Express, and MongoDB Atlas. Implemented secure JWT auth, admin‑only product and order management, and Socket.IO real‑time updates for new orders and status changes. Designed REST APIs and Mongoose models for Users, Products, Cart, and Orders. Deployed to Render with environment‑driven configuration and CORS‑safe sockets.