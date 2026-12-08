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

Detailed task measurements and analysis will be added to this README as those features are built.
