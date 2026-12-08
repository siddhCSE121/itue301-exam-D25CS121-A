# SwiftParcel

SwiftParcel is the ITUE301 AWDF Set A courier booking and tracking project.

## Stack

- Frontend: React with Vite and React Router
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- Authentication: bcryptjs and JSON Web Tokens

## Structure

- `frontend/` — customer and agent interface
- `backend/` — REST API, middleware, models, and event listener

## Local setup

1. Install Node.js and start a local MongoDB Community Server on the default port.
2. Copy `backend/.env.example` to `backend/.env`. The example uses the local database URI `mongodb://127.0.0.1:27017/swiftparcel`; set a private `JWT_SECRET`.
3. Copy `frontend/.env.example` to `frontend/.env` if the API URL differs from the local default.
4. Run `npm install` in both `backend/` and `frontend/`.
5. From `backend/`, run `npm run seed` to add three local hubs, including one that is not operational.
6. Start the API with `npm start` in `backend/` and the UI with `npm run dev` in `frontend/`.

## Lazy-loaded Agent Panel measurement

Both measurements were built with Vite 8.4.2 on the same source snapshot. The first build imports `AgentPanel` directly; the second loads it with `React.lazy` and `Suspense`.

| Build | Main JavaScript bundle | Main bundle gzip |
| --- | ---: | ---: |
| Before lazy loading | 272.16 kB | 85.91 kB |
| After lazy loading | 273.80 kB | 86.59 kB |

The lazy build also emits a separate `AgentPanel` chunk of 0.36 kB (0.25 kB gzip). In this small app, the dynamic-import runtime overhead makes the main bundle 1.64 kB larger, while the agent code is now isolated in a chunk loaded by the agent route. A DevTools Network screenshot under Slow 3G is still needed for the report.

## API overview

All application routes are under `/api/v1`. The API supports customer registration and login, hub listing and agent hub toggling, parcel booking and customer parcel history, owner-only cancellation, and agent status progression. Protected routes use Bearer JWTs; customer passwords are stored as bcrypt hashes.

The API follows Richardson Maturity Model Level 2: it uses resource-oriented URLs, HTTP methods, and status codes, but does not provide hypermedia controls.

## Cache and asynchronous work

`GET /api/v1/hubs` uses a 60-second in-memory cache and reports `X-Cache: MISS` or `HIT`. An agent hub update invalidates that cache. Booking a parcel emits a `parcel-booked` event; the simulated notification runs asynchronously so the create response does not wait for its two-second delay.
