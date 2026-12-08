# SwiftParcel – Courier Booking and Tracking System

**Course:** ITUE301 Practical Examination Project  
**Stack:** MERN (MongoDB, Express.js, React.js + Vite, Node.js)

SwiftParcel is a full-stack courier booking, hub management, and parcel tracking web application. Customers can register, log in, estimate courier charges dynamically, book parcels from operational courier hubs, filter bookings by delivery status, and cancel booked shipments. Courier agents manage hub operational status and advance parcel delivery milestones along a strict forward workflow.

---

## 1. Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js, Vite, React Router DOM, CSS3 |
| **Backend** | Node.js, Express.js, `cors`, `dotenv` |
| **Database & ODM** | MongoDB, Mongoose |
| **Authentication & Security** | `bcryptjs`, `jsonwebtoken` (JWT) |
| **Caching & Async Events** | `node-cache`, Node.js `EventEmitter` |

---

## 2. Main Features

- **Role-Based Authentication & Routing:** JWT authentication (`1h` expiry) on the backend with `authGuard` and `authorize(...roles)` middleware, paired with React `AuthContext` and `ProtectedRoute` on the frontend.
- **Dynamic Charge Estimation:** Real-time charge preview during render on the booking form using `Math.round((50 + 20 * weightKg) * (express ? 1.5 : 1))`, with authoritative server-side recalculation on `POST /api/v1/parcels`.
- **Client-Side Status Filtering & State Updates:** Fetches `GET /api/v1/parcels/my` once and filters by status (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) in memory; parcel cancellation updates React state directly from the `PATCH` response.
- **Lazy-Loaded Agent Dashboard:** `AgentPanel` is code-split using `React.lazy()` and `<Suspense fallback="Loading agent tools…">`.
- **Validated MongoDB Schemas & Business Rules:** Enforces schema constraints (`0.1–30 kg`, 6-digit hub pincodes), operational hub checks, ownership-checked cancellations (`booked` only), strict forward status transitions, and sanitized database error mapping (`400`, `409`).
- **Hub Caching & Event-Driven Notifications:** Caches `GET /api/v1/hubs` in `node-cache` (`hubs:all`, `60s` TTL) with automatic invalidation on `PATCH /api/v1/hubs/:id`, and dispatches asynchronous SMS simulation via a custom `ParcelEventEmitter` without blocking HTTP `201` booking responses.

---

## 3. User Roles (`Customer`, `Agent`, `Admin`)

| Role | Capabilities |
| --- | --- |
| **Customer** (`customer`) | Self-register (`POST /api/v1/auth/register` always enforces `customer`), log in, book parcels from operational hubs, view and filter own parcels, and cancel own `booked` parcels. |
| **Agent** (`agent`) | Access the lazy-loaded `/agent` dashboard, toggle hub operational availability (`PATCH /api/v1/hubs/:id`), and advance parcel status (`booked` → `in-transit` → `out-for-delivery` → `delivered`). |
| **Admin** (`admin`) | Supported in the `Customer` schema role enum (`customer`, `agent`, `admin`), JWT payloads, and frontend login flow for administrative expansion. |

---

## 4. Folder Structure

### Frontend (`frontend/`)

```text
frontend/
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.css
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── NavBar.jsx
    │   ├── ParcelCard.jsx
    │   └── ProtectedRoute.jsx
    ├── context/
    │   └── AuthContext.jsx
    └── pages/
        ├── AgentPanel.jsx
        ├── BookParcelPage.jsx
        ├── LoginPage.jsx
        └── MyParcelsPage.jsx
```

### Backend (`backend/`)

```text
backend/
├── .env
├── .env.example
├── app.js
├── package.json
├── seed.js
├── server.js
├── config/
│   ├── cache.js
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── hubController.js
│   └── parcelController.js
├── events/
│   └── parcelEvents.js
├── listeners/
│   ├── notificationListener.js
│   └── parcelListeners.js
├── middleware/
│   ├── authGuard.js
│   ├── authorize.js
│   ├── errorHandler.js
│   ├── requestLogger.js
│   └── validateParcel.js
├── models/
│   ├── Customer.js
│   ├── Hub.js
│   └── Parcel.js
└── routes/
    ├── authRoutes.js
    ├── hubRoutes.js
    └── parcelRoutes.js
```

---

## 5. Installation & Setup Instructions

### Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB Community Server (running locally on `127.0.0.1:27017` or MongoDB Atlas URI)

### Install Dependencies

```powershell
# 1. Install backend dependencies
cd backend
npm install

# 2. Install frontend dependencies
cd ..\frontend
npm install
```

---

## 6. Environment Variable Configuration

### Backend (`backend/.env`)
Create `backend/.env` using `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_strong_secret_key
```

### Frontend (`frontend/.env`)
Create `frontend/.env` using `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

---

## 7. Running the Application

### Seed Initial Hubs and Demo Accounts

```powershell
cd backend
npm run seed
```

Seeds four courier hubs (three operational, one non-operational: `Chennai Maintenance Hub`) and three demo accounts (`customer@swiftparcel.dev` / `customer123`, `agent@swiftparcel.dev` / `agent123`, `admin@swiftparcel.dev` / `admin123`) safely using idempotent upserts.

### Start the Backend Server

```powershell
cd backend
npm start
```

The API server runs at `http://localhost:5000`.

### Start the Frontend Development Server

```powershell
cd frontend
npm run dev
```

Open the local Vite URL printed in the terminal (typically `http://localhost:5173`).

---

## 8. REST API Endpoints

| # | Method | Endpoint | Access | Description |
| --- | --- | --- | --- | --- |
| 1 | `POST` | `/api/v1/auth/register` | Public | Registers a new customer (password hashed with `bcryptjs`, role forced to `customer`, returns `201`). |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticates credentials and returns customer profile + `1h` JWT (`200`). |
| 3 | `GET` | `/api/v1/hubs` | Public | Retrieves all hubs; uses `node-cache` (`hubs:all`) with `X-Cache: HIT` / `MISS` (`200`). |
| 4 | `PATCH` | `/api/v1/hubs/:id` | Agent (`agent`) | Toggles `isOperational` on a hub and invalidates the `hubs:all` cache (`200`). |
| 5 | `POST` | `/api/v1/parcels` | Customer (`customer`) | Validates input, checks operational hub, computes charge, generates `trackingId`, emits `parcel-booked`, returns `201`. |
| 6 | `GET` | `/api/v1/parcels/my` | Customer (`customer`) | Returns logged-in customer's parcels sorted newest first, populating `originHubId` (`name`, `city`). |
| 7 | `PATCH` | `/api/v1/parcels/:id/cancel` | Customer (Owner) | Cancels a parcel only if caller owns it (`403` otherwise) and status is `booked` (`400` otherwise). |
| 8 | `PATCH` | `/api/v1/parcels/:id/status` | Agent (`agent`) | Advances status strictly along `booked` → `in-transit` → `out-for-delivery` → `delivered` (`400` on skip/backward). |

---

## 9. MongoDB Collections & Schemas

Database: `swiftparcel` (three collections: `Customer`, `Hub`, `Parcel`)

### `Customer` (`backend/models/Customer.js`)
- `name`: `String`, required, trimmed
- `email`: `String`, required, unique, lowercase, trimmed
- `password`: `String`, required, `select: false` (excluded from queries by default)
- `phone`: `String`, optional
- `role`: `String`, enum `['customer', 'agent', 'admin']`, default `'customer'`
- `timestamps`: `true` (`createdAt`, `updatedAt`)

### `Hub` (`backend/models/Hub.js`)
- `name`: `String`, required, trimmed
- `city`: `String`, required, trimmed
- `pincode`: `String`, required, unique, 6-digit regex `/^\d{6}$/`
- `isOperational`: `Boolean`, default `true`
- `timestamps`: `true`

### `Parcel` (`backend/models/Parcel.js`)
- `trackingId`: `String`, required, unique (`SP<timestamp><4-random-digits>`)
- `customerId`: `ObjectId` referencing `Customer`, required
- `originHubId`: `ObjectId` referencing `Hub`, required
- `destinationCity`: `String`, required, trimmed
- `weightKg`: `Number`, required, `min: 0.1`, `max: 30`
- `serviceType`: `String`, enum `['standard', 'express']`, default `'standard'`
- `charge`: `Number`, `min: 0` (computed on backend)
- `status`: `String`, enum `['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']`, default `'booked'`
- `timestamps`: `true`
- **Compound Index:** `{ customerId: 1, createdAt: -1 }`

---

## 10. Richardson Maturity Model (RMM) Assessment

SwiftParcel achieves **Richardson Maturity Model Level 2** because it organizes endpoints around distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not reach Level 3 (HATEOAS) because responses return JSON resource representations without embedded hypermedia navigation links.

---

## 11. Lazy-Loading Bundle-Size Comparison (Task 2)

`AgentPanel` is loaded on demand via `React.lazy(() => import('./pages/AgentPanel'))` and `<Suspense>` in `frontend/src/App.jsx`.

| Build Variant | Main JS Bundle (`index-*.js`) | Main JS Gzip | Separate `AgentPanel` Chunk | Notes |
| --- | --- | --- | --- | --- |
| **Before Lazy Loading** (static import baseline) | _[Insert your `npm run build` measurement here]_ | _[Insert gzip size]_ | None (bundled into main JS) | Run `npm run build` with static import to record baseline |
| **After Lazy Loading** (`React.lazy`) | `281.02 kB` (`index-aufmgGn6.js`) | `88.46 kB` | `1.37 kB` (`AgentPanel-C8GF90s9.js`, gzip `0.53 kB`) | Measured from `npm run build` (`vite v6.4.6`) |

*How to capture baseline "Before Lazy Loading":* Temporarily replace `React.lazy()` in `frontend/src/App.jsx` with a static `import AgentPanel from './pages/AgentPanel';`, run `npm run build`, record the single `index-*.js` size above, and restore `React.lazy()`.

---

## 12. `node-cache` Response-Time Evidence (Task 5)

Measured by running HTTP requests against the local Express + MongoDB server (`127.0.0.1`) using `node-cache` (`stdTTL: 60`, key `hubs:all`):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `11.73 ms` | `2.05 ms` |
| Run 2 | `4.24 ms` | `2.18 ms` |
| Run 3 | `3.59 ms` | `2.61 ms` |
| **Average** | **`6.52 ms`** | **`2.28 ms`** |

Cache hits are roughly three times faster (`2.28 ms` vs `6.52 ms`) because `node-cache` serves the hub list directly from in-process RAM instead of querying and deserializing documents from MongoDB over TCP.

> *If capturing Postman-specific client timings for your practical report, replace the numbers above with your Postman response times.*

---

## 13. EventEmitter Background Notification (Task 5)

- **Custom Emitter (`backend/events/parcelEvents.js`):** Defines `ParcelEventEmitter extends EventEmitter` and exports a single shared `parcelEvents` instance.
- **Async Listener (`backend/listeners/notificationListener.js`):** Registered once in `backend/server.js`, listens for `'parcel-booked'`, logs `[NOTIFY] start` with an ISO timestamp, awaits a 2-second simulated SMS delay, logs `[NOTIFY] done`, and catches any error so background failures never crash the Express server.
- **Non-Blocking Booking (`POST /api/v1/parcels`):** Saves the parcel to MongoDB, emits `'parcel-booked'` with `{ trackingId, destinationCity, customerEmail }` without `await`ing the listener, and returns `201 Created` immediately.

**Observed Server Console Evidence:**

```text
[NOTIFY] start 2026-12-08T09:16:44.676Z | SMS to customer@swiftparcel.dev for SP17967214046697064 (Pune)
[POST] [/api/v1/parcels] [201] [10 ms]
[NOTIFY] done 2026-12-08T09:16:46.689Z | SMS sent to customer@swiftparcel.dev for SP17967214046697064
```

`requestLogger` logs `[POST] [/api/v1/parcels] [201] [10 ms]` immediately before `[NOTIFY] done` completes ~2 seconds later.

---

## 14. Three-Instance Scaling Analysis (Task 5)

When running three SwiftParcel API instances behind a load balancer, `node-cache` is separate in every instance's memory, so invalidating `hubs:all` on one instance leaves stale data on the other two, and in-process `EventEmitter` events are not shared between instances (and disappear if an instance restarts). To scale reliably, replace `node-cache` with a shared external cache such as **Redis** so all instances read and invalidate the same `hubs:all` key. Likewise, replace in-process `EventEmitter` handling with a distributed **message broker** such as **RabbitMQ** or **Kafka** so parcel-booked jobs are durably queued and processed by dedicated workers across instances. Keeping the API instances completely **stateless** (relying on JWTs, MongoDB, Redis, and the broker instead of local memory) allows the load balancer to route any request to any instance safely.

---

## 15. Screenshots & Evidence

> Insert your captured screenshots below before final submission.

1. **Frontend — Login Page (3 Roles) & Parcel Booking Charge Estimation**  
   `_[Insert screenshot of LoginPage and BookParcelPage here]_`
2. **Frontend — My Parcels List, Status Filter & Cancel Action**  
   `_[Insert screenshot of MyParcelsPage and ParcelCard states here]_`
3. **Frontend — `npm run build` Output & Chrome DevTools Slow 3G (`AgentPanel` Chunk)**  
   `_[Insert Vite build output and DevTools Network tab screenshot here]_`
4. **MongoDB Compass — Collections (`Customer`, `Hub`, `Parcel`), Indexes & Documents**  
   `_[Insert MongoDB Compass screenshots here]_`
5. **Postman — API Endpoints, `X-Cache: MISS`/`HIT` Headers & Response Times**  
   `_[Insert Postman screenshots here]_`
6. **Backend Terminal — Seed Script, `requestLogger` & `[NOTIFY]` Async Ordering**  
   `_[Insert backend terminal screenshot here]_`
